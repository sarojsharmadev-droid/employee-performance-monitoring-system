import { useEffect, useState } from "react";

// Component used by administrators to add and update employee records.
function ReviewForm({ addEmployee, updateEmployee, selectedEmployee, role }) {
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    rating: "",
    status: "",
  });

  // Restrict access so only Admin users can view and use this form.
  if (role !== "Admin") {
    return null;
  }

  // Populate form fields when an employee is selected for editing.
  useEffect(() => {
    if (selectedEmployee) {
      setFormData({
        name: selectedEmployee.name,
        department: selectedEmployee.department,
        rating: selectedEmployee.rating,
        status: selectedEmployee.status,
      });
    }
  }, [selectedEmployee]);

  // Update form state whenever an input field changes.
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Validate form data and either create or update an employee record.
  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.department ||
      !formData.rating ||
      !formData.status
    ) {
      alert("Please fill all fields");
      return;
    }

    if (selectedEmployee) {
      updateEmployee(selectedEmployee.id, {
        ...formData,
        rating: Number(formData.rating),
      });
    } else {
      addEmployee({
        ...formData,
        rating: Number(formData.rating),
      });
    }

    // Reset form after successful submission.
    setFormData({
      name: "",
      department: "",
      rating: "",
      status: "",
    });
  };

  return (
    <div className="form-section">
      <h2>{selectedEmployee ? "Update Employee" : "Add Employee"}</h2>

      {/* Form used to capture employee information */}
      <form className="employee-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="name"
          placeholder="Employee Name"
          value={formData.name}
          onChange={handleChange}
        />

        <input
          type="text"
          name="department"
          placeholder="Department"
          value={formData.department}
          onChange={handleChange}
        />

        <input
          type="number"
          name="rating"
          placeholder="Performance Rating (1-5)"
          min="1"
          max="5"
          value={formData.rating}
          onChange={handleChange}
        />

        <input
          type="text"
          name="status"
          placeholder="Status"
          value={formData.status}
          onChange={handleChange}
        />

        <button type="submit">
          {selectedEmployee ? "Update Employee" : "Add Employee"}
        </button>
      </form>
    </div>
  );
}

// Export component for use in the employee management module.
export default ReviewForm;