import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import axios from "axios";

import TrainingRecords from "../components/TrainingRecords";


// ============================================================
// Mock External Dependencies
// ============================================================

// Mock axios so tests do not call the real FastAPI backend.
vi.mock("axios");


// ============================================================
// Mock Training Record Data
// ============================================================

// This mock data represents records normally returned from
// GET /training-records.
const mockTrainingRecords = [
  {
    id: 1,
    employee: "Aisha Khan",
    course: "Cloud Architecture",
    completion_date: "2026-05-20",
    status: "Completed",
  },
  {
    id: 2,
    employee: "Daniel Carter",
    course: "Leadership Essentials",
    completion_date: "2026-06-12",
    status: "In Progress",
  },
];


// ============================================================
// Test Setup
// ============================================================

beforeEach(() => {
  // Clears previous mock calls before each test.
  vi.clearAllMocks();

  // Default GET request returns mocked training records.
  axios.get.mockResolvedValue({
    data: mockTrainingRecords,
  });
});


// ============================================================
// TrainingRecords Component Tests
// ============================================================

describe("TrainingRecords Component", () => {
  test("renders training records", async () => {
    /*
      Verifies that training records returned from the backend
      are displayed in the training record list.
    */

    render(<TrainingRecords />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    expect(screen.getByText("Daniel Carter")).toBeInTheDocument();
    expect(screen.getByText("Cloud Architecture")).toBeInTheDocument();
    expect(screen.getByText("Leadership Essentials")).toBeInTheDocument();
  });

  test("displays training summary cards", async () => {
    /*
      Verifies that the component displays key training metrics:
      total records, completed trainings, in-progress trainings,
      and completion rate.
    */

    render(<TrainingRecords />);

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /total training records/i })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole("heading", { name: /completed/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /in progress/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /completion rate/i })
    ).toBeInTheDocument();

    // One out of two training records is completed, so completion rate is 50%.
    expect(screen.getByText("50%")).toBeInTheDocument();
  });

  test("filters training records using employee search", async () => {
    /*
      Verifies that the search input filters training records
      by employee name.
    */

    render(<TrainingRecords />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/search employee/i);

    fireEvent.change(searchInput, {
      target: { value: "Daniel" },
    });

    expect(screen.getByText("Daniel Carter")).toBeInTheDocument();
    expect(screen.queryByText("Aisha Khan")).not.toBeInTheDocument();
  });

  test("prefills form when edit button is clicked", async () => {
    /*
      Verifies that clicking Edit loads the selected training record
      into the form for updating.
    */

    render(<TrainingRecords />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByText("Edit")[0]);

    expect(screen.getByDisplayValue("Aisha Khan")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Cloud Architecture")).toBeInTheDocument();
    expect(screen.getByDisplayValue("2026-05-20")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Completed")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /update training record/i })
    ).toBeInTheDocument();
  });

  test("submits a new training record", async () => {
    /*
      Verifies that submitting the training form sends
      a POST request to create a new training record.
    */

    const mockRefreshEmployeeRatings = vi.fn();

    axios.post.mockResolvedValue({
      data: {
        message: "Training record added successfully",
      },
    });

    render(
      <TrainingRecords
        refreshEmployeeRatings={mockRefreshEmployeeRatings}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText(/enter employee name/i), {
      target: { value: "Maya Patel" },
    });

    fireEvent.change(screen.getByPlaceholderText(/enter course name/i), {
      target: { value: "Advanced Project Management" },
    });

    const dateInput = document.querySelector(
      'input[name="completion_date"]'
    );

    fireEvent.change(dateInput, {
      target: { value: "2026-10-01" },
    });

    const selects = screen.getAllByRole("combobox");

    // First select belongs to the training status field.
    fireEvent.change(selects[0], {
      target: { value: "Completed" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /\+ add training/i })
    );

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/training-records",
        {
          employee: "Maya Patel",
          course: "Advanced Project Management",
          completion_date: "2026-10-01",
          status: "Completed",
        }
      );
    });

    expect(mockRefreshEmployeeRatings).toHaveBeenCalledTimes(1);
  });

  test("deletes a training record", async () => {
    /*
      Verifies that clicking Delete sends a DELETE request
      for the selected training record.
    */

    const mockRefreshEmployeeRatings = vi.fn();

    axios.delete.mockResolvedValue({
      data: {
        message: "Training record deleted successfully",
      },
    });

    render(
      <TrainingRecords
        refreshEmployeeRatings={mockRefreshEmployeeRatings}
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByText("Delete")[0]);

    await waitFor(() => {
      expect(axios.delete).toHaveBeenCalledWith(
        "http://127.0.0.1:8000/training-records/1"
      );
    });

    expect(mockRefreshEmployeeRatings).toHaveBeenCalledTimes(1);
  });
});