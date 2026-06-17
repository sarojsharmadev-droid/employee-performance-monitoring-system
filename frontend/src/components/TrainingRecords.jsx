import { useEffect, useState } from "react";
import axios from "axios";
import {
  GraduationCap,
  Search,
  CheckCircle,
  Clock,
  TrendingUp,
  ClipboardList,
  Pencil,
  Trash2,
  User,
  Calendar,
  BookOpen,
} from "lucide-react";

// Component for managing employee training records and learning progress.
function TrainingRecords({ refreshEmployeeRatings }) {
  const [trainings, setTrainings] = useState([]);
  const [selectedTraining, setSelectedTraining] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [formData, setFormData] = useState({
    employee: "",
    course: "",
    completion_date: "",
    status: "",
  });

  // Load training records when the component is first rendered.
  useEffect(() => {
    loadTrainings();
  }, []);

  // Retrieve all training records from the backend API.
  const loadTrainings = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/training-records");
      setTrainings(response.data);
    } catch (error) {
      console.error("Error loading training records:", error);
    }
  };

  // Calculate training metrics for dashboard summary cards.
  const completedTrainings = trainings.filter(
    (training) => training.status.toLowerCase() === "completed"
  ).length;

  const inProgressTrainings = trainings.filter(
    (training) => training.status.toLowerCase() === "in progress"
  ).length;

  const completionRate =
    trainings.length > 0
      ? Math.round((completedTrainings / trainings.length) * 100)
      : 0;

  // Apply employee name and status filters to the training list.
  const filteredTrainings = trainings.filter((training) => {
    const matchesSearch = training.employee
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "" || training.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Generate employee initials and email for display purposes.
  const getInitials = (name) =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const getEmail = (name) =>
    `${name.toLowerCase().replaceAll(" ", ".")}@example.com`;

  // Apply visual status styling based on training completion state.
  const getStatusClass = (status) => {
    const lower = status.toLowerCase();

    if (lower.includes("completed")) {
      return "status-pill status-green";
    }

    if (lower.includes("in progress")) {
      return "status-pill status-blue";
    }

    return "status-pill status-gray";
  };

  // Update form state whenever the user modifies an input field.
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Populate the form with an existing training record for editing.
  const handleEdit = (training) => {
    setSelectedTraining(training);

    setFormData({
      employee: training.employee,
      course: training.course,
      completion_date: training.completion_date,
      status: training.status,
    });
  };

  // Create a new training record or update an existing one.
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (selectedTraining) {
        await axios.put(
          `http://127.0.0.1:8000/training-records/${selectedTraining.id}`,
          formData
        );
      } else {
        await axios.post("http://127.0.0.1:8000/training-records", formData);
      }

      setFormData({
        employee: "",
        course: "",
        completion_date: "",
        status: "",
      });

      setSelectedTraining(null);

      await loadTrainings();
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error saving training record:", error);
    }
  };

  // Delete a training record and refresh employee ratings.
  const deleteTraining = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/training-records/${id}`);

      await loadTrainings();
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error deleting training record:", error);
    }
  };

  return (
    <div className="training-section">
      <div className="modern-form-card">
        <div className="section-title-row">
          <div className="section-title-icon">
            <GraduationCap size={28} />
          </div>

          <div>
            <h2>
              {selectedTraining
                ? "Update Training Record"
                : "Training Records"}
            </h2>
            <p>Add and track employee learning and training completion.</p>
          </div>
        </div>

        {/* Form used to create and update employee training records */}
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
            <label>Course</label>
            <div className="input-with-icon">
              <BookOpen size={18} />
              <input
                type="text"
                name="course"
                placeholder="Enter course name"
                value={formData.course}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Completion Date</label>
            <div className="input-with-icon">
              <Calendar size={18} />
              <input
                type="date"
                name="completion_date"
                value={formData.completion_date}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="">Select status</option>
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>

          <button type="submit" className="primary-action-btn">
            + {selectedTraining ? "Update Training" : "Add Training"}
          </button>
        </form>
      </div>

      {/* Summary cards displaying key training statistics */}
      <div className="cards">
        <div className="card blue-card">
          <div className="metric-icon">
            <ClipboardList size={28} />
          </div>
          <h3>Total Training Records</h3>
          <p>{trainings.length}</p>
          <span>All assigned courses</span>
        </div>

        <div className="card green-card">
          <div className="metric-icon">
            <CheckCircle size={28} />
          </div>
          <h3>Completed</h3>
          <p>{completedTrainings}</p>
          <span>Finished training</span>
        </div>

        <div className="card purple-card">
          <div className="metric-icon">
            <Clock size={28} />
          </div>
          <h3>In Progress</h3>
          <p>{inProgressTrainings}</p>
          <span>Currently learning</span>
        </div>

        <div className="card teal-card">
          <div className="metric-icon">
            <TrendingUp size={28} />
          </div>
          <h3>Completion Rate</h3>
          <p>{completionRate}%</p>
          <span>Overall completion</span>
        </div>
      </div>

      <div className="employee-section modern-section">
        <div className="section-title-row">
          <div className="section-title-icon">
            <GraduationCap size={28} />
          </div>

          <div>
            <h2>Training Record List</h2>
            <p>
              View employee courses, completion status, and training progress.
            </p>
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
            <option value="Completed">Completed</option>
            <option value="In Progress">In Progress</option>
          </select>
        </div>

        {/* Table displaying filtered training records */}
        <table className="modern-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Course</th>
              <th>Completion Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredTrainings.map((training) => (
              <tr key={training.id}>
                <td>
                  <div className="employee-cell">
                    <div className="employee-avatar">
                      {getInitials(training.employee)}
                    </div>

                    <div>
                      <strong>{training.employee}</strong>
                      <p>{getEmail(training.employee)}</p>
                    </div>
                  </div>
                </td>

                <td>
                  <span className="skill-badge">
                    <BookOpen size={16} />
                    {training.course}
                  </span>
                </td>

                <td>{training.completion_date}</td>

                <td>
                  <span className={getStatusClass(training.status)}>
                    ● {training.status}
                  </span>
                </td>

                <td>
                  <button
                    className="modern-edit-btn"
                    onClick={() => handleEdit(training)}
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    className="modern-delete-btn"
                    onClick={() => deleteTraining(training.id)}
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
          Showing 1 to {filteredTrainings.length} of {trainings.length} training
          records
        </div>
      </div>
    </div>
  );
}

// Export component for use throughout the application.
export default TrainingRecords;