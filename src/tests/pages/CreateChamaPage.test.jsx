import { render, screen, fireEvent } from "@testing-library/react";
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
  addDoc: jest.fn(() => Promise.resolve({ id: "new-chama-id" })),
  getFirestore: jest.fn(),
  doc: jest.fn(),
  getDoc: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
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
import CreateChamaPage from "../../pages/CreateChamaPage";

const renderPage = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <CreateChamaPage />
      </AuthProvider>
    </MemoryRouter>,
  );

describe("CreateChamaPage", () => {
  it("renders the page heading", () => {
    renderPage();
    expect(screen.getByText(/create a chama/i)).toBeInTheDocument();
  });

  it("renders chama name input", () => {
    renderPage();
    expect(
      screen.getByPlaceholderText(/maendeleo savings group/i),
    ).toBeInTheDocument();
  });

  it("renders contribution amount input", () => {
    renderPage();
    expect(screen.getByPlaceholderText(/e.g. 2000/i)).toBeInTheDocument();
  });

  it("renders frequency select with default Monthly", () => {
    renderPage();
    const select = screen.getByRole("combobox");
    expect(select.value).toBe("Monthly");
  });

  it("renders all frequency options", () => {
    renderPage();
    expect(screen.getByRole("option", { name: "Weekly" })).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "Bi-weekly" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Monthly" })).toBeInTheDocument();
  });

  it("shows error when name is empty on submit", async () => {
    renderPage();
    fireEvent.submit(
      screen.getByRole("button", { name: /create chama/i }).closest("form"),
    );
    const error = await screen.findByText(/chama name is required/i);
    expect(error).toBeInTheDocument();
  });

  it("shows error when contribution amount is invalid", async () => {
    renderPage();
    fireEvent.change(screen.getByPlaceholderText(/maendeleo savings group/i), {
      target: { name: "name", value: "Test Chama" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e.g. 2000/i), {
      target: { name: "contributionAmount", value: "-100" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: /create chama/i }).closest("form"),
    );
    const error = await screen.findByText(/valid contribution amount/i);
    expect(error).toBeInTheDocument();
  });

  it("updates chama name field on change", () => {
    renderPage();
    const input = screen.getByPlaceholderText(/maendeleo savings group/i);
    fireEvent.change(input, { target: { value: "Muturi Savings" } });
    expect(input.value).toBe("Muturi Savings");
  });

  it("renders back to dashboard link", () => {
    renderPage();
    expect(
      screen.getByRole("link", { name: /back to dashboard/i }),
    ).toBeInTheDocument();
  });
});
