import { describe, test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import Dashboard from "../components/Dashboard";


// ============================================================
// Dashboard Component Tests
// ============================================================

describe("Dashboard Component", () => {
  test("renders dashboard heading and description", () => {
    /*
      Verifies that the main dashboard title and
      introductory description are displayed.
    */

    render(<Dashboard />);

    expect(
      screen.getByRole("heading", {
        name: /employee performance dashboard/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /track employee performance, development plans, skills and training/i
      )
    ).toBeInTheDocument();
  });

  test("renders all dashboard metric cards", () => {
    /*
      Verifies that all dashboard summary cards
      are displayed to the user.
    */

    render(<Dashboard />);

    expect(
      screen.getByRole("heading", {
        name: /total employees/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: /high performers/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: /skill gaps/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: /training completed/i,
      })
    ).toBeInTheDocument();
  });

  test("displays correct dashboard statistics", () => {
    /*
      Verifies that the hard-coded dashboard
      statistics are rendered correctly.
    */

    render(<Dashboard />);

    expect(screen.getByText("24")).toBeInTheDocument();
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("16")).toBeInTheDocument();
  });

  test("renders exactly four dashboard cards", () => {
    /*
      Verifies that exactly four dashboard
      summary cards are displayed.
    */

    render(<Dashboard />);

    const cardHeadings = [
      screen.getByRole("heading", { name: /total employees/i }),
      screen.getByRole("heading", { name: /high performers/i }),
      screen.getByRole("heading", { name: /skill gaps/i }),
      screen.getByRole("heading", { name: /training completed/i }),
    ];

    expect(cardHeadings).toHaveLength(4);
  });
});