import { describe, test, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import axios from "axios";

import Login from "../components/Login";


// ============================================================
// Mock External Dependencies
// ============================================================

// Mock axios to prevent real API calls during testing.
vi.mock("axios");


// ============================================================
// Test Setup
// ============================================================

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});


// ============================================================
// Login Component Tests
// ============================================================

describe("Login Component", () => {
  test("renders login form correctly", () => {
    /*
      Verifies that the login page renders all
      required fields and controls for authentication.
    */

    render(<Login onLogin={vi.fn()} />);

    expect(
      screen.getByText(/welcome back!/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/sign in to continue to performance hub/i)
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/enter your username/i)
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText(/enter your password/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /sign in/i })
    ).toBeInTheDocument();
  });


  test("allows users to enter username and password", async () => {
    /*
      Verifies that form inputs correctly update
      when users enter authentication details.
    */

    const user = userEvent.setup();

    render(<Login onLogin={vi.fn()} />);

    const usernameInput =
      screen.getByPlaceholderText(/enter your username/i);

    const passwordInput =
      screen.getByPlaceholderText(/enter your password/i);

    await user.type(usernameInput, "admin");
    await user.type(passwordInput, "admin123");

    expect(usernameInput).toHaveValue("admin");
    expect(passwordInput).toHaveValue("admin123");
  });


  test("logs user in successfully", async () => {
    /*
      Verifies that successful authentication
      stores login details and triggers onLogin.
    */

    const user = userEvent.setup();
    const mockOnLogin = vi.fn();

    axios.post.mockResolvedValue({
      data: {
        access_token: "fake-token",
        username: "admin",
        role: "Admin",
      },
    });

    render(<Login onLogin={mockOnLogin} />);

    await user.type(
      screen.getByPlaceholderText(/enter your username/i),
      "admin"
    );

    await user.type(
      screen.getByPlaceholderText(/enter your password/i),
      "admin123"
    );

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(axios.post).toHaveBeenCalledTimes(1);

    expect(localStorage.getItem("token"))
      .toBe("fake-token");

    expect(localStorage.getItem("username"))
      .toBe("admin");

    expect(localStorage.getItem("role"))
      .toBe("Admin");

    expect(mockOnLogin).toHaveBeenCalledTimes(1);
  });


  test("shows error message when login fails", async () => {
    /*
      Verifies that invalid credentials display
      a user-friendly authentication error message.
    */

    const user = userEvent.setup();

    axios.post.mockRejectedValue(
      new Error("Invalid credentials")
    );

    render(<Login onLogin={vi.fn()} />);

    await user.type(
      screen.getByPlaceholderText(/enter your username/i),
      "wronguser"
    );

    await user.type(
      screen.getByPlaceholderText(/enter your password/i),
      "wrongpassword"
    );

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByText(
        /invalid username or password/i
      )
    ).toBeInTheDocument();
  });


  test("displays demo user credentials", () => {
    /*
      Verifies that demo login credentials
      are displayed for testing and evaluation.
    */

    render(<Login onLogin={vi.fn()} />);

    expect(
      screen.getByText(/demo users/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/admin \/ admin123/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/manager \/ manager123/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/employee \/ employee123/i)
    ).toBeInTheDocument();
  });
});