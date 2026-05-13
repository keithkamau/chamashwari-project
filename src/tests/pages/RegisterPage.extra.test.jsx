import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback(null);
    return jest.fn();
  }),
  createUserWithEmailAndPassword: jest.fn(),
  updateProfile: jest.fn(() => Promise.resolve()),
  signInWithPopup: jest.fn(),
}));

jest.mock("firebase/firestore", () => ({
  doc: jest.fn(),
  setDoc: jest.fn(() => Promise.resolve()),
  getFirestore: jest.fn(),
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

import RegisterPage from "../../pages/RegisterPage";

const renderPage = () =>
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

describe("RegisterPage — additional branch coverage", () => {
  it("shows error when email already in use", async () => {
    const { createUserWithEmailAndPassword } = require("firebase/auth");
    createUserWithEmailAndPassword.mockRejectedValueOnce({
      code: "auth/email-already-in-use",
    });
    renderPage();
    fireEvent.change(screen.getByPlaceholderText("Jane Wanjiku"), {
      target: { name: "displayName", value: "Peter Muturi" },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { name: "email", value: "peter@example.com" },
    });
    const passwords = screen.getAllByPlaceholderText("••••••••");
    fireEvent.change(passwords[0], {
      target: { name: "password", value: "password123" },
    });
    fireEvent.change(passwords[1], {
      target: { name: "confirmPassword", value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    const error = await screen.findByText(/already exists/i);
    expect(error).toBeInTheDocument();
  });

  it("shows error for invalid email format", async () => {
    const { createUserWithEmailAndPassword } = require("firebase/auth");
    createUserWithEmailAndPassword.mockRejectedValueOnce({
      code: "auth/invalid-email",
    });
    renderPage();
    fireEvent.change(screen.getByPlaceholderText("Jane Wanjiku"), {
      target: { name: "displayName", value: "Peter Muturi" },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { name: "email", value: "not-an-email" },
    });
    const passwords = screen.getAllByPlaceholderText("••••••••");
    fireEvent.change(passwords[0], {
      target: { name: "password", value: "password123" },
    });
    fireEvent.change(passwords[1], {
      target: { name: "confirmPassword", value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    const error = await screen.findByText(/valid email address/i);
    expect(error).toBeInTheDocument();
  });

  it("shows generic error for unknown register error", async () => {
    const { createUserWithEmailAndPassword } = require("firebase/auth");
    createUserWithEmailAndPassword.mockRejectedValueOnce({
      code: "auth/unknown",
    });
    renderPage();
    fireEvent.change(screen.getByPlaceholderText("Jane Wanjiku"), {
      target: { name: "displayName", value: "Peter Muturi" },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { name: "email", value: "peter@example.com" },
    });
    const passwords = screen.getAllByPlaceholderText("••••••••");
    fireEvent.change(passwords[0], {
      target: { name: "password", value: "password123" },
    });
    fireEvent.change(passwords[1], {
      target: { name: "confirmPassword", value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    const error = await screen.findByText(/something went wrong/i);
    expect(error).toBeInTheDocument();
  });

  it("navigates to dashboard on successful registration", async () => {
    const mockNavigate = jest.fn();
    jest
      .spyOn(require("react-router-dom"), "useNavigate")
      .mockReturnValue(mockNavigate);
    const {
      createUserWithEmailAndPassword,
      updateProfile,
    } = require("firebase/auth");
    createUserWithEmailAndPassword.mockResolvedValueOnce({
      user: { uid: "123", email: "peter@chamaswari.com", displayName: null },
    });
    updateProfile.mockResolvedValueOnce();
    renderPage();
    fireEvent.change(screen.getByPlaceholderText("Jane Wanjiku"), {
      target: { name: "displayName", value: "Peter Muturi" },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { name: "email", value: "peter@chamaswari.com" },
    });
    const passwords = screen.getAllByPlaceholderText("••••••••");
    fireEvent.change(passwords[0], {
      target: { name: "password", value: "password123" },
    });
    fireEvent.change(passwords[1], {
      target: { name: "confirmPassword", value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("clears error when user starts typing", async () => {
    renderPage();
    const passwords = screen.getAllByPlaceholderText("••••••••");
    fireEvent.change(passwords[0], {
      target: { name: "password", value: "abc" },
    });
    fireEvent.change(passwords[1], {
      target: { name: "confirmPassword", value: "abc" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    await screen.findByText(/at least 6 characters/i);
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { name: "email", value: "peter@example.com" },
    });
    await waitFor(() => {
      expect(
        screen.queryByText(/at least 6 characters/i),
      ).not.toBeInTheDocument();
    });
  });
});
