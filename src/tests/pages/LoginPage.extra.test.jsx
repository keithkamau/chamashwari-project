import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback(null);
    return jest.fn();
  }),
  signInWithEmailAndPassword: jest.fn(),
  signInWithPopup: jest.fn(),
}));

jest.mock("../../services/firebase", () => ({
  auth: {},
  db: {},
  googleProvider: {},
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => jest.fn(),
}));

import LoginPage from "../../pages/LoginPage";

const renderLoginPage = () =>
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );

describe("LoginPage — additional branch coverage", () => {
  it("shows too many attempts error", async () => {
    const { signInWithEmailAndPassword } = require("firebase/auth");
    signInWithEmailAndPassword.mockRejectedValueOnce({
      code: "auth/too-many-requests",
    });
    renderLoginPage();
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "peter@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("••••••••"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    const error = await screen.findByText(/too many attempts/i);
    expect(error).toBeInTheDocument();
  });

  it("shows generic error for unknown error code", async () => {
    const { signInWithEmailAndPassword } = require("firebase/auth");
    signInWithEmailAndPassword.mockRejectedValueOnce({
      code: "auth/unknown-error",
    });
    renderLoginPage();
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "peter@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("••••••••"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    const error = await screen.findByText(/something went wrong/i);
    expect(error).toBeInTheDocument();
  });

  it("shows error when google sign in fails", async () => {
    const { signInWithPopup } = require("firebase/auth");
    signInWithPopup.mockRejectedValueOnce({
      code: "auth/popup-closed-by-user",
    });
    renderLoginPage();
    fireEvent.click(
      screen.getByRole("button", { name: /continue with google/i }),
    );
    const error = await screen.findByText(/something went wrong/i);
    expect(error).toBeInTheDocument();
  });

  it("clears error when user starts typing again", async () => {
    const { signInWithEmailAndPassword } = require("firebase/auth");
    signInWithEmailAndPassword.mockRejectedValueOnce({
      code: "auth/invalid-credential",
    });
    renderLoginPage();
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "peter@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("••••••••"), {
      target: { value: "wrongpass" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await screen.findByText(/invalid email or password/i);
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "peter2@example.com" },
    });
    await waitFor(() => {
      expect(
        screen.queryByText(/invalid email or password/i),
      ).not.toBeInTheDocument();
    });
  });

  it("navigates to dashboard on successful login", async () => {
    const mockNavigate = jest.fn();
    jest
      .spyOn(require("react-router-dom"), "useNavigate")
      .mockReturnValue(mockNavigate);
    const { signInWithEmailAndPassword } = require("firebase/auth");
    signInWithEmailAndPassword.mockResolvedValueOnce({
      user: { uid: "123", email: "peter@chamaswari.com" },
    });
    renderLoginPage();
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { value: "peter@chamaswari.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("••••••••"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });
});
