# ============================================================
# Database Initialisation and Data Seeding Script
# ============================================================

# Import database configuration and session factory.
from db import Base, engine, SessionLocal

# Import all database models used for seeding sample data.
from models import (
    EmployeeDB,
    PerformanceReviewDB,
    ProjectOutcomeDB,
    DevelopmentPlanDB,
    CompetencyDB,
    TrainingRecordDB,
)

# ============================================================
# Create Database Tables
# ============================================================

# Create all tables defined in the SQLAlchemy models if they
# do not already exist in the database.
Base.metadata.create_all(bind=engine)

# ============================================================
# Create Database Session
# ============================================================

# Open a database session for inserting seed data.
db = SessionLocal()

# ============================================================
# Remove Existing Performance Data
# ============================================================

# Clear previously inserted performance-related records to
# ensure the database contains a fresh set of sample data.
#
# User accounts are intentionally preserved because they are
# managed separately by the authentication system.
db.query(TrainingRecordDB).delete()
db.query(CompetencyDB).delete()
db.query(DevelopmentPlanDB).delete()
db.query(ProjectOutcomeDB).delete()
db.query(PerformanceReviewDB).delete()
db.query(EmployeeDB).delete()

# ============================================================
# Sample Employee Records
# ============================================================

# Core employee information used throughout the system.
employees = [
    EmployeeDB(name="Aisha Khan", department="Technology", rating=4, status="High Potential"),
    EmployeeDB(name="Daniel Carter", department="Finance", rating=3, status="Developing"),
    EmployeeDB(name="Priya Sharma", department="Operations", rating=5, status="Promotion Ready"),
    EmployeeDB(name="James Wilson", department="Technology", rating=3, status="Developing"),
    EmployeeDB(name="Emily Roberts", department="Human Resources", rating=4, status="Strong Performer"),
    EmployeeDB(name="Mohammed Ali", department="Risk Management", rating=2, status="Needs Support"),
    EmployeeDB(name="Sophie Turner", department="Marketing", rating=4, status="High Potential"),
    EmployeeDB(name="Lucas Brown", department="Data Analytics", rating=5, status="Promotion Ready"),
    EmployeeDB(name="Maya Patel", department="Customer Success", rating=3, status="Developing"),
    EmployeeDB(name="Noah Green", department="Technology", rating=0, status="New Starter"),
]


# ============================================================
# Sample Performance Review Records
# ============================================================

# Employee review history including ratings, risk levels,
# and manager feedback.
reviews = [
    PerformanceReviewDB(employee="Aisha Khan", review_date="2026-06-01", rating=4, risk_level="🟢 On Track", feedback="Consistent delivery and strong technical ownership."),
    PerformanceReviewDB(employee="Daniel Carter", review_date="2026-06-02", rating=3, risk_level="🟡 Needs Attention", feedback="Good finance knowledge but needs stronger stakeholder communication."),
    PerformanceReviewDB(employee="Priya Sharma", review_date="2026-06-03", rating=5, risk_level="🟢 On Track", feedback="Excellent leadership and operational delivery."),
    PerformanceReviewDB(employee="James Wilson", review_date="2026-06-04", rating=3, risk_level="🟡 Needs Attention", feedback="Improving steadily but needs support with delivery planning."),
    PerformanceReviewDB(employee="Emily Roberts", review_date="2026-06-05", rating=4, risk_level="🟢 On Track", feedback="Strong people management and dependable performance."),
    PerformanceReviewDB(employee="Mohammed Ali", review_date="2026-06-06", rating=2, risk_level="🔴 At Risk", feedback="Needs improvement in deadlines and risk documentation."),
    PerformanceReviewDB(employee="Sophie Turner", review_date="2026-06-07", rating=4, risk_level="🟢 On Track", feedback="Creative, proactive, and good campaign ownership."),
    PerformanceReviewDB(employee="Lucas Brown", review_date="2026-06-08", rating=5, risk_level="🟢 On Track", feedback="Outstanding analytical work and strong business impact."),
    PerformanceReviewDB(employee="Maya Patel", review_date="2026-06-09", rating=3, risk_level="🟡 Needs Attention", feedback="Positive customer focus but needs better escalation management."),
]

