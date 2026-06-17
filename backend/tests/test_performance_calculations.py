from types import SimpleNamespace

from app import (
    get_risk_level,
    get_project_score,
    calculate_project_performance,
    average,
    progress_to_score,
    development_status_to_score,
    competency_to_score,
    training_to_score,
    score_to_rating,
    rating_to_label,
)


# ============================================================
# Performance Review Logic Tests
# ============================================================

def test_performance_review_risk_level():
    """
    Tests that manager review ratings are correctly converted into
    risk-level labels used in the performance review section.
    """

    assert get_risk_level(5) == "🟢 On Track"
    assert get_risk_level(4) == "🟢 On Track"
    assert get_risk_level(3) == "🟡 Needs Attention"
    assert get_risk_level(2) == "🔴 At Risk"
    assert get_risk_level(1) == "🔴 At Risk"


# ============================================================
# Project Outcome Logic Tests
# ============================================================

def test_project_outcome_score():
    """
    Tests that each project delivery outcome is converted into
    the correct numerical score used in final employee ratings.
    """

    assert get_project_score("Delivered Early") == 5
    assert get_project_score("Met Target") == 4
    assert get_project_score("Minor Delay") == 3
    assert get_project_score("Missed Deadline") == 2
    assert get_project_score("Failed Delivery") == 1
    assert get_project_score("Unknown Outcome") == 0


def test_project_performance_summary():
    """
    Tests the project performance summary calculation for an
    employee with multiple project outcome scores.
    """

    projects = [
        SimpleNamespace(score=5),
        SimpleNamespace(score=4),
        SimpleNamespace(score=3),
    ]

    result = calculate_project_performance("Test Employee", projects)

    assert result["employee"] == "Test Employee"
    assert result["projects_completed"] == 3
    assert result["actual_score"] == 12
    assert result["maximum_score"] == 15
    assert result["performance_percentage"] == 80.0
    assert result["calculated_rating"] == 4
    assert result["performance_label"] == "🟢 Strong Performer"


def test_project_performance_with_no_projects():
    """
    Tests that employees with no project records receive a safe
    default project summary instead of causing a calculation error.
    """

    result = calculate_project_performance("Test Employee", [])

    assert result["projects_completed"] == 0
    assert result["actual_score"] == 0
    assert result["maximum_score"] == 0
    assert result["performance_percentage"] == 0
    assert result["calculated_rating"] == 0
    assert result["performance_label"] == "No project data"


# ============================================================
# Shared Calculation Utility Tests
# ============================================================

def test_average_score():
    """
    Tests the average helper function used across reviews, projects,
    development plans, competencies, and training calculations.
    """

    assert average([5, 4, 3]) == 4.0
    assert average([3.67, 4.0]) == 3.83
    assert average([]) == 0


# ============================================================
# Development Plan Logic Tests
# ============================================================

def test_development_progress_score():
    """
    Tests that development progress percentages are correctly mapped
    to a 1-to-5 score for employee development calculations.
    """

    assert progress_to_score(100) == 5
    assert progress_to_score(81) == 5
    assert progress_to_score(80) == 4
    assert progress_to_score(61) == 4
    assert progress_to_score(60) == 3
    assert progress_to_score(41) == 3
    assert progress_to_score(40) == 2
    assert progress_to_score(21) == 2
    assert progress_to_score(20) == 1
    assert progress_to_score(0) == 1


def test_development_status_score():
    """
    Tests that development plan statuses are converted into the
    correct score values used alongside progress percentage.
    """

    assert development_status_to_score("Completed") == 5
    assert development_status_to_score("In Progress") == 3
    assert development_status_to_score("Not Started") == 1


# ============================================================
# Competency Logic Tests
# ============================================================

def test_competency_score_without_gap():
    """
    Tests competency scoring when no skill gap is identified.
    Higher competency levels should receive higher scores.
    """

    assert competency_to_score("Expert", "No") == 5
    assert competency_to_score("Advanced", "No") == 4
    assert competency_to_score("Intermediate", "No") == 3
    assert competency_to_score("Beginner", "No") == 2


def test_competency_score_with_gap():
    """
    Tests competency scoring when a skill gap exists.
    The score is reduced to reflect development needs.
    """

    assert competency_to_score("Expert", "Yes") == 4
    assert competency_to_score("Advanced", "Yes") == 3
    assert competency_to_score("Intermediate", "Yes") == 2
    assert competency_to_score("Beginner", "Yes") == 1


# ============================================================
# Training Record Logic Tests
# ============================================================

def test_training_score():
    """
    Tests that training completion statuses are correctly converted
    into scores used in the overall performance calculation.
    """

    assert training_to_score("Completed") == 5
    assert training_to_score("In Progress") == 3
    assert training_to_score("Not Started") == 1


# ============================================================
# Final Employee Rating Logic Tests
# ============================================================

def test_score_to_final_rating():
    """
    Tests that calculated performance percentages are correctly
    converted into final 1-to-5 employee ratings.
    """

    assert score_to_rating(95) == 5
    assert score_to_rating(90) == 5
    assert score_to_rating(80) == 4
    assert score_to_rating(75) == 4
    assert score_to_rating(65) == 3
    assert score_to_rating(60) == 3
    assert score_to_rating(50) == 2
    assert score_to_rating(40) == 2
    assert score_to_rating(20) == 1
    assert score_to_rating(0) == 0


def test_rating_to_label():
    """
    Tests that final employee ratings are mapped to the correct
    human-readable performance labels displayed in the frontend.
    """

    assert rating_to_label(5) == "Outstanding"
    assert rating_to_label(4) == "Strong Performer"
    assert rating_to_label(3) == "Meets Expectations"
    assert rating_to_label(2) == "Needs Improvement"
    assert rating_to_label(1) == "At Risk"
    assert rating_to_label(0) == "Not Yet Assessed"
    assert rating_to_label(99) == "Not Rated"