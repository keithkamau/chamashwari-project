import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const mockNavigate = jest.fn();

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
  useNavigate: () => mockNavigate,
}));

import RegisterPage from "../../pages/RegisterPage";

const renderPage = () =>
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

const fillAndSubmitForm = (overrides = {}) => {
  const defaults = {
    displayName: "Peter Muturi",
    email: "peter@chamaswari.com",
    password: "password123",
    confirmPassword: "password123",
  };
  const values = { ...defaults, ...overrides };
  fireEvent.change(screen.getByPlaceholderText("Your Name"), {
    target: { name: "displayName", value: values.displayName },
  });
  fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
    target: { name: "email", value: values.email },
  });
  const passwords = screen.getAllByPlaceholderText("••••••••");
  fireEvent.change(passwords[0], {
    target: { name: "password", value: values.password },
  });
  fireEvent.change(passwords[1], {
    target: { name: "confirmPassword", value: values.confirmPassword },
  });
  fireEvent.submit(
    screen.getByRole("button", { name: /create account/i }).closest("form"),
  );
};

describe("RegisterPage — additional branch coverage", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it("shows error when email already in use", async () => {
    const { createUserWithEmailAndPassword } = require("firebase/auth");
    createUserWithEmailAndPassword.mockRejectedValueOnce({
      code: "auth/email-already-in-use",
    });
    renderPage();
    fillAndSubmitForm();
    const error = await screen.findByText(/already exists/i);
    expect(error).toBeInTheDocument();
  });

  it("shows generic error for unknown register error", async () => {
    const { createUserWithEmailAndPassword } = require("firebase/auth");
    createUserWithEmailAndPassword.mockRejectedValueOnce({
      code: "auth/unknown",
    });
    renderPage();
    fillAndSubmitForm();
    const error = await screen.findByText(/something went wrong/i);
    expect(error).toBeInTheDocument();
  });

  it("navigates to dashboard on successful registration", async () => {
    const {
      createUserWithEmailAndPassword,
      updateProfile,
    } = require("firebase/auth");
    const { setDoc } = require("firebase/firestore");
    createUserWithEmailAndPassword.mockResolvedValueOnce({
      user: {
        uid: "123",
        email: "peter@chamaswari.com",
        displayName: null,
        photoURL: null,
      },
    });
    updateProfile.mockResolvedValueOnce();
    setDoc.mockResolvedValueOnce();
    renderPage();
    fillAndSubmitForm();
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("clears error when user starts typing after a validation error", async () => {
    renderPage();
    fillAndSubmitForm({ password: "abc", confirmPassword: "abc" });
    await screen.findByText(/at least 6 characters/i);
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { name: "email", value: "new@example.com" },
    });
    await waitFor(() => {
      expect(
        screen.queryByText(/at least 6 characters/i),
      ).not.toBeInTheDocument();
    });
  });
});
