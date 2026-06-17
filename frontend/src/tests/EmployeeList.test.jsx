import { describe, test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import EmployeeList from "../components/EmployeeList";


// ============================================================
// Mock Employee Data
// ============================================================

// This mock data represents the employee records normally returned
// from the backend /employees endpoint.
const mockEmployees = [
  {
    id: 1,
    name: "Aisha Khan",
    department: "Technology",
    status: "High Potential",
    rating: 4,
    calculated_score: 83,
    performance_label: "Strong Performer",
  },
  {
    id: 2,
    name: "Daniel Carter",
    department: "Finance",
    status: "Developing",
    rating: 3,
    calculated_score: 62.5,
    performance_label: "Meets Expectations",
  },
  {
    id: 3,
    name: "Noah Green",
    department: "Technology",
    status: "New Starter",
    rating: 0,
    calculated_score: 0,
    performance_label: "Not Yet Assessed",
  },
];


// ============================================================
// Mock Functions
// ============================================================

// These functions replace the real edit/delete handlers passed from App.jsx.
// They allow us to confirm that button clicks trigger the correct callbacks.
const mockEditEmployee = vi.fn();
const mockDeleteEmployee = vi.fn();


// ============================================================
// EmployeeList Component Tests
// ============================================================

describe("EmployeeList Component", () => {
  test("renders employee records in the table", () => {
    /*
      Verifies that employee names, departments, calculated scores,
      and performance labels are displayed correctly.
    */

    render(
      <EmployeeList
        employees={mockEmployees}
        editEmployee={mockEditEmployee}
        deleteEmployee={mockDeleteEmployee}
        role="Admin"
      />
    );

    expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    expect(screen.getByText("Daniel Carter")).toBeInTheDocument();
    expect(screen.getByText("Noah Green")).toBeInTheDocument();

    expect(screen.getAllByText("Technology")).toHaveLength(2);
    expect(screen.getByText("Finance")).toBeInTheDocument();

    expect(screen.getByText("Score: 83%")).toBeInTheDocument();
    expect(screen.getByText("Strong Performer")).toBeInTheDocument();
    expect(screen.getByText("Not Yet Assessed")).toBeInTheDocument();
  });

  test("shows N/A rating for employees with no assessment data", () => {
    /*
      Verifies that employees with a rating of 0 are displayed as N/A,
      which matches the frontend handling for new or unassessed employees.
    */

    render(
      <EmployeeList
        employees={mockEmployees}
        editEmployee={mockEditEmployee}
        deleteEmployee={mockDeleteEmployee}
        role="Admin"
      />
    );

    expect(screen.getByText("N/A")).toBeInTheDocument();
    expect(screen.getByText("Score: 0%")).toBeInTheDocument();
  });

  test("filters employees using the search input", () => {
    /*
      Verifies that the search box filters employee rows based on
      the employee name entered by the user.
    */

    render(
      <EmployeeList
        employees={mockEmployees}
        editEmployee={mockEditEmployee}
        deleteEmployee={mockDeleteEmployee}
        role="Admin"
      />
    );

    const searchInput = screen.getByPlaceholderText(/search employees/i);

    fireEvent.change(searchInput, {
      target: { value: "Aisha" },
    });

    expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    expect(screen.queryByText("Daniel Carter")).not.toBeInTheDocument();
    expect(screen.queryByText("Noah Green")).not.toBeInTheDocument();
  });

  test("shows edit and delete actions for admin users", () => {
    /*
      Verifies that Admin users can see employee management actions.
      This supports the role-based access control requirement.
    */

    render(
      <EmployeeList
        employees={mockEmployees}
        editEmployee={mockEditEmployee}
        deleteEmployee={mockDeleteEmployee}
        role="Admin"
      />
    );

    expect(screen.getAllByText("Edit")).toHaveLength(3);
    expect(screen.getAllByText("Delete")).toHaveLength(3);
  });

  test("hides edit and delete actions for non-admin users", () => {
    /*
      Verifies that non-admin users cannot see employee edit/delete buttons.
      Managers and Employees should not directly manage employee records.
    */

    render(
      <EmployeeList
        employees={mockEmployees}
        editEmployee={mockEditEmployee}
        deleteEmployee={mockDeleteEmployee}
        role="Manager"
      />
    );

    expect(screen.queryByText("Edit")).not.toBeInTheDocument();
    expect(screen.queryByText("Delete")).not.toBeInTheDocument();
  });

  test("calls editEmployee when admin clicks edit button", () => {
    /*
      Verifies that clicking the Edit button passes the correct employee
      object back to the parent component.
    */

    render(
      <EmployeeList
        employees={mockEmployees}
        editEmployee={mockEditEmployee}
        deleteEmployee={mockDeleteEmployee}
        role="Admin"
      />
    );

    fireEvent.click(screen.getAllByText("Edit")[0]);

    expect(mockEditEmployee).toHaveBeenCalledWith(mockEmployees[0]);
  });

  test("calls deleteEmployee when admin clicks delete button", () => {
    /*
      Verifies that clicking the Delete button sends the correct employee ID
      back to the parent component.
    */

    render(
      <EmployeeList
        employees={mockEmployees}
        editEmployee={mockEditEmployee}
        deleteEmployee={mockDeleteEmployee}
        role="Admin"
      />
    );

    fireEvent.click(screen.getAllByText("Delete")[0]);

    expect(mockDeleteEmployee).toHaveBeenCalledWith(1);
  });
});