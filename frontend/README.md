# Employee Performance Monitoring System

## Overview

The Employee Performance Monitoring System is a full-stack web application designed to help organizations monitor employee performance, track development goals, assess competencies, manage training records, and evaluate project outcomes.

The system automatically calculates employee performance ratings based on data collected across multiple performance dimensions rather than relying on manual ratings.

---

## Technologies Used

### Frontend

* React.js
* React Router
* Axios
* CSS
* Lucide React Icons

### Backend

* FastAPI
* Python
* SQLAlchemy
* Pydantic

### Database

* PostgreSQL

---

## User Roles

### Admin

**Can:**

* View employees
* Add employees
* Edit employees
* Delete employees
* Manage performance reviews
* Manage development plans
* Manage competencies
* Manage training records
* Manage project outcomes

### Manager

**Can:**

* View employees
* Manage performance reviews
* Manage development plans
* Manage competencies
* Manage training records
* Manage project outcomes

**Cannot:**

* Add/Edit/Delete employees

### Employee

**Can:**

* View dashboard
* View employee records
* View performance reviews

**Cannot:**

* Add records
* Edit records
* Delete records
* Access Development Plans
* Access Competencies
* Access Training Records

---

## Application Modules

### 1. Employees

**Stores:**

* Employee Name
* Department
* Status

**Displays:**

* Calculated Performance Rating
* Calculated Score
* Performance Label

### 2. Performance Reviews

**Stores:**

* Employee
* Review Date
* Rating (1–5)
* Manager Feedback

**Purpose:**

Provides manager evaluation data used in performance calculations.

### 3. Project Outcomes

**Stores:**

* Employee
* Project Name
* Outcome
* Comments

Project outcomes are converted into scores.

#### Outcome Scoring

| Outcome         | Score |
| --------------- | ----- |
| Delivered Early | 5     |
| Met Target      | 4     |
| Minor Delay     | 3     |
| Missed Deadline | 2     |
| Failed Delivery | 1     |

### 4. Development Plans

**Stores:**

* Career Goal
* Skill Focus
* Status
* Progress Percentage

#### Progress Scoring

| Progress | Score |
| -------- | ----- |
| 81–100%  | 5     |
| 61–80%   | 4     |
| 41–60%   | 3     |
| 21–40%   | 2     |
| 0–20%    | 1     |

### 5. Competencies

**Stores:**

* Skill
* Competency Level
* Skill Gap

#### Competency Scoring

| Level        | Score |
| ------------ | ----- |
| Expert       | 5     |
| Advanced     | 4     |
| Intermediate | 3     |
| Beginner     | 2     |

If a skill gap exists:

* Beginner + Gap = 1
* Intermediate + Gap = 2

### 6. Training Records

**Stores:**

* Course Name
* Completion Date
* Status

#### Training Scoring

| Status      | Score |
| ----------- | ----- |
| Completed   | 5     |
| In Progress | 3     |
| Not Started | 1     |

---

## Performance Rating Calculation

The system automatically calculates ratings using five performance dimensions.

### Weighting Formula

| Category            | Weight |
| ------------------- | ------ |
| Performance Reviews | 40%    |
| Project Outcomes    | 25%    |
| Development Plans   | 15%    |
| Competencies        | 10%    |
| Training Records    | 10%    |

### Formula

```text
Weighted Score =
(Review Score × 0.40)
+ (Project Score × 0.25)
+ (Development Score × 0.15)
+ (Competency Score × 0.10)
+ (Training Score × 0.10)
```

### Percentage Conversion

```text
Performance Percentage =
(Weighted Score / 5) × 100
```

---

## Rating Scale

| Percentage | Rating | Label              |
| ---------- | ------ | ------------------ |
| 90–100     | 5      | Outstanding        |
| 75–89      | 4      | Strong Performer   |
| 60–74      | 3      | Meets Expectations |
| 40–59      | 2      | Needs Improvement  |
| 0–39       | 1      | At Risk            |

---

## Example Calculation

### Employee: John Smith

| Component   | Score |
| ----------- | ----- |
| Review      | 3     |
| Project     | 3.67  |
| Development | 3     |
| Competency  | 4     |
| Training    | 5     |

### Calculation

```text
(3 × 0.40)
+ (3.67 × 0.25)
+ (3 × 0.15)
+ (4 × 0.10)
+ (5 × 0.10)

= 3.4675
```

### Percentage

```text
(3.4675 / 5) × 100

= 69.35%
```

### Final Result

```text
Rating: 3/5
Label: Meets Expectations
```

---

## Database Tables

The application uses the following PostgreSQL tables:

* employees
* performance_reviews
* project_outcomes
* development_plans
* competencies
* training_records
* users

---

## Running the Project

### Backend

```bash
cd backend
uvicorn app:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://127.0.0.1:5173
```

---

## Key Features

* Role-based access control
* JWT authentication
* PostgreSQL database integration
* Automatic performance rating calculation
* Employee development tracking
* Competency gap analysis
* Training management
* Project performance evaluation
* Interactive dashboard with performance metrics

---

## Future Improvements

* Data visualizations and charts
* Email notifications
* PDF report generation
* Employee self-assessment
* AI-based performance recommendations
* Advanced analytics dashboard
