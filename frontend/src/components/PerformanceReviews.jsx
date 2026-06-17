import { useEffect, useState } from "react";
import axios from "axios";
import {
  Star,
  Search,
  Clock,
  Pencil,
  Trash2,
  ClipboardCheck,
  MessageSquare,
  Calendar,
  User,
  FolderKanban,
  ArrowLeft,
  BarChart3,
} from "lucide-react";

// ============================================================
// Performance Reviews Component
// Manages employee performance reviews and project outcomes.
// Supports role-based actions, review filtering and rating refresh.
// ============================================================
function PerformanceReviews({ role, refreshEmployeeRatings }) {
  // Checks whether the logged-in user has permission to manage records.
  const canManage = role === "Admin" || role === "Manager";

  // State used for filtering, review records and selected edit records.
  const [ratingFilter, setRatingFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [reviews, setReviews] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);
  const [projectSummary, setProjectSummary] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);

  // Form state for creating or updating performance reviews.
  const [formData, setFormData] = useState({
    employee: "",
    review_date: "",
    rating: "",
    feedback: "",
  });

  // Form state for creating or updating project outcome records.
  const [projectFormData, setProjectFormData] = useState({
    employee: "",
    project: "",
    outcome: "",
    comments: "",
  });

  // Load performance reviews when the component first renders.
  useEffect(() => {
    loadReviews();
  }, []);

  // Retrieves all performance review records from the backend API.
  const loadReviews = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/performance-reviews");
      setReviews(response.data);
    } catch (error) {
      console.error("Error loading reviews:", error);
    }
  };

  // Loads project outcomes and summary data for the selected employee.
  const loadProjectSummary = async (employeeName) => {
    try {
      const response = await axios.get(
        `http://127.0.0.1:8000/project-outcomes/${employeeName}`
      );

      setProjectSummary(response.data);
      setSelectedProject(null);
      setProjectFormData({
        employee: employeeName,
        project: "",
        outcome: "",
        comments: "",
      });
    } catch (error) {
      console.error("Error loading project summary:", error);
    }
  };

  // Returns the user from project summary view back to review history.
  const backToReviewHistory = () => {
    setProjectSummary(null);
    setSelectedProject(null);
  };

  // Updates performance review form fields as the user types.
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Updates project outcome form fields as the user types.
  const handleProjectChange = (e) => {
    setProjectFormData({ ...projectFormData, [e.target.name]: e.target.value });
  };

  // Loads a selected performance review into the form for editing.
  const handleEdit = (review) => {
    if (!canManage) return;

    setSelectedReview(review);
    setProjectSummary(null);

    setFormData({
      employee: review.employee,
      review_date: review.review_date,
      rating: review.rating,
      feedback: review.feedback,
    });
  };

  // Creates a new review or updates an existing review.
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!canManage) return;

    const reviewData = {
      ...formData,
      rating: Number(formData.rating),
    };

    try {
      if (selectedReview) {
        await axios.put(
          `http://127.0.0.1:8000/performance-reviews/${selectedReview.id}`,
          reviewData
        );
      } else {
        await axios.post("http://127.0.0.1:8000/performance-reviews", reviewData);
      }

      setFormData({
        employee: "",
        review_date: "",
        rating: "",
        feedback: "",
      });

      setSelectedReview(null);
      await loadReviews();
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error saving review:", error);
    }
  };

  // Deletes a performance review and refreshes employee ratings.
  const deleteReview = async (id) => {
    if (!canManage) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/performance-reviews/${id}`);
      await loadReviews();
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error deleting review:", error);
    }
  };

  // Loads a selected project outcome into the form for editing.
  const handleProjectEdit = (project) => {
    if (!canManage) return;

    setSelectedProject(project);

    setProjectFormData({
      employee: project.employee,
      project: project.project,
      outcome: project.outcome,
      comments: project.comments,
    });
  };

  // Creates or updates project outcome records for an employee.
  const handleProjectSubmit = async (e) => {
    e.preventDefault();

    if (!canManage) return;

    try {
      if (selectedProject) {
        await axios.put(
          `http://127.0.0.1:8000/project-outcomes/${selectedProject.id}`,
          projectFormData
        );
      } else {
        await axios.post("http://127.0.0.1:8000/project-outcomes", projectFormData);
      }

      const employeeName = projectFormData.employee;

      setProjectFormData({
        employee: employeeName,
        project: "",
        outcome: "",
        comments: "",
      });

      setSelectedProject(null);
      await loadProjectSummary(employeeName);
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error saving project outcome:", error);
    }
  };

  // Deletes a project outcome and reloads the employee project summary.
  const deleteProject = async (id) => {
    if (!canManage) return;

    try {
      const employeeName = projectSummary.summary.employee;
      await axios.delete(`http://127.0.0.1:8000/project-outcomes/${id}`);
      await loadProjectSummary(employeeName);
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error deleting project outcome:", error);
    }
  };

  // Generates initials used in employee avatar displays.
  const getInitials = (name) =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  // Generates a simple email format from employee name.
  const getEmail = (name) =>
    `${name.toLowerCase().replaceAll(" ", ".")}@example.com`;

  // Returns badge styling based on review risk level.
  const getRiskClass = (riskLevel) => {
    const lower = riskLevel.toLowerCase();

    if (lower.includes("on track")) return "status-pill status-green";
    if (lower.includes("needs attention")) return "status-pill status-yellow";
    return "status-pill status-red";
  };

  // Filters reviews by employee search term and selected rating.
  const filteredReviews = reviews.filter((review) => {
    const matchesSearch = review.employee
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesRating =
      ratingFilter === "" || review.rating === Number(ratingFilter);

    return matchesSearch && matchesRating;
  });

  return (
    <div className="review-section">
      {!projectSummary && (
        <>
          {canManage && (
            <div className="modern-form-card">
              <div className="section-title-row">
                <div className="section-title-icon">
                  <ClipboardCheck size={28} />
                </div>

                <div>
                  <h2>
                    {selectedReview
                      ? "Update Performance Review"
                      : "Performance Reviews"}
                  </h2>
                  <p>Add a new performance review for an employee.</p>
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
                  <label>Review Date</label>
                  <div className="input-with-icon">
                    <Calendar size={18} />
                    <input
                      type="date"
                      name="review_date"
                      value={formData.review_date}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label>Rating (1-5)</label>
                  <div className="input-with-icon">
                    <Star size={18} />
                    <input
                      type="number"
                      name="rating"
                      placeholder="Select rating"
                      min="1"
                      max="5"
                      value={formData.rating}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                 <div className="input-group">
                  <label>Manager Feedback</label>
                  <div className="input-with-icon">
                    <MessageSquare size={18} />
                    <input
                      type="text"
                      name="feedback"
                      placeholder="Enter feedback"
                      value={formData.feedback}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <button type="submit" className="primary-action-btn">
                  + {selectedReview ? "Update Review" : "Add Review"}
                </button>
              </form>
            </div>
          )}

          {/* Review history table with search, rating filter and role-based actions */}
          <div className="employee-section modern-section">
            <div className="section-title-row">
              <div className="section-title-icon">
                <Clock size={28} />
              </div>

              <div>
                <h2>Review History</h2>
                <p>
                  {canManage
                    ? "View and manage all performance reviews."
                    : "View performance review history."}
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
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
              >
                <option value="">All Ratings</option>
                <option value="1">1 Star</option>
                <option value="2">2 Stars</option>
                <option value="3">3 Stars</option>
                <option value="4">4 Stars</option>
                <option value="5">5 Stars</option>
              </select>
            </div>

            <table className="modern-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Review Date</th>
                  <th>Rating</th>
                  <th>Risk Level</th>
                  <th>Manager Feedback</th>
                  {canManage && <th>Action</th>}
                </tr>
              </thead>

              <tbody>
                {filteredReviews.map((review) => (
                  <tr key={review.id}>
                    <td>
                      <button
                        className="employee-cell link-employee-cell"
                        onClick={() => loadProjectSummary(review.employee)}
                      >
                        <div className="employee-avatar">
                          {getInitials(review.employee)}
                        </div>

                        <div>
                          <strong>{review.employee}</strong>
                          <p>{getEmail(review.employee)}</p>
                        </div>
                      </button>
                    </td>

                    <td>{review.review_date}</td>

                    <td>
                      <span className="rating-badge">
                        <Star size={17} fill="currentColor" />
                        {review.rating} / 5
                      </span>
                    </td>

                    <td>
                      <span className={getRiskClass(review.risk_level)}>
                        {review.risk_level}
                      </span>
                    </td>

                    <td>{review.feedback}</td>

                    {canManage && (
                      <td>
                        <button
                          className="modern-edit-btn"
                          onClick={() => handleEdit(review)}
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        <button
                          className="modern-delete-btn"
                          onClick={() => deleteReview(review.id)}
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="table-footer">
              Showing 1 to {filteredReviews.length} of {reviews.length} reviews
            </div>
          </div>
        </>
      )}

      {/* Project performance summary view shown after selecting an employee */}
      {projectSummary && (
        <div className="employee-section modern-section">
          <button className="modern-back-btn" onClick={backToReviewHistory}>
            <ArrowLeft size={18} />
            Back to Review History
          </button>

          <div className="section-title-row">
            <div className="section-title-icon">
              <BarChart3 size={28} />
            </div>

            <div>
              <h2>Project Performance Summary</h2>
              <p>Review project outcomes and calculated performance rating.</p>
            </div>
          </div>

          {/* Summary cards showing calculated project performance metrics */}
          <div className="summary-grid">
            <div className="summary-card">
              <span>Employee</span>
              <strong>{projectSummary.summary.employee}</strong>
            </div>

            <div className="summary-card">
              <span>Projects Completed</span>
              <strong>{projectSummary.summary.projects_completed}</strong>
            </div>

            <div className="summary-card">
              <span>Actual Score</span>
              <strong>{projectSummary.summary.actual_score}</strong>
            </div>

            <div className="summary-card">
              <span>Maximum Score</span>
              <strong>{projectSummary.summary.maximum_score}</strong>
            </div>

            <div className="summary-card">
              <span>Performance %</span>
              <strong>{projectSummary.summary.performance_percentage}%</strong>
            </div>

            <div className="summary-card">
              <span>Calculated Rating</span>
              <strong>{projectSummary.summary.calculated_rating} / 5</strong>
            </div>
          </div>

          <div className="performance-label-box">
            <strong>Performance Label:</strong>{" "}
            {projectSummary.summary.performance_label}
          </div>

          {/* Project outcome form available only to Admin and Manager users */}
          {canManage && (
            <div className="modern-form-card inner-form-card">
              <div className="section-title-row">
                <div className="section-title-icon">
                  <FolderKanban size={28} />
                </div>

                <div>
                  <h2>
                    {selectedProject ? "Update Project Outcome" : "Add Project Outcome"}
                  </h2>
                  <p>Add or update project delivery outcomes for this employee.</p>
                </div>
              </div>

              <form className="modern-form-grid" onSubmit={handleProjectSubmit}>
                <div className="input-group">
                  <label>Employee</label>
                  <input
                    type="text"
                    name="employee"
                    value={projectFormData.employee}
                    onChange={handleProjectChange}
                    readOnly
                  />
                </div>

                <div className="input-group">
                  <label>Project Name</label>
                  <input
                    type="text"
                    name="project"
                    placeholder="Enter project name"
                    value={projectFormData.project}
                    onChange={handleProjectChange}
                  />
                </div>

                <div className="input-group">
                  <label>Outcome</label>
                  <select
                    name="outcome"
                    value={projectFormData.outcome}
                    onChange={handleProjectChange}
                  >
                    <option value="">Select Outcome</option>
                    <option value="Delivered Early">Delivered Early</option>
                    <option value="Met Target">Met Target</option>
                    <option value="Minor Delay">Minor Delay</option>
                    <option value="Missed Deadline">Missed Deadline</option>
                    <option value="Failed Delivery">Failed Delivery</option>
                  </select>
                </div>

                <div className="input-group">
                  <label>Comments</label>
                  <input
                    type="text"
                    name="comments"
                    placeholder="Enter comments"
                    value={projectFormData.comments}
                    onChange={handleProjectChange}
                  />
                </div>

                <button type="submit" className="primary-action-btn">
                  + {selectedProject ? "Update Project" : "Add Project"}
                </button>
              </form>
            </div>
          )}

          {/* Project outcome table linked to the selected employee */}
          <table className="modern-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Outcome</th>
                <th>Score</th>
                <th>Comments</th>
                {canManage && <th>Action</th>}
              </tr>
            </thead>

            <tbody>
              {projectSummary.projects.map((project) => (
                <tr key={project.id}>
                  <td>
                    <strong>{project.project}</strong>
                  </td>
                  <td>{project.outcome}</td>
                  <td>
                    <span className="rating-badge">
                      <Star size={17} fill="currentColor" />
                      {project.score} / 5
                    </span>
                  </td>
                  <td>{project.comments}</td>

                  {canManage && (
                    <td>
                      <button
                        className="modern-edit-btn"
                        onClick={() => handleProjectEdit(project)}
                      >
                        <Pencil size={16} />
                        Edit
                      </button>

                      <button
                        className="modern-delete-btn"
                        onClick={() => deleteProject(project.id)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Export component for use throughout the application.
export default PerformanceReviews;