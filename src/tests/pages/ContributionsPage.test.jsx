import { render, screen, act } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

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
  orderBy: jest.fn(),
  onSnapshot: jest.fn((q, cb) => {
    cb({ docs: [] });
    return jest.fn();
  }),
  doc: jest.fn(),
  getDoc: jest.fn(() =>
    Promise.resolve({
      exists: () => true,
      id: "chama-123",
      data: () => ({
        name: "Muturi Savings",
        contributionAmount: 2000,
        frequency: "Monthly",
        memberIds: ["test-uid-123"],
        adminIds: ["test-uid-123"],
      }),
    }),
  ),
  addDoc: jest.fn(() => Promise.resolve({ id: "contribution-123" })),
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
  useParams: () => ({ chamaId: "chama-123" }),
}));

jest.mock("../../components/Navbar", () => () => (
  <div data-testid='navbar'>Navbar</div>
));

import { AuthProvider } from "../../context/AuthContext";
import ContributionsPage from "../../pages/ContributionsPage";

const renderPage = async () => {
  await act(async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ContributionsPage />
        </AuthProvider>
      </MemoryRouter>,
    );
  });
};

describe("ContributionsPage", () => {
  it("renders the navbar", async () => {
    await renderPage();
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
  });

  it("renders the page heading", async () => {
    await renderPage();
    expect(
      screen.getByRole("heading", { name: /^contributions$/i }),
    ).toBeInTheDocument();
  });

  it("renders total collected stat", async () => {
    await renderPage();
    expect(screen.getByText(/total collected/i)).toBeInTheDocument();
  });

  it("renders my contributions stat", async () => {
    await renderPage();
    expect(screen.getByText(/my contributions/i)).toBeInTheDocument();
  });

  it("renders record contribution form", async () => {
    await renderPage();
    expect(
      screen.getByRole("heading", { name: /record contribution/i }),
    ).toBeInTheDocument();
  });

  it("renders amount input field", async () => {
    await renderPage();
    expect(screen.getByRole("spinbutton")).toBeInTheDocument();
  });

  it("renders submit button", async () => {
    await renderPage();
    expect(
      screen.getByRole("button", { name: /record contribution/i }),
    ).toBeInTheDocument();
  });

  it("renders empty state when no contributions", async () => {
    await renderPage();
    expect(screen.getByText(/no contributions yet/i)).toBeInTheDocument();
  });

  it("renders back to chama link", async () => {
    await renderPage();
    expect(
      screen.getByRole("link", { name: /back to chama/i }),
    ).toBeInTheDocument();
  });
});
