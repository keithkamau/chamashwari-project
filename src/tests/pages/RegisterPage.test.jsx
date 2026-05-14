import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback(null);
    return jest.fn();
  }),
  createUserWithEmailAndPassword: jest.fn(),
  updateProfile: jest.fn(),
  signInWithPopup: jest.fn(),
}));

jest.mock("firebase/firestore", () => ({
  doc: jest.fn(),
  setDoc: jest.fn(),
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

const renderRegisterPage = () =>
  render(
    <MemoryRouter>
      <RegisterPage />
    </MemoryRouter>,
  );

describe("RegisterPage", () => {
  it("renders the registration form", () => {
    renderRegisterPage();
    expect(screen.getByPlaceholderText("Your Name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("you@example.com")).toBeInTheDocument();
  });

  it("renders create account button", () => {
    renderRegisterPage();
    expect(
      screen.getByRole("button", { name: /create account/i }),
    ).toBeInTheDocument();
  });

  it("shows error when passwords do not match", async () => {
    renderRegisterPage();
    fireEvent.change(screen.getByPlaceholderText("Your Name"), {
      target: { name: "displayName", value: "Peter Muturi" },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { name: "email", value: "peter@example.com" },
    });
    const passwordInputs = screen.getAllByPlaceholderText("••••••••");
    fireEvent.change(passwordInputs[0], {
      target: { name: "password", value: "password123" },
    });
    fireEvent.change(passwordInputs[1], {
      target: { name: "confirmPassword", value: "differentpassword" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: /create account/i }).closest("form"),
    );
    const error = await screen.findByText(/passwords do not match/i);
    expect(error).toBeInTheDocument();
  });

  it("shows error when password is too short", async () => {
    renderRegisterPage();
    fireEvent.change(screen.getByPlaceholderText("Your Name"), {
      target: { name: "displayName", value: "Peter Muturi" },
    });
    fireEvent.change(screen.getByPlaceholderText("you@example.com"), {
      target: { name: "email", value: "peter@example.com" },
    });
    const passwordInputs = screen.getAllByPlaceholderText("••••••••");
    fireEvent.change(passwordInputs[0], {
      target: { name: "password", value: "abc" },
    });
    fireEvent.change(passwordInputs[1], {
      target: { name: "confirmPassword", value: "abc" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: /create account/i }).closest("form"),
    );
    const error = await screen.findByText(/at least 6 characters/i);
    expect(error).toBeInTheDocument();
  });

  it("has a link back to login", () => {
    renderRegisterPage();
    expect(screen.getByRole("link", { name: /sign in/i })).toBeInTheDocument();
  });

  it("renders Google sign up button", () => {
    renderRegisterPage();
    expect(
      screen.getByRole("button", { name: /continue with google/i }),
    ).toBeInTheDocument();
  });
});
