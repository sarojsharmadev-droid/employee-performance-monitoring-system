import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom/vitest";
import axios from "axios";
import App from "../App";


// ============================================================
// Mock External Dependencies
// ============================================================

// Mock Axios so tests do not call the real FastAPI backend.
vi.mock("axios");

// Mock image assets because Vitest does not need to load real image files.
vi.mock("../assets/employees.png", () => ({ default: "employees.png" }));
vi.mock("../assets/reviews.png", () => ({ default: "reviews.png" }));
vi.mock("../assets/development.png", () => ({ default: "development.png" }));
vi.mock("../assets/competencies.png", () => ({ default: "competencies.png" }));
vi.mock("../assets/training.png", () => ({ default: "training.png" }));


// ============================================================
// Mock API Response Data
// ============================================================

// Mock employee data returned from GET /employees.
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
];

// Mock competency data returned from GET /competencies.
const mockCompetencies = [
  {
    id: 1,
    employee: "Aisha Khan",
    skill: "Python",
    level: "Advanced",
    gap: "No",
  },
  {
    id: 2,
    employee: "Daniel Carter",
    skill: "Communication",
    level: "Intermediate",
    gap: "Yes",
  },
];

// Mock training data returned from GET /training-records.
const mockTrainingRecords = [
  {
    id: 1,
    employee: "Aisha Khan",
    course: "Cloud Architecture",
    completion_date: "2026-05-20",
    status: "Completed",
  },
];

// Mock project outcome data returned from GET /project-outcomes.
const mockProjectOutcomes = [
  {
    id: 1,
    employee: "Aisha Khan",
    project: "Cloud Migration",
    outcome: "Met Target",
    score: 4,
    comments: "Completed successfully",
  },
];


// ============================================================
// Test Helper Functions
// ============================================================

/*
  Simulates a logged-in user by storing authentication data
  in localStorage, matching how App.jsx reads user information.
*/
function setupLocalStorage(role = "Admin") {
  localStorage.setItem("token", "fake-token");
  localStorage.setItem("username", role.toLowerCase());
  localStorage.setItem("role", role);
}

/*
  Mocks all API calls used by the dashboard.
  This allows App.jsx to render predictable test data without
  depending on the backend server or PostgreSQL database.
*/
function mockDashboardRequests() {
  axios.get.mockImplementation((url) => {
    if (url.includes("/employees")) {
      return Promise.resolve({ data: mockEmployees });
    }

    if (url.includes("/competencies")) {
      return Promise.resolve({ data: mockCompetencies });
    }

    if (url.includes("/training-records")) {
      return Promise.resolve({ data: mockTrainingRecords });
    }

    if (url.includes("/project-outcomes")) {
      return Promise.resolve({ data: mockProjectOutcomes });
    }

    return Promise.resolve({ data: [] });
  });
}

/*
  Renders App.jsx inside MemoryRouter.
  MemoryRouter is used because App.jsx depends on React Router
  but the test does not run inside a real browser.
*/
function renderApp(route = "/") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>
  );
}


// ============================================================
// Test Setup
// ============================================================

beforeEach(() => {
  // Clears previous mock history before each test.
  vi.clearAllMocks();

  // Clears authentication state to avoid tests affecting each other.
  localStorage.clear();

  // Re-applies mocked API responses for each test.
  mockDashboardRequests();
});


// ============================================================
// App Component Tests
// ============================================================

describe("App Component", () => {
  test("renders login screen when user is not authenticated", () => {
    /*
      Verifies that unauthenticated users are shown the Login page
      instead of the protected dashboard.
    */

    renderApp();

    expect(screen.getByText(/welcome back!/i)).toBeInTheDocument();

    expect(
      screen.getByText(/sign in to continue to performance hub/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /sign in/i })
    ).toBeInTheDocument();
  });

  test("loads dashboard for authenticated admin user", async () => {
    /*
      Verifies that an authenticated Admin user can access the
      dashboard and view the main performance metric cards.
    */

    setupLocalStorage("Admin");

    renderApp();

    expect(
      screen.getByText(/employee performance dashboard/i)
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/total employees/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/high performers/i)).toBeInTheDocument();
    expect(screen.getByText(/training completed/i)).toBeInTheDocument();
    expect(screen.getByText(/average rating/i)).toBeInTheDocument();
  });

  test("shows all navigation sections for admin users", async () => {
    /*
      Verifies that Admin users can see all system modules:
      Employees, Reviews, Development, Competencies, and Training.
    */

    setupLocalStorage("Admin");

    renderApp();

    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: /employees employees/i })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole("link", { name: /reviews performance reviews/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /development development/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /competencies competencies/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /training training/i })
    ).toBeInTheDocument();
  });

  test("hides restricted sections for employee users", async () => {
    /*
      Verifies role-based access control on the frontend.
      Employee users should only see permitted sections and should
      not see Development, Competencies, or Training navigation links.
    */

    setupLocalStorage("Employee");

    renderApp();

    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: /employees employees/i })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByRole("link", { name: /reviews performance reviews/i })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /development development/i })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /competencies competencies/i })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /training training/i })
    ).not.toBeInTheDocument();
  });

  test("renders employee records correctly", async () => {
    /*
      Verifies that employee records returned from the mocked
      /employees endpoint are rendered on the Employees page.
    */

    setupLocalStorage("Admin");

    renderApp("/employees");

    await waitFor(() => {
      expect(screen.getByText("Aisha Khan")).toBeInTheDocument();
    });

    expect(screen.getByText("Daniel Carter")).toBeInTheDocument();
  });

  test("prevents employees from accessing development plans route", async () => {
    /*
      Verifies that an Employee user cannot access the restricted
      Development Plans route and is redirected back to the dashboard.
    */

    setupLocalStorage("Employee");

    renderApp("/development");

    await waitFor(() => {
      expect(
        screen.getByText(/employee performance dashboard/i)
      ).toBeInTheDocument();
    });

    expect(
      screen.queryByText(/development plan list/i)
    ).not.toBeInTheDocument();
  });
});