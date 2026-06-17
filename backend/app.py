# ----------------------------------------------------------------------------
# FastAPI core imports:
#   FastAPI      -> the main application class
#   HTTPException-> used to return HTTP error responses (e.g. 401, 404)
#   Depends      -> dependency injection (used here to provide a DB session)
# ----------------------------------------------------------------------------
from fastapi import FastAPI, HTTPException, Depends

# Middleware that enables Cross-Origin Resource Sharing (CORS),
# allowing the frontend (running on a different origin) to call this API.
from fastapi.middleware.cors import CORSMiddleware

# Pydantic BaseModel: used to define request/response data schemas
# with automatic validation and serialization.
from pydantic import BaseModel

# SQLAlchemy Session type: represents a single database session/transaction.
from sqlalchemy.orm import Session

# Local database session factory (creates new DB sessions).
from db import SessionLocal

# Local authentication helpers:
#   verify_password     -> checks a plaintext password against a hash
#   create_access_token -> builds a signed JWT access token
from auth import verify_password, create_access_token

# SQLAlchemy ORM model classes that map to database tables.
# NOTE: "Perfor" appears to be a truncated/incomplete import line in the
# original source (likely meant to be "PerformanceReviewDB"). Left unchanged
# as requested.
from models import (
    EmployeeDB,
    PerformanceReviewDB,
    ProjectOutcomeDB,
    DevelopmentPlanDB,
    CompetencyDB,
    TrainingRecordDB,
    UserDB,
)

# Create the FastAPI application instance.
app = FastAPI()

# ----------------------------------------------------------------------------
# Register CORS middleware so the browser frontend can communicate with the API.
#   allow_origins     -> only these origins (the Vite dev server) are permitted
#   allow_credentials -> allow cookies/authorization headers in cross-origin calls
#   allow_methods     -> allow all HTTP methods (GET, POST, PUT, DELETE, ...)
#   allow_headers     -> allow all request headers
# ----------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ----------------------------------------------------------------------------
# Database session dependency.
# Yields a SQLAlchemy session for the duration of a single request and
# guarantees the session is closed afterwards (even if an error occurs).
# Used via Depends(get_db) in the route handlers.
# ----------------------------------------------------------------------------
def get_db():
    db = SessionLocal()
    try:
        yield db          # provide the session to the route handler
    finally:
        db.close()        # always close the session when the request finishes


# ----------------------------------------------------------------------------
# Pydantic request models (schemas).
# These define the expected shape of incoming JSON payloads and validate them.
# ----------------------------------------------------------------------------

# Schema for the /login endpoint payload.
class LoginRequest(BaseModel):
    username: str
    password: str


# Schema representing an employee record (create/update payload).
class Employee(BaseModel):
    name: str
    department: str
    rating: int
    status: str


# Schema representing a performance review (create/update payload).
class PerformanceReview(BaseModel):
    employee: str
    review_date: str
    rating: int
    feedback: str


# Schema representing a project outcome (create/update payload).
class ProjectOutcome(BaseModel):
    employee: str
    project: str
    outcome: str
    comments: str


# Schema representing an employee development plan (create/update payload).
class DevelopmentPlan(BaseModel):
    employee: str
    goal: str
    skill: str
    status: str
    progress: int
    target_date: str


# Schema representing a competency record (create/update payload).
class Competency(BaseModel):
    employee: str
    skill: str
    level: str
    gap: str


# Schema representing a training record (create/update payload).
class TrainingRecord(BaseModel):
    employee: str
    course: str
    completion_date: str
    status: str


# ----------------------------------------------------------------------------
# Helper: map a numeric rating to a human-readable risk level label.
# Used when storing performance reviews so the risk is precomputed.
# ----------------------------------------------------------------------------
def get_risk_level(rating):
    if rating >= 4:
        return "🟢 On Track"        # rating 4 or 5 -> healthy
    elif rating == 3:
        return "🟡 Needs Attention" # rating 3 -> borderline
    else:
        return "🔴 At Risk"         # rating 1 or 2 -> at risk


