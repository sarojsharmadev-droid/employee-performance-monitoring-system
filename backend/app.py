from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Employee(BaseModel):
    name: str
    department: str
    rating: int
    status: str


class PerformanceReview(BaseModel):
    employee: str
    review_date: str
    rating: int
    feedback: str


class ProjectOutcome(BaseModel):
    employee: str
    project: str
    outcome: str
    comments: str


class DevelopmentPlan(BaseModel):
    employee: str
    goal: str
    skill: str
    status: str
    progress: int
    target_date: str


class Competency(BaseModel):
    employee: str
    skill: str
    level: str
    gap: str


class TrainingRecord(BaseModel):
    employee: str
    course: str
    completion_date: str
    status: str


def get_next_id(items):
    return max([item["id"] for item in items], default=0) + 1


def get_risk_level(rating):
    if rating >= 4:
        return "🟢 On Track"
    elif rating == 3:
        return "🟡 Needs Attention"
    else:
        return "🔴 At Risk"


def get_project_score(outcome):
    scores = {
        "Delivered Early": 5,
        "Met Target": 4,
        "Minor Delay": 3,
        "Missed Deadline": 2,
        "Failed Delivery": 1,
    }

    return scores.get(outcome, 0)


def calculate_project_performance(employee_name):
    employee_projects = [
        project for project in project_outcomes if project["employee"] == employee_name
    ]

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

    actual_score = sum(project["score"] for project in employee_projects)
    maximum_score = len(employee_projects) * 5
    percentage = round((actual_score / maximum_score) * 100, 2)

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

    return {
        "employee": employee_name,
        "projects_completed": len(employee_projects),
        "actual_score": actual_score,
        "maximum_score": maximum_score,
        "performance_percentage": percentage,
        "calculated_rating": rating,
        "performance_label": label,
    }


employees = [
    {
        "id": 1,
        "name": "John Smith",
        "department": "Technology",
        "rating": 4,
        "status": "Promotion Ready",
    },
    {
        "id": 2,
        "name": "Sarah Jones",
        "department": "Operations",
        "rating": 3,
        "status": "Developing",
    },
    {
        "id": 3,
        "name": "Michael Brown",
        "department": "Finance",
        "rating": 5,
        "status": "High Potential",
    },
]

performance_reviews = [
    {
        "id": 1,
        "employee": "John Smith",
        "review_date": "2026-06-01",
        "rating": 4,
        "risk_level": "🟢 On Track",
        "feedback": "Strong performance and ready for more responsibility.",
    },
    {
        "id": 2,
        "employee": "Sarah Jones",
        "review_date": "2026-06-03",
        "rating": 3,
        "risk_level": "🟡 Needs Attention",
        "feedback": "Good progress but needs support with leadership skills.",
    },
]

project_outcomes = [
    {
        "id": 1,
        "employee": "John Smith",
        "project": "Project A",
        "outcome": "Delivered Early",
        "score": 5,
        "comments": "Completed ahead of schedule.",
    },
    {
        "id": 2,
        "employee": "John Smith",
        "project": "Project B",
        "outcome": "Met Target",
        "score": 4,
        "comments": "Delivered exactly on deadline.",
    },
    {
        "id": 3,
        "employee": "John Smith",
        "project": "Project C",
        "outcome": "Missed Deadline",
        "score": 2,
        "comments": "Delivered late but completed.",
    },
    {
        "id": 4,
        "employee": "Sarah Jones",
        "project": "Project D",
        "outcome": "Minor Delay",
        "score": 3,
        "comments": "Slight delay due to dependency issues.",
    },
    {
        "id": 5,
        "employee": "Sarah Jones",
        "project": "Project E",
        "outcome": "Met Target",
        "score": 4,
        "comments": "Met agreed delivery expectations.",
    },
]

development_plans = [
    {
        "id": 1,
        "employee": "John Smith",
        "goal": "Prepare for senior developer role",
        "skill": "Leadership",
        "status": "In Progress",
        "progress": 60,
        "target_date": "2026-08-30",
    },
    {
        "id": 2,
        "employee": "Sarah Jones",
        "goal": "Improve project management skills",
        "skill": "Planning",
        "status": "Not Started",
        "progress": 0,
        "target_date": "2026-09-15",
    },
]

