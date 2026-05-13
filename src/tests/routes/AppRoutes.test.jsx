import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback(null);
    return jest.fn();
  }),
}));

jest.mock("../../services/firebase", () => ({
  auth: {},
  db: {},
  googleProvider: {},
}));

// Mock all pages to keep tests fast and focused
jest.mock("../../pages/LoginPage", () => () => (
  <div data-testid='login-page'>Login</div>
));
jest.mock("../../pages/RegisterPage", () => () => (
  <div data-testid='register-page'>Register</div>
));
jest.mock("../../pages/DashboardPage", () => () => (
  <div data-testid='dashboard-page'>Dashboard</div>
));
jest.mock("../../pages/CreateChamaPage", () => () => (
  <div data-testid='create-chama-page'>Create</div>
));
jest.mock("../../pages/JoinChamaPage", () => () => (
  <div data-testid='join-chama-page'>Join</div>
));
jest.mock("../../pages/ChamaDetailPage", () => () => (
  <div data-testid='chama-detail-page'>Detail</div>
));
jest.mock("../../pages/ContributionsPage", () => () => (
  <div data-testid='contributions-page'>Contributions</div>
));
jest.mock("../../pages/LoansPage", () => () => (
  <div data-testid='loans-page'>Loans</div>
));
jest.mock("../../pages/MeetingsPage", () => () => (
  <div data-testid='meetings-page'>Meetings</div>
));

import { AuthProvider } from "../../context/AuthContext";
import AppRoutes from "../../routes/AppRoutes";

const renderWithRouter = (initialPath) => {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
};

describe("AppRoutes — logged out", () => {
  beforeEach(() => {
    require("firebase/auth").onAuthStateChanged.mockImplementation(
      (auth, callback) => {
        callback(null); // logged out
        return jest.fn();
      },
    );
  });

  it("redirects / to /login when logged out", () => {
    renderWithRouter("/");
    expect(screen.getByTestId("login-page")).toBeInTheDocument();
  });

  it("renders login page at /login", () => {
    renderWithRouter("/login");
    expect(screen.getByTestId("login-page")).toBeInTheDocument();
  });

  it("renders register page at /register", () => {
    renderWithRouter("/register");
    expect(screen.getByTestId("register-page")).toBeInTheDocument();
  });

  it("redirects /dashboard to /login when logged out", () => {
    renderWithRouter("/dashboard");
    expect(screen.getByTestId("login-page")).toBeInTheDocument();
  });

  it("redirects unknown routes to /login when logged out", () => {
    renderWithRouter("/some/unknown/path");
    expect(screen.getByTestId("login-page")).toBeInTheDocument();
  });
});

describe("AppRoutes — logged in", () => {
  beforeEach(() => {
    require("firebase/auth").onAuthStateChanged.mockImplementation(
      (auth, callback) => {
        callback({
          uid: "123",
          email: "peter@chamaswari.com",
          displayName: "Peter Muturi",
        });
        return jest.fn();
      },
    );
  });

  it("redirects /login to /dashboard when logged in", () => {
    renderWithRouter("/login");
    expect(screen.getByTestId("dashboard-page")).toBeInTheDocument();
  });

  it("redirects /register to /dashboard when logged in", () => {
    renderWithRouter("/register");
    expect(screen.getByTestId("dashboard-page")).toBeInTheDocument();
  });

  it("renders dashboard at /dashboard when logged in", () => {
    renderWithRouter("/dashboard");
    expect(screen.getByTestId("dashboard-page")).toBeInTheDocument();
  });
});