# ----------------------------------------------------------------------------
# Helper: convert a textual project outcome into a numeric score (1-5).
# Unknown/unmapped outcomes default to 0.
# ----------------------------------------------------------------------------
def get_project_score(outcome):
    scores = {
        "Delivered Early": 5,
        "Met Target": 4,
        "Minor Delay": 3,
        "Missed Deadline": 2,
        "Failed Delivery": 1,
    }
    return scores.get(outcome, 0)


# ----------------------------------------------------------------------------
# Calculate a summary of an employee's project performance.
# Takes the employee name and a list of their project records (each having a
# numeric `.score`) and returns aggregate stats plus a derived rating/label.
# ----------------------------------------------------------------------------
def calculate_project_performance(employee_name, employee_projects):
    # Guard clause: if there are no projects, return a "no data" summary.
    if len(employee_projects) == 0:
        return {
            "employee": employee_name,
            "projects_completed": 0,
            "actual_score": 0,
            "maximum_score": 0,
            "performance_percentage": 0,
            "calculated_rating": 0,
            "performance_label": "No project data",
        }

    # Sum of all project scores achieved.
    actual_score = sum(project.score for project in employee_projects)
    # Maximum possible score (5 points per project).
    maximum_score = len(employee_projects) * 5
    # Percentage of the maximum achieved, rounded to 2 decimals.
    percentage = round((actual_score / maximum_score) * 100, 2)

    # Map the percentage to a 1-5 rating and a descriptive label.
    if percentage >= 90:
        rating = 5
        label = "🟢 Outstanding"
    elif percentage >= 75:
        rating = 4
        label = "🟢 Strong Performer"
    elif percentage >= 60:
        rating = 3
        label = "🟡 Meets Expectations"
    elif percentage >= 40:
        rating = 2
        label = "🟠 Needs Improvement"
    else:
        rating = 1
        label = "🔴 Underperforming"

    # Return the assembled performance summary.
    return {
        "employee": employee_name,
        "projects_completed": len(employee_projects),
        "actual_score": actual_score,
        "maximum_score": maximum_score,
        "performance_percentage": percentage,
        "calculated_rating": rating,
        "performance_label": label,
    }


# ----------------------------------------------------------------------------
# Helper: safe average of a list of numbers.
# Returns 0 for an empty list to avoid division-by-zero. Rounded to 2 decimals.
# ----------------------------------------------------------------------------
def average(values):
    return round(sum(values) / len(values), 2) if values else 0


# ----------------------------------------------------------------------------
# Helper: convert a development-plan progress percentage (0-100) to a 1-5 score.
# ----------------------------------------------------------------------------
def progress_to_score(progress):
    if progress >= 81:
        return 5
    elif progress >= 61:
        return 4
    elif progress >= 41:
        return 3
    elif progress >= 21:
        return 2
    else:
        return 1


# ----------------------------------------------------------------------------
# Helper: convert a development-plan status string into a 1-5 score.
# Comparison is case-insensitive.
# ----------------------------------------------------------------------------
def development_status_to_score(status):
    status = status.lower()

    if status == "completed":
        return 5
    elif status == "in progress":
        return 3
    else:
        return 1


# ----------------------------------------------------------------------------
# Helper: convert a competency (skill level + gap flag) into a 1-5 score.
# A skill gap ("yes") reduces the base level score by 1; never drops below 1.
# ----------------------------------------------------------------------------
def competency_to_score(level, gap):
    level = level.lower()
    gap = gap.lower()

    # Base score derived from the proficiency level.
    level_scores = {
        "expert": 5,
        "advanced": 4,
        "intermediate": 3,
        "beginner": 2,
    }

    # Default to 2 for unknown levels.
    score = level_scores.get(level, 2)

    # Penalize by 1 point if there is an identified skill gap.
    if gap == "yes":
        score -= 1

    # Clamp the minimum score to 1.
    return max(score, 1)