competencies = [
    {
        "id": 1,
        "employee": "John Smith",
        "skill": "React.js",
        "level": "Advanced",
        "gap": "No",
    },
    {
        "id": 2,
        "employee": "Sarah Jones",
        "skill": "Leadership",
        "level": "Intermediate",
        "gap": "Yes",
    },
]

training_records = [
    {
        "id": 1,
        "employee": "John Smith",
        "course": "Advanced React Development",
        "completion_date": "2026-05-15",
        "status": "Completed",
    },
    {
        "id": 2,
        "employee": "Sarah Jones",
        "course": "Project Management Essentials",
        "completion_date": "2026-06-10",
        "status": "In Progress",
    },
]


@app.get("/")
def home():
    return {"message": "Employee Performance API is running"}


@app.get("/dashboard")
def get_dashboard():
    high_performers = len(
        [employee for employee in employees if employee["rating"] >= 4]
    )

    promotion_ready = len(
        [
            employee
            for employee in employees
            if "promotion" in employee["status"].lower()
            or "high potential" in employee["status"].lower()
        ]
    )

    skill_gaps = len([item for item in competencies if item["gap"].lower() == "yes"])

    training_completed = len(
        [
            record
            for record in training_records
            if record["status"].lower() == "completed"
        ]
    )

    average_rating = (
        round(
            sum(employee["rating"] for employee in employees) / len(employees),
            1,
        )
        if employees
        else 0
    )

    return {
        "total_employees": len(employees),
        "high_performers": high_performers,
        "promotion_ready": promotion_ready,
        "skill_gaps": skill_gaps,
        "training_completed": training_completed,
        "projects_completed": len(project_outcomes),
        "average_rating": average_rating,
    }


@app.get("/employees")
def get_employees():
    return employees


@app.post("/employees")
def add_employee(employee: Employee):
    new_employee = {"id": get_next_id(employees), **employee.dict()}
    employees.append(new_employee)
    return {"message": "Employee added successfully", "employee": new_employee}


@app.put("/employees/{employee_id}")
def update_employee(employee_id: int, employee: Employee):
    for index, existing_employee in enumerate(employees):
        if existing_employee["id"] == employee_id:
            updated_employee = {"id": employee_id, **employee.dict()}
            employees[index] = updated_employee
            return {
                "message": "Employee updated successfully",
                "employee": updated_employee,
            }

    raise HTTPException(status_code=404, detail="Employee not found")


@app.delete("/employees/{employee_id}")
def delete_employee(employee_id: int):
    for employee in employees:
        if employee["id"] == employee_id:
            employees.remove(employee)
            return {"message": "Employee deleted successfully"}

    raise HTTPException(status_code=404, detail="Employee not found")


@app.get("/performance-reviews")
def get_performance_reviews():
    return performance_reviews


@app.post("/performance-reviews")
def add_performance_review(review: PerformanceReview):
    new_review = {
        "id": get_next_id(performance_reviews),
        **review.dict(),
        "risk_level": get_risk_level(review.rating),
    }

    performance_reviews.append(new_review)
    return {"message": "Performance review added successfully", "review": new_review}


@app.put("/performance-reviews/{review_id}")
def update_performance_review(review_id: int, review: PerformanceReview):
    for index, existing_review in enumerate(performance_reviews):
        if existing_review["id"] == review_id:
            updated_review = {
                "id": review_id,
                **review.dict(),
                "risk_level": get_risk_level(review.rating),
            }

            performance_reviews[index] = updated_review
            return {
                "message": "Performance review updated successfully",
                "review": updated_review,
            }

    raise HTTPException(status_code=404, detail="Performance review not found")


@app.delete("/performance-reviews/{review_id}")
def delete_performance_review(review_id: int):
    for review in performance_reviews:
        if review["id"] == review_id:
            performance_reviews.remove(review)
            return {"message": "Performance review deleted successfully"}

    raise HTTPException(status_code=404, detail="Performance review not found")


@app.get("/project-outcomes")
def get_project_outcomes():
    return project_outcomes


@app.get("/project-outcomes/{employee_name}")
def get_project_outcomes_by_employee(employee_name: str):
    employee_projects = [
        project
        for project in project_outcomes
        if project["employee"].lower() == employee_name.lower()
    ]

    return {
        "employee": employee_name,
        "projects": employee_projects,
        "summary": calculate_project_performance(employee_name),
    }


