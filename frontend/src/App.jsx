// App.jsx
// Main application component for the Employee Performance Monitoring System.
// Handles authentication, routing, dashboard metrics, employee management,
// role-based access control, and communication with the FastAPI backend.
import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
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
  BarChart3,
} from "lucide-react";

import Login from "./components/Login";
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

// Main application component responsible for authentication,
// routing, dashboard metrics and role-based access control.
function App() {
  // Restore logged-in user session from localStorage when the app loads.
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    const role = localStorage.getItem("role");

    return token ? { token, username, role } : null;
  });

  const [employees, setEmployees] = useState([]);
  const [competencies, setCompetencies] = useState([]);
  const [trainingRecords, setTrainingRecords] = useState([]);
  const [projectOutcomes, setProjectOutcomes] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === "/";
  const role = user?.role?.toLowerCase();

  // Configure navigation items based on the logged-in user's role.
  const menuItems =
    role === "employee"
      ? [
          { name: "Dashboard", path: "/", image: employeesImg },
          { name: "Employees", path: "/employees", image: employeesImg },
          { name: "Reviews", path: "/reviews", image: reviewsImg },
        ]
      : [
          { name: "Dashboard", path: "/", image: employeesImg },
          { name: "Employees", path: "/employees", image: employeesImg },
          { name: "Reviews", path: "/reviews", image: reviewsImg },
          { name: "Development", path: "/development", image: developmentImg },
          { name: "Competencies", path: "/competencies", image: competenciesImg },
          { name: "Training", path: "/training", image: trainingImg },
        ];

  const sectionCards = menuItems.filter((item) => item.path !== "/");

  const currentMenuItem =
    menuItems.find((item) => item.path === location.pathname) || menuItems[0];

  const handleMenuClick = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  // Clear stored authentication data and return user to login screen.
  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    navigate("/");
  };

  // Reload dashboard data when the user logs in or changes section.
  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, location.pathname]);

  // Retrieve data required for dashboard cards and child components.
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

  // Refreshes calculated ratings after performance-related records change.
  const refreshEmployeeRatings = () => {
    loadDashboardData();
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // Calculate dashboard metrics from the loaded employee performance data.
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

  // Create a new employee record and refresh performance data.
  const addEmployee = async (newEmployee) => {
    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/employees",
        newEmployee
      );

      setEmployees([...employees, response.data.employee]);
      refreshEmployeeRatings();
    } catch (error) {
      console.error("Error adding employee:", error);
    }
  };

  // Update an existing employee record and refresh performance data.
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
      refreshEmployeeRatings();
    } catch (error) {
      console.error("Error updating employee:", error);
    }
  };

  const editEmployee = (employee) => {
    setSelectedEmployee(employee);
  };

  // Delete an employee record and refresh dashboard information.
  const deleteEmployee = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/employees/${id}`);
      setEmployees(employees.filter((employee) => employee.id !== id));
      refreshEmployeeRatings();
    } catch (error) {
      console.error("Error deleting employee:", error);
    }
  };

  return (
    <div className="container">
      <div className="user-top-bar">
        <div>
          Logged in as <strong>{user.username}</strong> ({user.role})
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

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

          {/* Dashboard metric cards showing overall performance summary */}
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

          {/* Section cards used to navigate to each application module */}
          <div className="section-menu">
            {sectionCards.map((item) => (
              <Link key={item.path} to={item.path} className="section-card">
                <img src={item.image} alt={item.name} />
                <h3>
                  {item.name === "Reviews" ? "Performance Reviews" : item.name}
                </h3>
              </Link>
            ))}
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

      {/* Application routes with role-based access control */}
      <Routes>
        <Route
          path="/employees"
          element={
            <>
              <ReviewForm
                addEmployee={addEmployee}
                updateEmployee={updateEmployee}
                selectedEmployee={selectedEmployee}
                role={user?.role}
              />

              <EmployeeList
                employees={employees}
                editEmployee={editEmployee}
                deleteEmployee={deleteEmployee}
                role={user?.role}
              />
            </>
          }
        />

        <Route
          path="/reviews"
          element={
            <PerformanceReviews
              role={user?.role}
              refreshEmployeeRatings={refreshEmployeeRatings}
            />
          }
        />

        {role !== "employee" ? (
          <>
            <Route
              path="/development"
              element={
                <DevelopmentPlans
                  refreshEmployeeRatings={refreshEmployeeRatings}
                />
              }
            />

            <Route
              path="/competencies"
              element={
                <Competencies
                  refreshEmployeeRatings={refreshEmployeeRatings}
                />
              }
            />

            <Route
              path="/training"
              element={
                <TrainingRecords
                  refreshEmployeeRatings={refreshEmployeeRatings}
                />
              }
            />
          </>
        ) : (
          <>
            <Route path="/development" element={<Navigate to="/" replace />} />
            <Route path="/competencies" element={<Navigate to="/" replace />} />
            <Route path="/training" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </div>
  );
}

// Export the root application component.
export default App;