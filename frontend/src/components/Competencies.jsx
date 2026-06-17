// ============================================================
// Competencies Management Component
// Allows administrators and managers to create, update,
// delete and analyse employee competency records.
// ============================================================

import { useEffect, useState } from "react";
import axios from "axios";
import {
  Brain,
  Search,
  AlertTriangle,
  Trophy,
  Layers,
  Star,
  Pencil,
  Trash2,
  User,
  BookOpen,
  BarChart3,
} from "lucide-react";

// Component state used for competency records,
// filtering, editing and form management.
function Competencies({ refreshEmployeeRatings }) {
  const [competencies, setCompetencies] = useState([]);
  const [selectedCompetency, setSelectedCompetency] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [gapFilter, setGapFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");

  const [formData, setFormData] = useState({
    employee: "",
    skill: "",
    level: "",
    gap: "",
  });
// Load competency records when the component is first rendered.
  useEffect(() => {
    loadCompetencies();
  }, []);
// Retrieves competency data from the FastAPI backend.
  const loadCompetencies = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/competencies");
      setCompetencies(response.data);
    } catch (error) {
      console.error("Error loading competencies:", error);
    }
  };

  const filteredCompetencies = competencies.filter((item) => {
    const matchesSearch = item.employee
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesGap = gapFilter === "" || item.gap === gapFilter;
    const matchesLevel = levelFilter === "" || item.level === levelFilter;

    return matchesSearch && matchesGap && matchesLevel;
  });
// Calculates competency metrics displayed in dashboard cards.
  const skillDistribution = competencies.reduce((acc, item) => {
    acc[item.skill] = (acc[item.skill] || 0) + 1;
    return acc;
  }, {});

  const employeesWithSkillGaps = competencies.filter(
    (item) => item.gap.toLowerCase() === "yes"
  ).length;

  const advancedSkills = competencies.filter(
    (item) =>
      item.level.toLowerCase() === "advanced" ||
      item.level.toLowerCase() === "expert"
  ).length;

  const mostCommonSkill =
    Object.entries(skillDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    "N/A";

  const getInitials = (name) =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const getEmail = (name) =>
    `${name.toLowerCase().replaceAll(" ", ".")}@example.com`;

  const getLevelClass = (level) => {
    const lower = level.toLowerCase();

    if (lower === "expert") return "status-pill status-green";
    if (lower === "advanced") return "status-pill status-blue";
    if (lower === "intermediate") return "status-pill status-yellow";
    return "status-pill status-gray";
  };

  const getGapClass = (gap) => {
    return gap.toLowerCase() === "yes"
      ? "status-pill status-red"
      : "status-pill status-green";
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = (competency) => {
    setSelectedCompetency(competency);

    setFormData({
      employee: competency.employee,
      skill: competency.skill,
      level: competency.level,
      gap: competency.gap,
    });
  };
// Creates a new competency record or updates an existing
// record depending on whether edit mode is active.
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (selectedCompetency) {
        await axios.put(
          `http://127.0.0.1:8000/competencies/${selectedCompetency.id}`,
          formData
        );
      } else {
        await axios.post("http://127.0.0.1:8000/competencies", formData);
      }

      setFormData({
        employee: "",
        skill: "",
        level: "",
        gap: "",
      });

      setSelectedCompetency(null);

      await loadCompetencies();
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error saving competency:", error);
    }
  };
