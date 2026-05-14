import { render, screen, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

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
  addDoc: jest.fn(() => Promise.resolve({ id: "loan-123" })),
  updateDoc: jest.fn(() => Promise.resolve()),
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
import LoansPage from "../../pages/LoansPage";

const renderPage = async () => {
  await act(async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <LoansPage />
        </AuthProvider>
      </MemoryRouter>,
    );
  });
};

describe("LoansPage", () => {
  it("renders the navbar", async () => {
    await renderPage();
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
  });

  it("renders the page heading", async () => {
    await renderPage();
    expect(
      screen.getByRole("heading", { name: /^loans$/i }),
    ).toBeInTheDocument();
  });

  it("renders total loaned stat", async () => {
    await renderPage();
    expect(screen.getByText(/total loaned/i)).toBeInTheDocument();
  });

  it("renders pending requests stat", async () => {
    await renderPage();
    expect(screen.getByText(/pending requests/i)).toBeInTheDocument();
  });

  it("renders loan request form heading", async () => {
    await renderPage();
    expect(
      screen.getByRole("heading", { name: /request a loan/i }),
    ).toBeInTheDocument();
  });

  it("renders amount input", async () => {
    await renderPage();
    expect(screen.getByPlaceholderText(/e.g. 5000/i)).toBeInTheDocument();
  });

  it("renders reason textarea", async () => {
    await renderPage();
    expect(screen.getByPlaceholderText(/briefly explain/i)).toBeInTheDocument();
  });

  it("renders submit request button", async () => {
    await renderPage();
    expect(
      screen.getByRole("button", { name: /submit request/i }),
    ).toBeInTheDocument();
  });

  it("renders all filter tab", async () => {
    await renderPage();
    expect(screen.getByRole("button", { name: /^all$/i })).toBeInTheDocument();
  });

  it("renders empty state when no loans", async () => {
    await renderPage();
    expect(screen.getByText(/no loans found/i)).toBeInTheDocument();
  });

  it("renders back to chama link", async () => {
    await renderPage();
    expect(
      screen.getByRole("link", { name: /back to chama/i }),
    ).toBeInTheDocument();
  });
});
