import { describe, test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import ReviewForm from "../components/ReviewForm";

describe("ReviewForm Component", () => {
  /*
    Mock functions used to verify that
    employee records are added or updated
    correctly when the form is submitted.
  */
  const mockAddEmployee = vi.fn();
  const mockUpdateEmployee = vi.fn();

  test("renders add employee form for admin users", () => {
    /*
      Verifies that Admin users can view
      the employee creation form.
    */

    render(
      <ReviewForm
        addEmployee={mockAddEmployee}
        updateEmployee={mockUpdateEmployee}
        selectedEmployee={null}
        role="Admin"
      />
    );

    expect(
      screen.getByRole("heading", { name: /add employee/i })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/employee name/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /add employee/i })
    ).toBeInTheDocument();
  });

  test("does not render form for non-admin users", () => {
    /*
      Verifies that Employees cannot access
      the employee management form.
    */

    render(
      <ReviewForm
        addEmployee={mockAddEmployee}
        updateEmployee={mockUpdateEmployee}
        selectedEmployee={null}
        role="Employee"
      />
    );

    expect(
      screen.queryByRole("heading", { name: /add employee/i })
    ).not.toBeInTheDocument();
  });

  test("adds a new employee when form is submitted", () => {
    /*
      Verifies that a new employee record
      is passed to addEmployee after a
      successful form submission.
    */

    render(
      <ReviewForm
        addEmployee={mockAddEmployee}
        updateEmployee={mockUpdateEmployee}
        selectedEmployee={null}
        role="Admin"
      />
    );

    fireEvent.change(
      screen.getByPlaceholderText(/employee name/i),
      { target: { value: "Aisha Khan" } }
    );

    fireEvent.change(
      screen.getByPlaceholderText(/department/i),
      { target: { value: "Technology" } }
    );

    fireEvent.change(
      screen.getByPlaceholderText(/performance rating/i),
      { target: { value: "4" } }
    );

    fireEvent.change(
      screen.getByPlaceholderText(/status/i),
      { target: { value: "High Potential" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: /add employee/i })
    );

    expect(mockAddEmployee).toHaveBeenCalledWith({
      name: "Aisha Khan",
      department: "Technology",
      rating: 4,
      status: "High Potential",
    });
  });

  test("loads employee data when editing an employee", () => {
    /*
      Verifies that the form is pre-filled
      when an existing employee is selected
      for editing.
    */

    const employee = {
      id: 1,
      name: "Daniel Carter",
      department: "Finance",
      rating: 3,
      status: "Developing",
    };

    render(
      <ReviewForm
        addEmployee={mockAddEmployee}
        updateEmployee={mockUpdateEmployee}
        selectedEmployee={employee}
        role="Admin"
      />
    );

    expect(
      screen.getByDisplayValue("Daniel Carter")
    ).toBeInTheDocument();

    expect(
      screen.getByDisplayValue("Finance")
    ).toBeInTheDocument();

    expect(
      screen.getByDisplayValue("3")
    ).toBeInTheDocument();

    expect(
      screen.getByDisplayValue("Developing")
    ).toBeInTheDocument();
  });

  test("updates an employee when edit form is submitted", () => {
    /*
      Verifies that updateEmployee is called
      with the correct employee id and updated
      form values.
    */

    const employee = {
      id: 1,
      name: "Daniel Carter",
      department: "Finance",
      rating: 3,
      status: "Developing",
    };

    render(
      <ReviewForm
        addEmployee={mockAddEmployee}
        updateEmployee={mockUpdateEmployee}
        selectedEmployee={employee}
        role="Admin"
      />
    );

    fireEvent.change(
      screen.getByPlaceholderText(/status/i),
      { target: { value: "High Potential" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: /update employee/i })
    );

    expect(mockUpdateEmployee).toHaveBeenCalledWith(
      1,
      {
        name: "Daniel Carter",
        department: "Finance",
        rating: 3,
        status: "High Potential",
      }
    );
  });
});