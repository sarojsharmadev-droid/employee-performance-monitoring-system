import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import axios from "axios";

import Competencies from "../components/Competencies";


// ============================================================
// Mock External Dependencies
// ============================================================

// Mock axios so tests do not call the real FastAPI backend.
vi.mock("axios");


// ============================================================
// Mock Competency Data
// ============================================================

// This mock data represents records normally returned from
// GET /competencies.
const mockCompetencies = [
  {
    id: 1,
    employee: "Aisha Khan",
    skill: "React.js",
    level: "Advanced",
    gap: "No",
  },
  {
    id: 2,
    employee: "Daniel Carter",
    skill: "Leadership",
    level: "Intermediate",
    gap: "Yes",
  },
  {
    id: 3,
    employee: "Priya Sharma",
    skill: "React.js",
    level: "Expert",
    gap: "No",
  },
];


// ============================================================
// Test Setup
// ============================================================

beforeEach(() => {
  // Clears previous mock call history before each test.
  vi.clearAllMocks();

  // Default GET request returns mocked competency records.
  axios.get.mockResolvedValue({
    data: mockCompetencies,
  });
});


// ============================================================
// Competencies Component Tests
// ============================================================

describe("Competencies Component", () => {
  test("renders competency records", async () => {
    /*
      Verifies that competency records returned from the backend
      are displayed in the competency list table.

      React.js appears more than once because it is shown in:
      - competency table rows
      - most common skill card
      - skill distribution section
    */

    render(<Competencies />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    expect(screen.getByText("Daniel Carter")).toBeInTheDocument();
    expect(screen.getByText("Priya Sharma")).toBeInTheDocument();

    expect(
      screen.getAllByText("React.js").length
    ).toBeGreaterThanOrEqual(2);

    expect(
        screen.getAllByText("Leadership").length
        ).toBeGreaterThanOrEqual(1);
  });

  test("displays competency summary cards", async () => {
    /*
      Verifies that the component displays key competency metrics,
      including total competencies, skill gaps, advanced skills,
      and most common skill.
    */

    render(<Competencies />);

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /total competencies/i })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole("heading", { name: /skill gaps/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /advanced skills/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /most common skill/i })
    ).toBeInTheDocument();

    expect(
      screen.getAllByText("React.js").length
    ).toBeGreaterThanOrEqual(2);
  });

  test("filters competencies using employee search", async () => {
    /*
      Verifies that the search input filters competency records
      by employee name.
    */

    render(<Competencies />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search employee/i);

    fireEvent.change(searchInput, {
      target: { value: "Daniel" },
    });

    expect(screen.getByText("Daniel Carter")).toBeInTheDocument();
    expect(screen.queryByText("Aisha Khan")).not.toBeInTheDocument();
    expect(screen.queryByText("Priya Sharma")).not.toBeInTheDocument();
  });

  test("prefills form when edit button is clicked", async () => {
    /*
      Verifies that clicking Edit loads the selected competency
      record into the form for updating.
    */

    render(<Competencies />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByText("Edit")[0]);

    expect(screen.getByDisplayValue("Aisha Khan")).toBeInTheDocument();
    expect(screen.getByDisplayValue("React.js")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Advanced")).toBeInTheDocument();
    expect(screen.getByDisplayValue("No")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /update competency/i })
    ).toBeInTheDocument();
  });

  test("submits a new competency record", async () => {
    /*
      Verifies that submitting the competency form sends
      a POST request to create a new competency record.
    */

    const mockRefreshEmployeeRatings = vi.fn();

    axios.post.mockResolvedValue({
      data: {
        message: "Competency added successfully",
      },
    });

    render(
      <Competencies
        refreshEmployeeRatings={mockRefreshEmployeeRatings}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText(/enter employee name/i), {
      target: { value: "Maya Patel" },
    });

    fireEvent.change(screen.getByPlaceholderText(/enter skill/i), {
      target: { value: "Python" },
    });

    const selects = screen.getAllByRole("combobox");

    // First select belongs to competency level.
    fireEvent.change(selects[0], {
      target: { value: "Advanced" },
    });

    // Second select belongs to skill gap.
    fireEvent.change(selects[1], {
      target: { value: "No" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /\+ add competency/i })
    );

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledTimes(1);
    });

    expect(mockRefreshEmployeeRatings).toHaveBeenCalledTimes(1);
  });

  test("deletes a competency record", async () => {
    /*
      Verifies that clicking Delete sends a DELETE request
      for the selected competency record.
    */

    const mockRefreshEmployeeRatings = vi.fn();

    axios.delete.mockResolvedValue({
      data: {
        message: "Competency deleted successfully",
      },
    });

    render(
      <Competencies
        refreshEmployeeRatings={mockRefreshEmployeeRatings}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByText("Delete")[0]);

    await waitFor(() => {
      expect(axios.delete).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/competencies/1"
      );
    });

    expect(mockRefreshEmployeeRatings).toHaveBeenCalledTimes(1);
  });
});