@app.post("/project-outcomes")
def add_project_outcome(project: ProjectOutcome):
    score = get_project_score(project.outcome)

    new_project = {
        "id": get_next_id(project_outcomes),
        **project.dict(),
        "score": score,
    }

    project_outcomes.append(new_project)

    return {
        "message": "Project outcome added successfully",
        "project": new_project,
    }


@app.put("/project-outcomes/{project_id}")
def update_project_outcome(project_id: int, project: ProjectOutcome):
    for index, existing_project in enumerate(project_outcomes):
        if existing_project["id"] == project_id:
            updated_project = {
                "id": project_id,
                **project.dict(),
                "score": get_project_score(project.outcome),
            }

            project_outcomes[index] = updated_project

            return {
                "message": "Project outcome updated successfully",
                "project": updated_project,
            }

    raise HTTPException(status_code=404, detail="Project outcome not found")


@app.delete("/project-outcomes/{project_id}")
def delete_project_outcome(project_id: int):
    for project in project_outcomes:
        if project["id"] == project_id:
            project_outcomes.remove(project)
            return {"message": "Project outcome deleted successfully"}

    raise HTTPException(status_code=404, detail="Project outcome not found")


@app.get("/development-plans")
def get_development_plans():
    return development_plans


@app.post("/development-plans")
def add_development_plan(plan: DevelopmentPlan):
    new_plan = {"id": get_next_id(development_plans), **plan.dict()}
    development_plans.append(new_plan)
    return {"message": "Development plan added successfully", "plan": new_plan}


@app.put("/development-plans/{plan_id}")
def update_development_plan(plan_id: int, plan: DevelopmentPlan):
    for index, existing_plan in enumerate(development_plans):
        if existing_plan["id"] == plan_id:
            updated_plan = {"id": plan_id, **plan.dict()}
            development_plans[index] = updated_plan
            return {
                "message": "Development plan updated successfully",
                "plan": updated_plan,
            }

    raise HTTPException(status_code=404, detail="Development plan not found")


@app.delete("/development-plans/{plan_id}")
def delete_development_plan(plan_id: int):
    for plan in development_plans:
        if plan["id"] == plan_id:
            development_plans.remove(plan)
            return {"message": "Development plan deleted successfully"}

    raise HTTPException(status_code=404, detail="Development plan not found")


@app.get("/competencies")
def get_competencies():
    return competencies


@app.post("/competencies")
def add_competency(competency: Competency):
    new_competency = {"id": get_next_id(competencies), **competency.dict()}
    competencies.append(new_competency)
    return {"message": "Competency added successfully", "competency": new_competency}


@app.put("/competencies/{competency_id}")
def update_competency(competency_id: int, competency: Competency):
    for index, existing_competency in enumerate(competencies):
        if existing_competency["id"] == competency_id:
            updated_competency = {"id": competency_id, **competency.dict()}
            competencies[index] = updated_competency
            return {
                "message": "Competency updated successfully",
                "competency": updated_competency,
            }

    raise HTTPException(status_code=404, detail="Competency not found")


@app.delete("/competencies/{competency_id}")
def delete_competency(competency_id: int):
    for competency in competencies:
        if competency["id"] == competency_id:
            competencies.remove(competency)
            return {"message": "Competency deleted successfully"}

    raise HTTPException(status_code=404, detail="Competency not found")


@app.get("/training-records")
def get_training_records():
    return training_records


@app.post("/training-records")
def add_training_record(training: TrainingRecord):
    new_training = {"id": get_next_id(training_records), **training.dict()}
    training_records.append(new_training)
    return {"message": "Training record added successfully", "training": new_training}


@app.put("/training-records/{training_id}")
def update_training_record(training_id: int, training: TrainingRecord):
    for index, existing_training in enumerate(training_records):
        if existing_training["id"] == training_id:
            updated_training = {"id": training_id, **training.dict()}
            training_records[index] = updated_training
            return {
                "message": "Training record updated successfully",
                "training": updated_training,
            }

    raise HTTPException(status_code=404, detail="Training record not found")


@app.delete("/training-records/{training_id}")
def delete_training_record(training_id: int):
    for training in training_records:
        if training["id"] == training_id:
            training_records.remove(training)
            return {"message": "Training record deleted successfully"}

    raise HTTPException(status_code=404, detail="Training record not found")