// Deletes a competency record and refreshes the displayed data.
  const deleteCompetency = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/competencies/${id}`);

      await loadCompetencies();
      refreshEmployeeRatings?.();
    } catch (error) {
      console.error("Error deleting competency:", error);
    }
  };

  return (
    <div className="competency-section">
      <div className="modern-form-card">
        <div className="section-title-row">
          <div className="section-title-icon">
            <Brain size={28} />
          </div>

          <div>
            <h2>{selectedCompetency ? "Update Competency" : "Competencies"}</h2>
            <p>Track employee skills, levels, and capability gaps.</p>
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
            <label>Skill</label>
            <div className="input-with-icon">
              <BookOpen size={18} />
              <input
                type="text"
                name="skill"
                placeholder="Enter skill"
                value={formData.skill}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Level</label>
            <select name="level" value={formData.level} onChange={handleChange}>
              <option value="">Select level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <div className="input-group">
            <label>Skill Gap</label>
            <select name="gap" value={formData.gap} onChange={handleChange}>
              <option value="">Select gap</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          <button type="submit" className="primary-action-btn">
            + {selectedCompetency ? "Update Competency" : "Add Competency"}
          </button>
        </form>
      </div>

      <div className="cards">
        <div className="card blue-card">
          <div className="metric-icon">
            <Layers size={28} />
          </div>
          <h3>Total Competencies</h3>
          <p>{competencies.length}</p>
          <span>Recorded skills</span>
        </div>

        <div className="card orange-card">
          <div className="metric-icon">
            <AlertTriangle size={28} />
          </div>
          <h3>Skill Gaps</h3>
          <p>{employeesWithSkillGaps}</p>
          <span>Need development</span>
        </div>

        <div className="card green-card">
          <div className="metric-icon">
            <Trophy size={28} />
          </div>
          <h3>Advanced Skills</h3>
          <p>{advancedSkills}</p>
          <span>Advanced or expert</span>
        </div>

        <div className="card purple-card">
          <div className="metric-icon">
            <Star size={28} />
          </div>
          <h3>Most Common Skill</h3>
          <p>{mostCommonSkill}</p>
          <span>Highest occurrence</span>
        </div>
      </div>

      <div className="employee-section modern-section">
        <div className="section-title-row">
          <div className="section-title-icon">
            <BarChart3 size={28} />
          </div>

          <div>
            <h2>Skill Distribution</h2>
            <p>Shows how skills are distributed across employees.</p>
          </div>
        </div>

        <div className="skill-distribution-grid">
          {Object.entries(skillDistribution).map(([skill, count]) => (
            <div className="skill-distribution-card" key={skill}>
              <div>
                <strong>{skill}</strong>
                <span>{count} employee{count > 1 ? "s" : ""}</span>
              </div>

              <div className="skill-count-circle">{count}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="employee-section modern-section">
        <div className="section-title-row">
          <div className="section-title-icon">
            <Brain size={28} />
          </div>

          <div>
            <h2>Competency List</h2>
            <p>View and manage employee competency records.</p>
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
            value={gapFilter}
            onChange={(e) => setGapFilter(e.target.value)}
          >
            <option value="">All Skill Gaps</option>
            <option value="Yes">Skill Gap</option>
            <option value="No">No Gap</option>
          </select>

          <select
            className="modern-filter-select"
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
          >
            <option value="">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
        </div>

        <table className="modern-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Skill</th>
              <th>Level</th>
              <th>Skill Gap</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredCompetencies.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="employee-cell">
                    <div className="employee-avatar">{getInitials(item.employee)}</div>
                    <div>
                      <strong>{item.employee}</strong>
                      <p>{getEmail(item.employee)}</p>
                    </div>
                  </div>
                </td>

                <td>
                  <span className="skill-badge">
                    <BookOpen size={16} />
                    {item.skill}
                  </span>
                </td>

                <td>
                  <span className={getLevelClass(item.level)}>
                    {item.level}
                  </span>
                </td>

                <td>
                  <span className={getGapClass(item.gap)}>
                    {item.gap === "Yes" ? "● Gap Identified" : "● No Gap"}
                  </span>
                </td>

                <td>
                  <button className="modern-edit-btn" onClick={() => handleEdit(item)}>
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    className="modern-delete-btn"
                    onClick={() => deleteCompetency(item.id)}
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
          Showing 1 to {filteredCompetencies.length} of {competencies.length} competencies
        </div>
      </div>
    </div>
  );
}

export default Competencies;