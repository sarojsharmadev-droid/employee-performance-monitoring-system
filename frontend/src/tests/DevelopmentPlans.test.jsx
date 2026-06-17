import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import axios from "axios";

import DevelopmentPlans from "../components/DevelopmentPlans";


// ============================================================
// Mock External Dependencies
// ============================================================

// Mock axios so the component does not call the real FastAPI backend.
vi.mock("axios");


// ============================================================
// Mock Development Plan Data
// ============================================================

// This mock data represents records normally returned from
// GET /development-plans.
const mockDevelopmentPlans = [
  {
    id: 1,
    employee: "Aisha Khan",
    goal: "Prepare for technical lead role",
    skill: "Leadership",
    status: "In Progress",
    progress: 70,
    target_date: "2026-09-30",
  },
  {
    id: 2,
    employee: "Daniel Carter",
    goal: "Improve stakeholder communication",
    skill: "Communication",
    status: "Completed",
    progress: 100,
    target_date: "2026-08-15",
  },
];


// ============================================================
// Test Setup
// ============================================================

beforeEach(() => {
  // Clears mock history before each test.
  vi.clearAllMocks();

  // Default GET request returns the mock development plan data.
  axios.get.mockResolvedValue({
    data: mockDevelopmentPlans,
  });
});


// ============================================================
// DevelopmentPlans Component Tests
// ============================================================

describe("DevelopmentPlans Component", () => {
  test("renders development plan records", async () => {
    /*
      Verifies that development plans returned from the backend
      are displayed in the development plan list.
    */

    render(<DevelopmentPlans />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    expect(screen.getByText("Daniel Carter")).toBeInTheDocument();
    expect(screen.getByText("Prepare for technical lead role")).toBeInTheDocument();
    expect(screen.getByText("Improve stakeholder communication")).toBeInTheDocument();
  });

  test("displays development plan summary cards", async () => {
    /*
      Verifies that the component calculates and displays
      key summary metrics such as total plans, completed plans,
      in-progress plans, and average progress.
    */

    render(<DevelopmentPlans />);

    await waitFor(() => {
      expect(screen.getByText(/total plans/i)).toBeInTheDocument();
    });

    expect(
    screen.getByRole("heading", { name: /in progress/i })
    ).toBeInTheDocument();

    expect(
    screen.getByRole("heading", { name: /completed/i })
    ).toBeInTheDocument();

    expect(
    screen.getByRole("heading", { name: /average progress/i })
    ).toBeInTheDocument();
    // Average progress = (70 + 100) / 2 = 85%.
    expect(screen.getByText("85%")).toBeInTheDocument();
  });

  test("filters development plans using employee search", async () => {
    /*
      Verifies that the search input filters development plans
      by employee name.
    */

    render(<DevelopmentPlans />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search employee/i);

    fireEvent.change(searchInput, {
      target: { value: "Aisha" },
    });

    expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    expect(screen.queryByText("Daniel Carter")).not.toBeInTheDocument();
  });

  test("prefills form when edit button is clicked", async () => {
    /*
      Verifies that clicking Edit loads the selected development
      plan data into the form fields.
    */

    render(<DevelopmentPlans />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByText("Edit")[0]);

    expect(screen.getByDisplayValue("Aisha Khan")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Prepare for technical lead role")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Leadership")).toBeInTheDocument();
    expect(screen.getByDisplayValue("70")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /update development plan/i })
    ).toBeInTheDocument();
  });

  test("submits a new development plan", async () => {
    /*
      Verifies that submitting the form sends a POST request
      to create a new development plan.
    */

    const mockRefreshEmployeeRatings = vi.fn();

    axios.post.mockResolvedValue({
      data: {
        message: "Development plan added successfully",
      },
    });

    render(
      <DevelopmentPlans
        refreshEmployeeRatings={mockRefreshEmployeeRatings}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText(/enter employee name/i), {
      target: { value: "Maya Patel" },
    });

    fireEvent.change(screen.getByPlaceholderText(/enter career goal/i), {
      target: { value: "Improve customer escalation ownership" },
    });

    fireEvent.change(screen.getByPlaceholderText(/enter skill focus/i), {
      target: { value: "Customer Communication" },
    });

    fireEvent.change(screen.getByRole("spinbutton"), {
      target: { value: "50" },
    });

    const dateInput = document.querySelector(
    'input[name="target_date"]'
    );

    fireEvent.change(dateInput, {
    target: { value: "2026-10-01" },
    });

    const selects = screen.getAllByRole("combobox");

    fireEvent.change(selects[0], {
    target: { value: "In Progress" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /\+ add plan/i })
    );

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledTimes(1);
    });
  });

  test("deletes a development plan", async () => {
    /*
      Verifies that clicking Delete sends a DELETE request
      for the selected development plan.
    */

    axios.delete.mockResolvedValue({
      data: {
        message: "Development plan deleted successfully",
      },
    });

    render(<DevelopmentPlans />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByText("Delete")[0]);

    await waitFor(() => {
      expect(axios.delete).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/development-plans/1"
      );
    });
  });
});