# ============================================================
# Sample Project Outcome Records
# ============================================================

# Project delivery results used to calculate employee
# performance and project contribution scores.
projects = [
    ProjectOutcomeDB(employee="Aisha Khan", project="Cloud Migration", outcome="Met Target", score=4, comments="Migration completed on planned timeline."),
    ProjectOutcomeDB(employee="Aisha Khan", project="API Refactor", outcome="Delivered Early", score=5, comments="Improved backend performance ahead of schedule."),

    ProjectOutcomeDB(employee="Daniel Carter", project="Budget Forecast", outcome="Minor Delay", score=3, comments="Delivered with small delay due to data issues."),
    ProjectOutcomeDB(employee="Daniel Carter", project="Cost Review", outcome="Met Target", score=4, comments="Accurate review completed on time."),

    ProjectOutcomeDB(employee="Priya Sharma", project="Operations Redesign", outcome="Delivered Early", score=5, comments="Reduced process delays significantly."),
    ProjectOutcomeDB(employee="Priya Sharma", project="Vendor Optimisation", outcome="Met Target", score=4, comments="Met savings target."),

    ProjectOutcomeDB(employee="James Wilson", project="Internal Tooling", outcome="Minor Delay", score=3, comments="Functional delivery but required extra review."),
    ProjectOutcomeDB(employee="James Wilson", project="Bug Reduction Sprint", outcome="Met Target", score=4, comments="Reduced open defects."),

    ProjectOutcomeDB(employee="Emily Roberts", project="Graduate Hiring", outcome="Met Target", score=4, comments="Hiring campaign completed successfully."),
    ProjectOutcomeDB(employee="Emily Roberts", project="Policy Refresh", outcome="Delivered Early", score=5, comments="Completed before HR deadline."),

    ProjectOutcomeDB(employee="Mohammed Ali", project="Risk Register Update", outcome="Missed Deadline", score=2, comments="Late submission with incomplete documentation."),
    ProjectOutcomeDB(employee="Mohammed Ali", project="Audit Preparation", outcome="Minor Delay", score=3, comments="Completed after extra support."),

    ProjectOutcomeDB(employee="Sophie Turner", project="Product Campaign", outcome="Delivered Early", score=5, comments="Campaign launched early with strong engagement."),
    ProjectOutcomeDB(employee="Sophie Turner", project="Brand Refresh", outcome="Met Target", score=4, comments="Delivered within scope."),

    ProjectOutcomeDB(employee="Lucas Brown", project="Sales Dashboard", outcome="Delivered Early", score=5, comments="Automated reporting and improved insight quality."),
    ProjectOutcomeDB(employee="Lucas Brown", project="Customer Churn Model", outcome="Delivered Early", score=5, comments="High-impact predictive model."),

    ProjectOutcomeDB(employee="Maya Patel", project="Support Workflow", outcome="Met Target", score=4, comments="Improved response process."),
    ProjectOutcomeDB(employee="Maya Patel", project="Escalation Review", outcome="Minor Delay", score=3, comments="Delayed due to dependency on external team."),
]

# ============================================================
# Sample Development Plan Records
# ============================================================

