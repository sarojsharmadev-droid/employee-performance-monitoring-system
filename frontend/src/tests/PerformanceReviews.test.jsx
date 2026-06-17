import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import axios from "axios";

import PerformanceReviews from "../components/PerformanceReviews";


// ============================================================
// Mock External Dependencies
// ============================================================

// Mock axios to prevent real backend requests.
vi.mock("axios");


// ============================================================
// Mock Review Data
// ============================================================

const mockReviews = [
  {
    id: 1,
    employee: "Aisha Khan",
    review_date: "2026-05-10",
    rating: 4,
    risk_level: "🟢 On Track",
    feedback: "Strong performance throughout the quarter.",
  },
  {
    id: 2,
    employee: "Daniel Carter",
    review_date: "2026-05-15",
    rating: 2,
    risk_level: "🔴 At Risk",
    feedback: "Requires additional coaching and support.",
  },
];


// ============================================================
// Test Setup
// ============================================================

beforeEach(() => {
  vi.clearAllMocks();

  axios.get.mockResolvedValue({
    data: mockReviews,
  });
});


// ============================================================
// Performance Reviews Component Tests
// ============================================================

describe("PerformanceReviews Component", () => {
  test("renders review history records", async () => {
    /*
      Verifies that review data retrieved from
      the backend is displayed in the review table.
    */

    render(
      <PerformanceReviews role="Admin" />
    );

    await waitFor(() => {
      expect(
        screen.getByText("Aisha Khan")
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText("Daniel Carter")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /review history/i })
    ).toBeInTheDocument();
  });


  test("shows review form for admin users", async () => {
    /*
      Verifies that administrators can access
      the review management form.
    */

    render(
      <PerformanceReviews role="Admin" />
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /performance reviews/i })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByPlaceholderText(
        /enter employee name/i
      )
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /\+ add review/i,
      })
    ).toBeInTheDocument();
  });


  test("hides review form for employee users", async () => {
    /*
      Verifies that employees can view review
      history but cannot manage reviews.
    */

    render(
      <PerformanceReviews role="Employee" />
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /review history/i })
      ).toBeInTheDocument();
    });

    expect(
      screen.queryByPlaceholderText(
        /enter employee name/i
      )
    ).not.toBeInTheDocument();
  });


  test("filters reviews using employee search", async () => {
    /*
      Verifies that the search field filters
      review records by employee name.
    */

    const user = userEvent.setup();

    render(
      <PerformanceReviews role="Admin" />
    );

    await waitFor(() => {
      expect(
        screen.getByText("Aisha Khan")
      ).toBeInTheDocument();
    });

    const searchInput =
      screen.getByPlaceholderText(
        /search employee/i
      );

    await user.type(searchInput, "Aisha");

    expect(
      screen.getByText("Aisha Khan")
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Daniel Carter")
    ).not.toBeInTheDocument();
  });


  test("shows edit and delete actions for admins", async () => {
    /*
      Verifies that administrators have access
      to review editing and deletion controls.
    */

    render(
      <PerformanceReviews role="Admin" />
    );

    await waitFor(() => {
      expect(
        screen.getAllByText(/edit/i)[0]
      ).toBeInTheDocument();
    });

    expect(
      screen.getAllByText(/delete/i)[0]
    ).toBeInTheDocument();
  });
});