# ----------------------------------------------------------------------------
# Helper: convert a training-record status string into a 1-5 score.
# Comparison is case-insensitive.
# ----------------------------------------------------------------------------
def training_to_score(status):
    status = status.lower()

    if status == "completed":
        return 5
    elif status == "in progress":
        return 3
    else:
        return 1


# ----------------------------------------------------------------------------
# Helper: convert a 0-100 calculated score into a 1-5 rating bucket.
# A score of exactly 0 returns 0 ("not assessed").
# ----------------------------------------------------------------------------
def score_to_rating(calculated_score):
    if calculated_score >= 90:
        return 5
    elif calculated_score >= 75:
        return 4
    elif calculated_score >= 60:
        return 3
    elif calculated_score >= 40:
        return 2
    elif calculated_score > 0:
        return 1
    else:
        return 0


# ----------------------------------------------------------------------------
# Helper: map a numeric rating (0-5) to its descriptive label.
# Falls back to "Not Rated" for any unexpected value.
# ----------------------------------------------------------------------------
def rating_to_label(rating):
    labels = {
        5: "Outstanding",
        4: "Strong Performer",
        3: "Meets Expectations",
        2: "Needs Improvement",
        1: "At Risk",
        0: "Not Yet Assessed",
    }

    return labels.get(rating, "Not Rated")


# ----------------------------------------------------------------------------
# Core scoring engine.
# Aggregates an employee's data across five categories (reviews, projects,
# development plans, competencies, training), computes a weighted overall
# score, and derives a final rating and label.
# ----------------------------------------------------------------------------
def calculate_employee_rating(employee_name, db):
    # Fetch all performance reviews for this employee.
    reviews = db.query(PerformanceReviewDB).filter(
        PerformanceReviewDB.employee == employee_name
    ).all()

    # Fetch all project outcomes for this employee.
    projects = db.query(ProjectOutcomeDB).filter(
        ProjectOutcomeDB.employee == employee_name
    ).all()

    # Fetch all development plans for this employee.
    development_plans = db.query(DevelopmentPlanDB).filter(
        DevelopmentPlanDB.employee == employee_name
    ).all()

    # Fetch all competency records for this employee.
    competencies = db.query(CompetencyDB).filter(
        CompetencyDB.employee == employee_name
    ).all()

    # Fetch all training records for this employee.
    training_records = db.query(TrainingRecordDB).filter(
        TrainingRecordDB.employee == employee_name
    ).all()

    # Determine whether the employee has any data at all in any category.
    has_any_data = (
        reviews
        or projects
        or development_plans
        or competencies
        or training_records
    )

    # If no data exists, return a zeroed-out "Not Yet Assessed" result.
    if not has_any_data:
        return {
            "rating": 0,
            "calculated_score": 0,
            "performance_label": "Not Yet Assessed",
            "review_score": 0,
            "project_score": 0,
            "development_score": 0,
            "competency_score": 0,
            "training_score": 0,
        }

    # Average rating across all performance reviews.
    review_score = average([review.rating for review in reviews])
    # Average score across all project outcomes.
    project_score = average([project.score for project in projects])

    # Development score: for each plan, average its progress-based score and
    # its status-based score, then average those across all plans.
    development_score = average([
        average([
            progress_to_score(plan.progress),
            development_status_to_score(plan.status),
        ])
        for plan in development_plans
    ])

    # Competency score: average of each competency's level/gap-derived score.
    competency_score = average([
        competency_to_score(item.level, item.gap)
        for item in competencies
    ])

    # Training score: average of each training record's status-derived score.
    training_score = average([
        training_to_score(record.status)
        for record in training_records
    ])

    # Combine the five category scores using fixed weights.
    # Weights sum to 1.0: reviews dominate (40%), then projects (25%), etc.
    weighted_score = (
        (review_score * 0.40) +
        (project_score * 0.25) +
        (development_score * 0.15) +
        (competency_score * 0.10) +
        (training_score * 0.10)
    )

    # Convert the weighted 0-5 score to a 0-100 scale, rounded to 2 decimals.
    calculated_score = round((weighted_score / 5) * 100, 2)
    # Derive the final 1-5 rating bucket from the 0-100 score.
    final_rating = score_to_rating(calculated_score)

    # Return the full breakdown so the frontend can show category detail.
    return {
        "rating": final_rating,
        "calculated_score": calculated_score,
        "performance_label": rating_to_label(final_rating),
        "review_score": review_score,
        "project_score": project_score,
        "development_score": development_score,
        "competency_score": competency_score,
        "training_score": training_score,
    }