# Employee growth plans used to track career goals,
# development progress, and target completion dates.
development_plans = [
    DevelopmentPlanDB(employee="Aisha Khan", goal="Prepare for technical lead role", skill="Leadership", status="In Progress", progress=70, target_date="2026-09-30"),
    DevelopmentPlanDB(employee="Daniel Carter", goal="Improve stakeholder communication", skill="Communication", status="In Progress", progress=45, target_date="2026-10-15"),
    DevelopmentPlanDB(employee="Priya Sharma", goal="Prepare for operations manager role", skill="Strategic Planning", status="Completed", progress=100, target_date="2026-08-31"),
    DevelopmentPlanDB(employee="James Wilson", goal="Improve sprint delivery consistency", skill="Agile Planning", status="In Progress", progress=55, target_date="2026-09-20"),
    DevelopmentPlanDB(employee="Emily Roberts", goal="Strengthen employee relations capability", skill="Conflict Resolution", status="Completed", progress=90, target_date="2026-07-30"),
    DevelopmentPlanDB(employee="Mohammed Ali", goal="Improve audit documentation quality", skill="Risk Documentation", status="Not Started", progress=10, target_date="2026-11-15"),
    DevelopmentPlanDB(employee="Sophie Turner", goal="Build advanced campaign analytics skills", skill="Marketing Analytics", status="In Progress", progress=80, target_date="2026-09-10"),
    DevelopmentPlanDB(employee="Lucas Brown", goal="Prepare for senior data analyst role", skill="Advanced Analytics", status="Completed", progress=100, target_date="2026-08-15"),
    DevelopmentPlanDB(employee="Maya Patel", goal="Improve escalation ownership", skill="Customer Communication", status="In Progress", progress=50, target_date="2026-10-01"),
]

# ============================================================
# Sample Competency Records
# ============================================================

# Employee skills, competency levels, and identified
# development gaps.
competencies = [
    CompetencyDB(employee="Aisha Khan", skill="Python", level="Advanced", gap="No"),
    CompetencyDB(employee="Daniel Carter", skill="Financial Analysis", level="Intermediate", gap="No"),
    CompetencyDB(employee="Priya Sharma", skill="Operations Leadership", level="Expert", gap="No"),
    CompetencyDB(employee="James Wilson", skill="React.js", level="Intermediate", gap="Yes"),
    CompetencyDB(employee="Emily Roberts", skill="Employee Relations", level="Advanced", gap="No"),
    CompetencyDB(employee="Mohammed Ali", skill="Risk Reporting", level="Beginner", gap="Yes"),
    CompetencyDB(employee="Sophie Turner", skill="Campaign Strategy", level="Advanced", gap="No"),
    CompetencyDB(employee="Lucas Brown", skill="Data Analytics", level="Expert", gap="No"),
    CompetencyDB(employee="Maya Patel", skill="Customer Support", level="Intermediate", gap="Yes"),
]

# ============================================================
# Sample Training Records
# ============================================================

# Learning and development courses completed or currently
# being undertaken by employees.
training_records = [
    TrainingRecordDB(employee="Aisha Khan", course="Cloud Architecture Fundamentals", completion_date="2026-05-20", status="Completed"),
    TrainingRecordDB(employee="Daniel Carter", course="Stakeholder Communication", completion_date="2026-06-12", status="In Progress"),
    TrainingRecordDB(employee="Priya Sharma", course="Operations Leadership Programme", completion_date="2026-05-30", status="Completed"),
    TrainingRecordDB(employee="James Wilson", course="Agile Delivery Essentials", completion_date="2026-06-18", status="In Progress"),
    TrainingRecordDB(employee="Emily Roberts", course="Advanced HR Management", completion_date="2026-04-22", status="Completed"),
    TrainingRecordDB(employee="Mohammed Ali", course="Risk Controls and Compliance", completion_date="2026-06-25", status="In Progress"),
    TrainingRecordDB(employee="Sophie Turner", course="Digital Campaign Analytics", completion_date="2026-05-28", status="Completed"),
    TrainingRecordDB(employee="Lucas Brown", course="Machine Learning for Business", completion_date="2026-05-10", status="Completed"),
    TrainingRecordDB(employee="Maya Patel", course="Customer Escalation Handling", completion_date="2026-06-20", status="In Progress"),
]

# ============================================================
# Insert Sample Data
# ============================================================

# Add all seed records to the current transaction.
db.add_all(employees)
db.add_all(reviews)
db.add_all(projects)
db.add_all(development_plans)
db.add_all(competencies)
db.add_all(training_records)

# ============================================================
# Save Changes
# ============================================================

# Commit all inserted records to the database.
db.commit()
db.close()

print("Old performance data cleared and 10 new employee records inserted.")