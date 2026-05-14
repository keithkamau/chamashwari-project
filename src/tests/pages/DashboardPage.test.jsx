import { MemoryRouter } from "react-router-dom";
import { render, screen, act } from "@testing-library/react";

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback({
      uid: "test-uid-123",
      email: "peter@chamaswari.com",
      displayName: "Peter Muturi",
      photoURL: null,
    });
    return jest.fn();
  }),
}));

jest.mock("firebase/firestore", () => ({
  collection: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  getDocs: jest.fn(() => Promise.resolve({ docs: [] })),
  getFirestore: jest.fn(),
  doc: jest.fn(),
  getDoc: jest.fn(),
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

jest.mock("../../components/Navbar", () => () => (
  <div data-testid='navbar'>Navbar</div>
));

import { AuthProvider } from "../../context/AuthContext";
import DashboardPage from "../../pages/DashboardPage";

const renderDashboard = async () => {
  await act(async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <DashboardPage />
        </AuthProvider>
      </MemoryRouter>,
    );
  });
};

describe("DashboardPage", () => {
  it("renders the navbar", async () => {
    await renderDashboard();
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
  });

  it("renders greeting with user first name", async () => {
    await renderDashboard();
    const greeting = await screen.findByText(/good to see you, peter/i);
    expect(greeting).toBeInTheDocument();
  });

  it("renders create chama button", async () => {
    await renderDashboard();
    const btn = await screen.findByRole("button", { name: /create chama/i });
    expect(btn).toBeInTheDocument();
  });

  it("renders join via invite code button", async () => {
    await renderDashboard();
    const btn = await screen.findByRole("button", {
      name: /join via invite code/i,
    });
    expect(btn).toBeInTheDocument();
  });

  it("renders empty state when user has no chamas", async () => {
    await renderDashboard();
    const empty = await screen.findByText(/no chamas yet/i);
    expect(empty).toBeInTheDocument();
  });

  it("renders create your first chama button in empty state", async () => {
    await renderDashboard();
    const btn = await screen.findByRole("button", {
      name: /create your first chama/i,
    });
    expect(btn).toBeInTheDocument();
  });
});