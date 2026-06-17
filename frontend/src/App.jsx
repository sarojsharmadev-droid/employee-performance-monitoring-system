import { useEffect, useState } from "react";
import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./App.css";
import {
  Users,
  Star,
  Rocket,
  TriangleAlert,
  GraduationCap,
  BriefcaseBusiness,
  Award,
} from "lucide-react";
import { BarChart3 } from "lucide-react";

import EmployeeList from "./components/EmployeeList";
import ReviewForm from "./components/ReviewForm";
import PerformanceReviews from "./components/PerformanceReviews";
import DevelopmentPlans from "./components/DevelopmentPlans";
import TrainingRecords from "./components/TrainingRecords";
import Competencies from "./components/Competencies";
import employeesImg from "./assets/employees.png";
import reviewsImg from "./assets/reviews.png";
import developmentImg from "./assets/development.png";
import competenciesImg from "./assets/competencies.png";
import trainingImg from "./assets/training.png";

function App() {
  const [employees, setEmployees] = useState([]);
  const [competencies, setCompetencies] = useState([]);
  const [trainingRecords, setTrainingRecords] = useState([]);
  const [projectOutcomes, setProjectOutcomes] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const location = useLocation();
  const isHomePage = location.pathname === "/";

    const menuItems = [
    { name: "Dashboard", path: "/", image: employeesImg }, // replace with dashboardImg if you have one
    { name: "Employees", path: "/employees", image: employeesImg },
    { name: "Reviews", path: "/reviews", image: reviewsImg },
    { name: "Development", path: "/development", image: developmentImg },
    { name: "Competencies", path: "/competencies", image: competenciesImg },
    { name: "Training", path: "/training", image: trainingImg }
  ];

    const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const currentMenuItem =
    menuItems.find((item) => item.path === location.pathname) ||
    menuItems[0];

  const handleMenuClick = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const employeeResponse = await axios.get("http://127.0.0.1:8000/employees");
      const competencyResponse = await axios.get("http://127.0.0.1:8000/competencies");
      const trainingResponse = await axios.get("http://127.0.0.1:8000/training-records");
      const projectResponse = await axios.get("http://127.0.0.1:8000/project-outcomes");

      setEmployees(employeeResponse.data);
      setCompetencies(competencyResponse.data);
      setTrainingRecords(trainingResponse.data);
      setProjectOutcomes(projectResponse.data);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
  };

  const averageRating =
    employees.length > 0
      ? (
          employees.reduce((total, employee) => total + employee.rating, 0) /
          employees.length
        ).toFixed(1)
      : 0;

  const highPerformers = employees.filter((emp) => emp.rating >= 4).length;

  const promotionReady = employees.filter(
    (emp) =>
      emp.status.toLowerCase().includes("promotion") ||
      emp.status.toLowerCase().includes("high potential")
  ).length;

  const skillGaps = competencies.filter(
    (item) => item.gap.toLowerCase() === "yes"
  ).length;

  const completedTraining = trainingRecords.filter(
    (record) => record.status.toLowerCase() === "completed"
  ).length;

  const addEmployee = async (newEmployee) => {
    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/employees",
        newEmployee
      );

      setEmployees([...employees, response.data.employee]);
    } catch (error) {
      console.error("Error adding employee:", error);
    }
  };

  const updateEmployee = async (id, updatedEmployee) => {
    try {
      const response = await axios.put(
        `http://127.0.0.1:8000/employees/${id}`,
        updatedEmployee
      );

      setEmployees(
        employees.map((employee) =>
          employee.id === id ? response.data.employee : employee
        )
      );

      setSelectedEmployee(null);
    } catch (error) {
      console.error("Error updating employee:", error);
    }
  };

  const editEmployee = (employee) => {
    setSelectedEmployee(employee);
  };

  const deleteEmployee = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/employees/${id}`);
      setEmployees(employees.filter((employee) => employee.id !== id));
    } catch (error) {
      console.error("Error deleting employee:", error);
    }
  };

  return (
<div className="container">

  {isHomePage ? (
    <>
      <div className="dashboard-hero">
        <div className="hero-icon">
          <BarChart3 size={58} />
        </div>

        <div className="hero-text">
          <h1>Employee Performance Dashboard</h1>
          <p>Overview of employee performance and key metrics</p>
          <div className="hero-line"></div>
        </div>
      </div>

      <div className="cards">
        <div className="card blue-card">
          <div className="metric-icon">
            <Users size={28} />
          </div>
          <h3>Total Employees</h3>
          <p>{employees.length}</p>
          <span>Active team members</span>
        </div>

        <div className="card green-card">
          <div className="metric-icon">
            <Star size={28} />
          </div>
          <h3>High Performers</h3>
          <p>{highPerformers}</p>
          <span>Strong rated employees</span>
        </div>

        <div className="card purple-card">
          <div className="metric-icon">
            <Rocket size={28} />
          </div>
          <h3>Promotion Ready</h3>
          <p>{promotionReady}</p>
          <span>Ready for growth</span>
        </div>

        <div className="card orange-card">
          <div className="metric-icon">
            <TriangleAlert size={28} />
          </div>
          <h3>Employees With Skill Gaps</h3>
          <p>{skillGaps}</p>
          <span>Need support</span>
        </div>

        <div className="card teal-card">
          <div className="metric-icon">
            <GraduationCap size={28} />
          </div>
          <h3>Training Completed</h3>
          <p>{completedTraining}</p>
          <span>Completed courses</span>
        </div>

        <div className="card pink-card">
          <div className="metric-icon">
            <BriefcaseBusiness size={28} />
          </div>
          <h3>Projects Completed</h3>
          <p>{projectOutcomes.length}</p>
          <span>Across all teams</span>
        </div>

        <div className="card blue-card">
          <div className="metric-icon">
            <Award size={28} />
          </div>
          <h3>Average Rating</h3>
          <p>{averageRating}</p>
          <span>Out of 5.0</span>
        </div>
      </div>

      <div className="section-menu">
        <Link to="/employees" className="section-card">
          <img src={employeesImg} alt="Employees" />
          <h3>Employees</h3>
        </Link>

        <Link to="/reviews" className="section-card">
          <img src={reviewsImg} alt="Reviews" />
          <h3>Performance Reviews</h3>
        </Link>

        <Link to="/development" className="section-card">
          <img src={developmentImg} alt="Development" />
          <h3>Development Plans</h3>
        </Link>

        <Link to="/competencies" className="section-card">
          <img src={competenciesImg} alt="Competencies" />
          <h3>Competencies</h3>
        </Link>

        <Link to="/training" className="section-card">
          <img src={trainingImg} alt="Training" />
          <h3>Training Records</h3>
        </Link>
      </div>
    </>
  ) : (
<div className="image-dropdown">
  <button
    className="image-dropdown-button"
    onClick={() => setIsMenuOpen(!isMenuOpen)}
  >
    <img src={currentMenuItem.image} alt={currentMenuItem.name} />

    <div>
      <h3>{currentMenuItem.name}</h3>
      <span>Switch section</span>
    </div>

    <span className="dropdown-arrow">⌄</span>
  </button>

  {isMenuOpen && (
    <div className="image-dropdown-menu">
      {menuItems.map((item) => (
        <button
          key={item.path}
          className="image-dropdown-item"
          onClick={() => handleMenuClick(item.path)}
        >
          <img src={item.image} alt={item.name} />
          <span>{item.name}</span>
        </button>
      ))}
    </div>
  )}
</div>
  )}

      <Routes>
        <Route
          path="/employees"
          element={
            <>
              <ReviewForm
                addEmployee={addEmployee}
                updateEmployee={updateEmployee}
                selectedEmployee={selectedEmployee}
              />

              <EmployeeList
                employees={employees}
                editEmployee={editEmployee}
                deleteEmployee={deleteEmployee}
              />
            </>
          }
        />

        <Route path="/reviews" element={<PerformanceReviews />} />
        <Route path="/development" element={<DevelopmentPlans />} />
        <Route path="/competencies" element={<Competencies />} />
        <Route path="/training" element={<TrainingRecords />} />
      </Routes>
    </div>
  );
}

export default App;