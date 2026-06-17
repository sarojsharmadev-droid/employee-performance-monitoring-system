import { useEffect, useState } from "react";
import axios from "axios";

// Component for managing employee project outcomes and delivery performance.
function ProjectOutcomes() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);

  const [formData, setFormData] = useState({
    employee: "",
    project: "",
    outcome: "",
    comments: "",
  });

  // Load project outcome records when the component first renders.
  useEffect(() => {
    loadProjects();
  }, []);

  // Retrieve all project outcomes from the backend API.
  const loadProjects = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/project-outcomes");
      setProjects(response.data);
    } catch (error) {
      console.error("Error loading project outcomes:", error);
    }
  };

  // Update form state whenever a user changes an input field.
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Populate the form with existing project data for editing.
  const handleEdit = (project) => {
    setSelectedProject(project);
    setFormData({
      employee: project.employee,
      project: project.project,
      outcome: project.outcome,
      comments: project.comments,
    });
  };

  // Create a new project outcome or update an existing one.
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (selectedProject) {
        await axios.put(
          `http://127.0.0.1:8000/project-outcomes/${selectedProject.id}`,
          formData
        );
      } else {
        await axios.post("http://127.0.0.1:8000/project-outcomes", formData);
      }

      setFormData({
        employee: "",
        project: "",
        outcome: "",
        comments: "",
      });

      setSelectedProject(null);
      loadProjects();
    } catch (error) {
      console.error("Error saving project outcome:", error);
    }
  };

  // Remove a project outcome record and refresh the table.
  const deleteProject = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/project-outcomes/${id}`);
      loadProjects();
    } catch (error) {
      console.error("Error deleting project outcome:", error);
    }
  };

  return (
    <div className="project-section">
      <div className="form-section">
        <h2>{selectedProject ? "Update Project Outcome" : "Project Outcomes"}</h2>

        {/* Form used to add or update project outcome records */}
        <form className="employee-form" onSubmit={handleSubmit}>
          <input
            type="text"
            name="employee"
            placeholder="Employee Name"
            value={formData.employee}
            onChange={handleChange}
          />

          <input
            type="text"
            name="project"
            placeholder="Project Name"
            value={formData.project}
            onChange={handleChange}
          />

          <select name="outcome" value={formData.outcome} onChange={handleChange}>
            <option value="">Select Outcome</option>
            <option value="Delivered Early">Delivered Early</option>
            <option value="Met Target">Met Target</option>
            <option value="Minor Delay">Minor Delay</option>
            <option value="Missed Deadline">Missed Deadline</option>
            <option value="Failed Delivery">Failed Delivery</option>
          </select>

          <input
            type="text"
            name="comments"
            placeholder="Comments"
            value={formData.comments}
            onChange={handleChange}
          />

          <button type="submit">
            {selectedProject ? "Update Project" : "Add Project"}
          </button>
        </form>
      </div>

      <div className="employee-section">
        <h2>Project Outcome List</h2>

        {/* Table displaying all recorded project outcomes */}
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Project</th>
              <th>Outcome</th>
              <th>Score</th>
              <th>Comments</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <td>{project.employee}</td>
                <td>{project.project}</td>
                <td>{project.outcome}</td>
                <td>{project.score}</td>
                <td>{project.comments}</td>
                <td>
                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(project)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteProject(project.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Export component for use throughout the application.
export default ProjectOutcomes;