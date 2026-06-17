// ============================================================
// Development Plans Component
// Allows managers to create, monitor and manage employee
// development goals, progress and career growth plans.
// ============================================================
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Target,
  Search,
  ClipboardList,
  Rocket,
  CheckCircle,
  TrendingUp,
  Pencil,
  Trash2,
  User,
  Calendar,
  BookOpen,
} from "lucide-react";

// Component state used for development plan records,
// searching, filtering, editing and form management.
function DevelopmentPlans({ refreshEmployeeRatings }) {
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [formData, setFormData] = useState({
    employee: "",
    goal: "",
    skill: "",
    status: "",
    progress: "",
    target_date: "",
  });

  // Load development plan records when the component is first rendered.
  useEffect(() => {
    loadPlans();
  }, []);
// Retrieves development plan data from the FastAPI backend.
  const loadPlans = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/development-plans");
      setPlans(response.data);
    } catch (error) {
      console.error("Error loading development plans:", error);
    }
  };

  const filteredPlans = plans.filter((plan) => {
    const matchesSearch = plan.employee
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "" || plan.status === statusFilter;

    return matchesSearch && matchesStatus;
  });
// Calculates development plan metrics displayed
// in the dashboard summary cards.
  const averageProgress =
    plans.length > 0
      ? Math.round(
          plans.reduce((total, plan) => total + Number(plan.progress), 0) /
            plans.length
        )
      : 0;

  const completedPlans = plans.filter(
    (plan) => plan.status.toLowerCase() === "completed"
  ).length;

  const inProgressPlans = plans.filter(
    (plan) => plan.status.toLowerCase() === "in progress"
  ).length;

  const getInitials = (name) =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const getEmail = (name) =>
    `${name.toLowerCase().replaceAll(" ", ".")}@example.com`;

  const getStatusClass = (status) => {
    const lowerStatus = status.toLowerCase();

    if (lowerStatus.includes("completed")) {
      return "status-pill status-green";
    }

    if (lowerStatus.includes("in progress")) {
      return "status-pill status-blue";
    }

    if (lowerStatus.includes("not started")) {
      return "status-pill status-yellow";
    }

    return "status-pill status-gray";
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = (plan) => {
    setSelectedPlan(plan);

    setFormData({
      employee: plan.employee,
      goal: plan.goal,
      skill: plan.skill,
      status: plan.status,
      progress: plan.progress,
      target_date: plan.target_date,
    });
  };

  // Creates a new development plan or updates an existing
// plan depending on whether edit mode is active.
  const handleSubmit = async (e) => {
    e.preventDefault();

    const planData = {
      ...formData,
      progress: Number(formData.progress),
    };

    try {
      if (selectedPlan) {
        await axios.put(
          `http://127.0.0.1:8000/development-plans/${selectedPlan.id}`,
          planData
        );
      } else {
        await axios.post("http://127.0.0.1:8000/development-plans", planData);
      }

      setFormData({
        employee: "",
        goal: "",
        skill: "",
        status: "",
        progress: "",
        target_date: "",
      });

      setSelectedPlan(null);

      await loadPlans();
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error saving development plan:", error);
    }
  };
// Deletes a development plan record and refreshes
// the displayed development plan data.
  const deletePlan = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/development-plans/${id}`);

      await loadPlans();
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error deleting development plan:", error);
    }
  };

  return (
    <div className="development-section">
      <div className="modern-form-card">
        <div className="section-title-row">
          <div className="section-title-icon">
            <Target size={28} />
          </div>

          <div>
            <h2>{selectedPlan ? "Update Development Plan" : "Development Plans"}</h2>
            <p>Create and track employee growth and career development plans.</p>
          </div>
        </div>

        <form className="modern-form-grid" onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Employee Name</label>
            <div className="input-with-icon">
              <User size={18} />
              <input
                type="text"
                name="employee"
                placeholder="Enter employee name"
                value={formData.employee}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Career Goal</label>
            <div className="input-with-icon">
              <Target size={18} />
              <input
                type="text"
                name="goal"
                placeholder="Enter career goal"
                value={formData.goal}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Skill Focus</label>
            <div className="input-with-icon">
              <BookOpen size={18} />
              <input
                type="text"
                name="skill"
                placeholder="Enter skill focus"
                value={formData.skill}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Status</label>
            <select name="status" value={formData.status} onChange={handleChange}>
              <option value="">Select status</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="input-group">
            <label>Progress %</label>
            <input
              type="number"
              name="progress"
              placeholder="0-100"
              min="0"
              max="100"
              value={formData.progress}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label>Target Date</label>
            <div className="input-with-icon">
              <Calendar size={18} />
              <input
                type="date"
                name="target_date"
                value={formData.target_date}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" className="primary-action-btn">
            + {selectedPlan ? "Update Plan" : "Add Plan"}
          </button>
        </form>
      </div>

      <div className="cards">
        <div className="card blue-card">
          <div className="metric-icon">
            <ClipboardList size={28} />
          </div>
          <h3>Total Plans</h3>
          <p>{plans.length}</p>
          <span>Active growth plans</span>
        </div>

        <div className="card purple-card">
          <div className="metric-icon">
            <Rocket size={28} />
          </div>
          <h3>In Progress</h3>
          <p>{inProgressPlans}</p>
          <span>Currently developing</span>
        </div>

        <div className="card green-card">
          <div className="metric-icon">
            <CheckCircle size={28} />
          </div>
          <h3>Completed</h3>
          <p>{completedPlans}</p>
          <span>Goals achieved</span>
        </div>

        <div className="card teal-card">
          <div className="metric-icon">
            <TrendingUp size={28} />
          </div>
          <h3>Average Progress</h3>
          <p>{averageProgress}%</p>
          <span>Overall plan progress</span>
        </div>
      </div>

      <div className="employee-section modern-section">
        <div className="section-title-row">
          <div className="section-title-icon">
            <ClipboardList size={28} />
          </div>

          <div>
            <h2>Development Plan List</h2>
            <p>Monitor employee goals, skill focus areas, and progress.</p>
          </div>

          <div className="modern-search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search employee..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="modern-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="In Progress">In Progress</option>
            <option value="Not Started">Not Started</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <table className="modern-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Career Goal</th>
              <th>Skill Focus</th>
              <th>Status</th>
              <th>Progress</th>
              <th>Target Date</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredPlans.map((plan) => (
              <tr key={plan.id}>
                <td>
                  <div className="employee-cell">
                    <div className="employee-avatar">{getInitials(plan.employee)}</div>
                    <div>
                      <strong>{plan.employee}</strong>
                      <p>{getEmail(plan.employee)}</p>
                    </div>
                  </div>
                </td>

                <td>{plan.goal}</td>
                <td>{plan.skill}</td>

                <td>
                  <span className={getStatusClass(plan.status)}>
                    ● {plan.status}
                  </span>
                </td>

                <td>
                  <div className="progress-cell">
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${Number(plan.progress)}%` }}
                      ></div>
                    </div>
                    <span>{plan.progress}%</span>
                  </div>
                </td>

                <td>{plan.target_date}</td>

                <td>
                  <button className="modern-edit-btn" onClick={() => handleEdit(plan)}>
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    className="modern-delete-btn"
                    onClick={() => deletePlan(plan.id)}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="table-footer">
          Showing 1 to {filteredPlans.length} of {plans.length} development plans
        </div>
      </div>
    </div>
  );
}

export default DevelopmentPlans;