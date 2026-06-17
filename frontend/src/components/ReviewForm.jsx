import { useEffect, useState } from "react";

function ReviewForm({ addEmployee, updateEmployee, selectedEmployee }) {
  const [formData, setFormData] = useState({
    name: "",
    department: "",
    rating: "",
    status: "",
  });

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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name || !formData.department || !formData.rating || !formData.status) {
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

export default ReviewForm;