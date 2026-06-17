import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import axios from "axios";

import ProjectOutcomes from "../components/ProjectOutcomes";


// ============================================================
// Mock External Dependencies
// ============================================================

// Mock axios so the tests do not call the real FastAPI backend.
vi.mock("axios");


// ============================================================
// Mock Project Outcome Data
// ============================================================

// This mock data represents records normally returned from
// GET /project-outcomes.
const mockProjectOutcomes = [
  {
    id: 1,
    employee: "Aisha Khan",
    project: "Cloud Migration",
    outcome: "Met Target",
    score: 4,
    comments: "Delivered successfully.",
  },
  {
    id: 2,
    employee: "Daniel Carter",
    project: "CRM Upgrade",
    outcome: "Minor Delay",
    score: 3,
    comments: "Completed with a small delay.",
  },
];


// ============================================================
// Test Setup
// ============================================================

beforeEach(() => {
  // Clears previous mock calls before each test.
  vi.clearAllMocks();

  // Default GET request returns mocked project outcome records.
  axios.get.mockResolvedValue({
    data: mockProjectOutcomes,
  });
});


// ============================================================
// ProjectOutcomes Component Tests
// ============================================================

describe("ProjectOutcomes Component", () => {
  test("renders project outcome records", async () => {
    /*
      Verifies that project outcome records returned from the backend
      are displayed in the project outcome table.
    */

    render(<ProjectOutcomes />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    expect(screen.getByText("Daniel Carter")).toBeInTheDocument();
    expect(screen.getByText("Cloud Migration")).toBeInTheDocument();
    expect(screen.getByText("CRM Upgrade")).toBeInTheDocument();
    expect(screen.getAllByText("Met Target").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Minor Delay").length).toBeGreaterThanOrEqual(1);
  });

  test("renders project outcome form", () => {
    /*
      Verifies that the form used to add project outcomes
      is visible to the user.
    */

    render(<ProjectOutcomes />);

    expect(
      screen.getByRole("heading", { name: /project outcomes/i })
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/employee name/i)
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/project name/i)
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/comments/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /add project/i })
    ).toBeInTheDocument();
  });

  test("prefills form when edit button is clicked", async () => {
    /*
      Verifies that clicking Edit loads the selected project outcome
      into the form fields for updating.
    */

    render(<ProjectOutcomes />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByText("Edit")[0]);

    expect(screen.getByDisplayValue("Aisha Khan")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Cloud Migration")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Met Target")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Delivered successfully.")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /update project outcome/i })
    ).toBeInTheDocument();
  });

  test("submits a new project outcome", async () => {
    /*
      Verifies that completing and submitting the form sends
      a POST request to create a new project outcome.
    */

    axios.post.mockResolvedValue({
      data: {
        message: "Project outcome added successfully",
      },
    });

    render(<ProjectOutcomes />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText(/employee name/i), {
      target: { value: "Maya Patel" },
    });

    fireEvent.change(screen.getByPlaceholderText(/project name/i), {
      target: { value: "Data Reporting Dashboard" },
    });

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "Delivered Early" },
    });

    fireEvent.change(screen.getByPlaceholderText(/comments/i), {
      target: { value: "Completed ahead of schedule." },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /add project/i })
    );

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/project-outcomes",
        {
          employee: "Maya Patel",
          project: "Data Reporting Dashboard",
          outcome: "Delivered Early",
          comments: "Completed ahead of schedule.",
        }
      );
    });
  });

  test("deletes a project outcome", async () => {
    /*
      Verifies that clicking Delete sends a DELETE request
      for the selected project outcome.
    */

    axios.delete.mockResolvedValue({
      data: {
        message: "Project outcome deleted successfully",
      },
    });

    render(<ProjectOutcomes />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByText("Delete")[0]);

    await waitFor(() => {
      expect(axios.delete).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/project-outcomes/1"
      );
    });
  });
});