# ----------------------------------------------------------------------------
# Root endpoint: simple health-check that confirms the API is running.
# ----------------------------------------------------------------------------
@app.get("/")
def home():
    return {"message": "Employee Performance API is running"}


# ----------------------------------------------------------------------------
# Login endpoint.
# Validates credentials and, on success, returns a signed JWT access token
# along with basic user info.
# ----------------------------------------------------------------------------
@app.post("/login")
def login(user: LoginRequest, db: Session = Depends(get_db)):
    # Look up the user by username.
    existing_user = db.query(UserDB).filter(UserDB.username == user.username).first()

    # Reject if the username does not exist.
    # (Same generic error message is used to avoid leaking which part failed.)
    if not existing_user:
        raise HTTPException(status_code=401, detail="Invalid username or password")

    # Reject if the password does not match the stored hash.
    if not verify_password(user.password, existing_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    # Build a JWT containing the subject (username) and the user's role.
    token = create_access_token({
        "sub": existing_user.username,
        "role": existing_user.role,
    })

    # Return the token and user details to the client.
    return {
        "access_token": token,
        "token_type": "bearer",
        "username": existing_user.username,
        "role": existing_user.role,
    }


# ----------------------------------------------------------------------------
# Dashboard endpoint.
# Returns aggregate KPIs across the whole organisation (totals, counts of
# high performers, promotion-ready staff, skill gaps, etc.).
# ----------------------------------------------------------------------------
@app.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    # Pull the base datasets needed for the metrics.
    employees = db.query(EmployeeDB).all()
    competencies = db.query(CompetencyDB).all()
    training_records = db.query(TrainingRecordDB).all()
    project_outcomes = db.query(ProjectOutcomeDB).all()

    # Compute the full rating breakdown for every employee.
    calculated_employees = [
        calculate_employee_rating(employee.name, db)
        for employee in employees
    ]

    # Count employees whose calculated rating is 4 or 5.
    high_performers = len([
        employee
        for employee in calculated_employees
        if employee["rating"] >= 4
    ])

    # Count employees flagged as promotion-related or high potential by status.
    promotion_ready = len([
        employee
        for employee in employees
        if "promotion" in employee.status.lower()
        or "high potential" in employee.status.lower()
    ])

    # Count competency records that represent an open skill gap.
    skill_gaps = len([item for item in competencies if item.gap.lower() == "yes"])

    # Count completed training records.
    training_completed = len([
        record
        for record in training_records
        if record.status.lower() == "completed"
    ])

    # Collect ratings of employees who have actually been assessed (rating > 0).
    rated_employees = [
        employee["rating"]
        for employee in calculated_employees
        if employee["rating"] > 0
    ]

    # Average rating across assessed employees (0 if none assessed).
    average_rating = (
        round(sum(rated_employees) / len(rated_employees), 1)
        if rated_employees
        else 0
    )

    # Return the assembled dashboard metrics.
    return {
        "total_employees": len(employees),
        "high_performers": high_performers,
        "promotion_ready": promotion_ready,
        "skill_gaps": skill_gaps,
        "training_completed": training_completed,
        "projects_completed": len(project_outcomes),
        "average_rating": average_rating,
    }


# ----------------------------------------------------------------------------
# List all employees, each enriched with their calculated rating breakdown.
# ----------------------------------------------------------------------------
@app.get("/employees")
def get_employees(db: Session = Depends(get_db)):
    employees = db.query(EmployeeDB).all()

    employee_list = []

    # For each employee, merge their DB fields with computed scoring data.
    for employee in employees:
        calculated_data = calculate_employee_rating(employee.name, db)

        employee_list.append({
            "id": employee.id,
            "name": employee.name,
            "department": employee.department,
            "status": employee.status,
            **calculated_data,   # spread in the rating/score breakdown
        })

    return employee_list


# ----------------------------------------------------------------------------
# Create a new employee from the request body.
# ----------------------------------------------------------------------------
@app.post("/employees")
def add_employee(employee: Employee, db: Session = Depends(get_db)):
    # Build a DB model instance from the validated payload fields.
    new_employee = EmployeeDB(**employee.dict())
    db.add(new_employee)      # stage the insert
    db.commit()               # persist to the database
    db.refresh(new_employee)  # reload to populate auto-generated fields (e.g. id)
    return {"message": "Employee added successfully", "employee": new_employee}


# ----------------------------------------------------------------------------
# Update an existing employee by ID.
# ----------------------------------------------------------------------------
@app.put("/employees/{employee_id}")
def update_employee(employee_id: int, employee: Employee, db: Session = Depends(get_db)):
    # Find the target employee.
    existing_employee = db.query(EmployeeDB).filter(EmployeeDB.id == employee_id).first()

    # 404 if not found.
    if not existing_employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    # Overwrite fields with the new values.
    existing_employee.name = employee.name
    existing_employee.department = employee.department
    existing_employee.rating = employee.rating
    existing_employee.status = employee.status

    db.commit()                    # persist changes
    db.refresh(existing_employee)  # reload updated row

    return {"message": "Employee updated successfully", "employee": existing_employee}


# ----------------------------------------------------------------------------
# Delete an employee by ID.
# ----------------------------------------------------------------------------
@app.delete("/employees/{employee_id}")
def delete_employee(employee_id: int, db: Session = Depends(get_db)):
    existing_employee = db.query(EmployeeDB).filter(EmployeeDB.id == employee_id).first()

    if not existing_employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    db.delete(existing_employee)  # stage the delete
    db.commit()                   # persist removal

    return {"message": "Employee deleted successfully"}


# ----------------------------------------------------------------------------
# Performance review endpoints (CRUD).
# ----------------------------------------------------------------------------

# Return all performance reviews.
@app.get("/performance-reviews")
def get_performance_reviews(db: Session = Depends(get_db)):
    return db.query(PerformanceReviewDB).all()


# Create a new performance review; risk_level is precomputed from the rating.
@app.post("/performance-reviews")
def add_performance_review(review: PerformanceReview, db: Session = Depends(get_db)):
    new_review = PerformanceReviewDB(
        **review.dict(),
        risk_level=get_risk_level(review.rating),  # derived field
    )
    db.add(new_review)
    db.commit()
    db.refresh(new_review)

    return {"message": "Performance review added successfully", "review": new_review}


# Update an existing performance review by ID.
@app.put("/performance-reviews/{review_id}")
def update_performance_review(
    review_id: int,
    review: PerformanceReview,
    db: Session = Depends(get_db),
):
    existing_review = db.query(PerformanceReviewDB).filter(
        PerformanceReviewDB.id == review_id
    ).first()

    if not existing_review:
        raise HTTPException(status_code=404, detail="Performance review not found")

    # Apply updated values and recompute the derived risk level.
    existing_review.employee = review.employee
    existing_review.review_date = review.review_date
    existing_review.rating = review.rating
    existing_review.feedback = review.feedback
    existing_review.risk_level = get_risk_level(review.rating)

    db.commit()
    db.refresh(existing_review)

    return {"message": "Performance review updated successfully", "review": existing_review}


# Delete a performance review by ID.
@app.delete("/performance-reviews/{review_id}")
def delete_performance_review(review_id: int, db: Session = Depends(get_db)):
    existing_review = db.query(PerformanceReviewDB).filter(
        PerformanceReviewDB.id == review_id
    ).first()

    if not existing_review:
        raise HTTPException(status_code=404, detail="Performance review not found")

    db.delete(existing_review)
    db.commit()

    return {"message": "Performance review deleted successfully"}


# ----------------------------------------------------------------------------
# Project outcome endpoints (CRUD + per-employee summary).
# ----------------------------------------------------------------------------

# Return all project outcomes.
@app.get("/project-outcomes")
def get_project_outcomes(db: Session = Depends(get_db)):
    return db.query(ProjectOutcomeDB).all()


# Return a single employee's projects plus a computed performance summary.
@app.get("/project-outcomes/{employee_name}")
def get_project_outcomes_by_employee(employee_name: str, db: Session = Depends(get_db)):
    # Case-insensitive match on employee name.
    employee_projects = db.query(ProjectOutcomeDB).filter(
        ProjectOutcomeDB.employee.ilike(employee_name)
    ).all()

    return {
        "employee": employee_name,
        "projects": employee_projects,
        "summary": calculate_project_performance(employee_name, employee_projects),
    }


# Create a new project outcome; score is precomputed from the outcome text.
@app.post("/project-outcomes")
def add_project_outcome(project: ProjectOutcome, db: Session = Depends(get_db)):
    new_project = ProjectOutcomeDB(
        **project.dict(),
        score=get_project_score(project.outcome),  # derived numeric score
    )

    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    return {"message": "Project outcome added successfully", "project": new_project}


# Update an existing project outcome by ID.
@app.put("/project-outcomes/{project_id}")
def update_project_outcome(
    project_id: int,
    project: ProjectOutcome,
    db: Session = Depends(get_db),
):
    existing_project = db.query(ProjectOutcomeDB).filter(
        ProjectOutcomeDB.id == project_id
    ).first()

    if not existing_project:
        raise HTTPException(status_code=404, detail="Project outcome not found")

    # Apply updates and recompute the derived score.
    existing_project.employee = project.employee
    existing_project.project = project.project
    existing_project.outcome = project.outcome
    existing_project.comments = project.comments
    existing_project.score = get_project_score(project.outcome)

    db.commit()
    db.refresh(existing_project)

    return {"message": "Project outcome updated successfully", "project": existing_project}


# Delete a project outcome by ID.
@app.delete("/project-outcomes/{project_id}")
def delete_project_outcome(project_id: int, db: Session = Depends(get_db)):
    existing_project = db.query(ProjectOutcomeDB).filter(
        ProjectOutcomeDB.id == project_id
    ).first()

    if not existing_project:
        raise HTTPException(status_code=404, detail="Project outcome not found")

    db.delete(existing_project)
    db.commit()

    return {"message": "Project outcome deleted successfully"}


# ----------------------------------------------------------------------------
# Development plan endpoints (CRUD).
# ----------------------------------------------------------------------------

# Return all development plans.
@app.get("/development-plans")
def get_development_plans(db: Session = Depends(get_db)):
    return db.query(DevelopmentPlanDB).all()


# Create a new development plan.
@app.post("/development-plans")
def add_development_plan(plan: DevelopmentPlan, db: Session = Depends(get_db)):
    new_plan = DevelopmentPlanDB(**plan.dict())
    db.add(new_plan)
    db.commit()
    db.refresh(new_plan)

    return {"message": "Development plan added successfully", "plan": new_plan}


# Update an existing development plan by ID.
@app.put("/development-plans/{plan_id}")
def update_development_plan(
    plan_id: int,
    plan: DevelopmentPlan,
    db: Session = Depends(get_db),
):
    existing_plan = db.query(DevelopmentPlanDB).filter(
        DevelopmentPlanDB.id == plan_id
    ).first()

    if not existing_plan:
        raise HTTPException(status_code=404, detail="Development plan not found")

    # Overwrite all editable fields.
    existing_plan.employee = plan.employee
    existing_plan.goal = plan.goal
    existing_plan.skill = plan.skill
    existing_plan.status = plan.status
    existing_plan.progress = plan.progress
    existing_plan.target_date = plan.target_date

    db.commit()
    db.refresh(existing_plan)

    return {"message": "Development plan updated successfully", "plan": existing_plan}


# Delete a development plan by ID.
@app.delete("/development-plans/{plan_id}")
def delete_development_plan(plan_id: int, db: Session = Depends(get_db)):
    existing_plan = db.query(DevelopmentPlanDB).filter(
        DevelopmentPlanDB.id == plan_id
    ).first()

    if not existing_plan:
        raise HTTPException(status_code=404, detail="Development plan not found")

    db.delete(existing_plan)
    db.commit()

    return {"message": "Development plan deleted successfully"}


# ----------------------------------------------------------------------------
# Competency endpoints (CRUD).
# ----------------------------------------------------------------------------

# Return all competency records.
@app.get("/competencies")
def get_competencies(db: Session = Depends(get_db)):
    return db.query(CompetencyDB).all()


# Create a new competency record.
@app.post("/competencies")
def add_competency(competency: Competency, db: Session = Depends(get_db)):
    new_competency = CompetencyDB(**competency.dict())
    db.add(new_competency)
    db.commit()
    db.refresh(new_competency)

    return {"message": "Competency added successfully", "competency": new_competency}


# Update an existing competency record by ID.
@app.put("/competencies/{competency_id}")
def update_competency(
    competency_id: int,
    competency: Competency,
    db: Session = Depends(get_db),
):
    existing_competency = db.query(CompetencyDB).filter(
        CompetencyDB.id == competency_id
    ).first()

    if not existing_competency:
        raise HTTPException(status_code=404, detail="Competency not found")

    # Overwrite editable fields.
    existing_competency.employee = competency.employee
    existing_competency.skill = competency.skill
    existing_competency.level = competency.level
    existing_competency.gap = competency.gap

    db.commit()
    db.refresh(existing_competency)

    return {"message": "Competency updated successfully", "competency": existing_competency}


# Delete a competency record by ID.
@app.delete("/competencies/{competency_id}")
def delete_competency(competency_id: int, db: Session = Depends(get_db)):
    existing_competency = db.query(CompetencyDB).filter(
        CompetencyDB.id == competency_id
    ).first()

    if not existing_competency:
        raise HTTPException(status_code=404, detail="Competency not found")

    db.delete(existing_competency)
    db.commit()

    return {"message": "Competency deleted successfully"}


# ----------------------------------------------------------------------------
# Training record endpoints (CRUD).
# ----------------------------------------------------------------------------

# Return all training records.
@app.get("/training-records")
def get_training_records(db: Session = Depends(get_db)):
    return db.query(TrainingRecordDB).all()


# Create a new training record.
@app.post("/training-records")
def add_training_record(training: TrainingRecord, db: Session = Depends(get_db)):
    new_training = TrainingRecordDB(**training.dict())
    db.add(new_training)
    db.commit()
    db.refresh(new_training)

    return {"message": "Training record added successfully", "training": new_training}


# Update an existing training record by ID.
@app.put("/training-records/{training_id}")
def update_training_record(
    training_id: int,
    training: TrainingRecord,
    db: Session = Depends(get_db),
):
    existing_training = db.query(TrainingRecordDB).filter(
        TrainingRecordDB.id == training_id
    ).first()

    if not existing_training:
        raise HTTPException(status_code=404, detail="Training record not found")

    # Overwrite editable fields.
    existing_training.employee = training.employee
    existing_training.course = training.course
    existing_training.completion_date = training.completion_date
    existing_training.status = training.status

    db.commit()
    db.refresh(existing_training)

    return {"message": "Training record updated successfully", "training": existing_training}


# Delete a training record by ID.
@app.delete("/training-records/{training_id}")
def delete_training_record(training_id: int, db: Session = Depends(get_db)):
    existing_training = db.query(TrainingRecordDB).filter(
        TrainingRecordDB.id == training_id
    ).first()

    if not existing_training:
        raise HTTPException(status_code=404, detail="Training record not found")

    db.delete(existing_training)
    db.commit()

    return {"message": "Training record deleted successfully"}