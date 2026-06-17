import { useState } from "react";
import {
  Users,
  Search,
  Laptop,
  Building2,
  DollarSign,
  Star,
  Pencil,
  Trash2,
} from "lucide-react";

function EmployeeList({ employees, editEmployee, deleteEmployee }) {
  const [search, setSearch] = useState("");

  const filteredEmployees = employees.filter((employee) =>
    employee.name.toLowerCase().includes(search.toLowerCase())
  );

  const getInitials = (name) =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const getEmail = (name) =>
    `${name.toLowerCase().replaceAll(" ", ".")}@example.com`;

  const getDepartmentIcon = (department) => {
    if (department.toLowerCase().includes("technology")) {
      return <Laptop size={20} />;
    }

    if (department.toLowerCase().includes("finance")) {
      return <DollarSign size={20} />;
    }

    return <Building2 size={20} />;
  };

  const getStatusClass = (status) => {
    const lowerStatus = status.toLowerCase();

    if (
      lowerStatus.includes("promotion") ||
      lowerStatus.includes("high potential")
    ) {
      return "status-pill status-green";
    }

    if (lowerStatus.includes("developing")) {
      return "status-pill status-blue";
    }

    return "status-pill status-gray";
  };

  return (
    <div className="employee-section modern-section">
      <div className="section-title-row">
        <div className="section-title-icon">
          <Users size={28} />
        </div>

        <div>
          <h2>Employees</h2>
          <p>View and manage all employees in your organization.</p>
        </div>

        <div className="modern-search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <table className="modern-table">
        <thead>
          <tr>
            <th>Employee Name</th>
            <th>Department</th>
            <th>Performance Rating</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredEmployees.map((employee) => (
            <tr key={employee.id}>
              <td>
                <div className="employee-cell">
                  <div className="employee-avatar">
                    {getInitials(employee.name)}
                  </div>

                  <div>
                    <strong>{employee.name}</strong>
                    <p>{getEmail(employee.name)}</p>
                  </div>
                </div>
              </td>

              <td>
                <div className="department-cell">
                  <div className="department-icon">
                    {getDepartmentIcon(employee.department)}
                  </div>
                  <span>{employee.department}</span>
                </div>
              </td>

              <td>
                <span className="rating-badge">
                  <Star size={17} fill="currentColor" />
                  {employee.rating} / 5
                </span>
              </td>

              <td>
                <span className={getStatusClass(employee.status)}>
                  ● {employee.status}
                </span>
              </td>

              <td>
                <button
                  className="modern-edit-btn"
                  onClick={() => editEmployee(employee)}
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  className="modern-delete-btn"
                  onClick={() => deleteEmployee(employee.id)}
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
        Showing 1 to {filteredEmployees.length} of {employees.length} employees
      </div>
    </div>
  );
}

export default EmployeeList;