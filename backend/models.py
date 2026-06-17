# SQLAlchemy column types used to define database table fields.
from sqlalchemy import Column, Integer, String, Text

# Base class inherited by all database models.
from db import Base


# ============================================================
# Employee Table
# ============================================================

class EmployeeDB(Base):
    """
    Stores employee profile information.
    """
    __tablename__ = "employees"

    # Unique employee identifier.
    id = Column(Integer, primary_key=True, index=True)

    # Employee full name.
    name = Column(String(100))

    # Department where the employee works.
    department = Column(String(100))

    # Performance rating (typically 1–5).
    rating = Column(Integer)

    # Current employee status.
    status = Column(String(100))


# ============================================================
# Performance Reviews Table
# ============================================================

class PerformanceReviewDB(Base):
    """
    Stores employee performance review records.
    """
    __tablename__ = "performance_reviews"

    # Unique review identifier.
    id = Column(Integer, primary_key=True, index=True)

    # Employee name associated with the review.
    employee = Column(String(100))

    # Date the review was conducted.
    review_date = Column(String(50))

    # Performance score assigned during review.
    rating = Column(Integer)

    # Risk category calculated from the rating.
    risk_level = Column(String(100))

    # Reviewer comments and feedback.
    feedback = Column(Text)


# ============================================================
# Project Outcomes Table
# ============================================================

class ProjectOutcomeDB(Base):
    """
    Stores project delivery outcomes and performance scores.
    """
    __tablename__ = "project_outcomes"

    # Unique project outcome identifier.
    id = Column(Integer, primary_key=True, index=True)

    # Employee responsible for the project.
    employee = Column(String(100))

    # Project name.
    project = Column(String(100))

    # Project delivery outcome.
    outcome = Column(String(100))

    # Numerical score derived from outcome.
    score = Column(Integer)

    # Additional project comments.
    comments = Column(Text)


# ============================================================
# Development Plans Table
# ============================================================

class DevelopmentPlanDB(Base):
    """
    Stores employee development and career growth plans.
    """
    __tablename__ = "development_plans"

    # Unique development plan identifier.
    id = Column(Integer, primary_key=True, index=True)

    # Employee associated with the development plan.
    employee = Column(String(100))

    # Career or development goal.
    goal = Column(Text)

    # Skill area being developed.
    skill = Column(String(100))

    # Current plan status.
    status = Column(String(100))

    # Completion progress percentage.
    progress = Column(Integer)

    # Target completion date.
    target_date = Column(String(50))


# ============================================================
# Competencies Table
# ============================================================

class CompetencyDB(Base):
    """
    Stores employee skills, competency levels, and skill gaps.
    """
    __tablename__ = "competencies"

    # Unique competency record identifier.
    id = Column(Integer, primary_key=True, index=True)

    # Employee associated with the competency record.
    employee = Column(String(100))

    # Skill name.
    skill = Column(String(100))

    # Skill proficiency level.
    level = Column(String(100))

    # Indicates whether a skill gap exists.
    gap = Column(String(20))


# ============================================================
# Training Records Table
# ============================================================

class TrainingRecordDB(Base):
    """
    Stores employee training and course completion records.
    """
    __tablename__ = "training_records"

    # Unique training record identifier.
    id = Column(Integer, primary_key=True, index=True)

    # Employee who completed or is completing training.
    employee = Column(String(100))

    # Training course name.
    course = Column(String(100))

    # Training completion date.
    completion_date = Column(String(50))

    # Training status (Completed / In Progress).
    status = Column(String(100))


# ============================================================
# Users Table
# ============================================================

class UserDB(Base):
    """
    Stores system user accounts used for authentication
    and role-based access control.
    """
    __tablename__ = "users"

    # Unique user identifier.
    id = Column(Integer, primary_key=True, index=True)

    # Unique username used for login.
    username = Column(String(100), unique=True, index=True)

    # Unique email address.
    email = Column(String(150), unique=True, index=True)

    # Securely hashed password.
    hashed_password = Column(String(255))

    # User role (Admin, Manager, Employee).
    role = Column(String(50))