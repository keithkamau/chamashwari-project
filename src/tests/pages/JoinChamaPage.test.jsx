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
  query: jest.fn(),
  where: jest.fn(),
  getDocs: jest.fn(() =>
    Promise.resolve({
      empty: true,
      docs: [],
    }),
  ),
  updateDoc: jest.fn(),
  doc: jest.fn(),
  arrayUnion: jest.fn(),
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

jest.mock("../../components/Navbar", () => () => (
  <div data-testid='navbar'>Navbar</div>
));

import { AuthProvider } from "../../context/AuthContext";
import JoinChamaPage from "../../pages/JoinChamaPage";

const renderPage = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <JoinChamaPage />
      </AuthProvider>
    </MemoryRouter>,
  );

describe("JoinChamaPage", () => {
  it("renders the page heading", () => {
    renderPage();
    expect(screen.getByText(/join a chama/i)).toBeInTheDocument();
  });

  it("renders invite code input", () => {
    renderPage();
    expect(screen.getByPlaceholderText(/ab12cd/i)).toBeInTheDocument();
  });

  it("renders join button", () => {
    renderPage();
    expect(
      screen.getByRole("button", { name: /join chama/i }),
    ).toBeInTheDocument();
  });

  it("converts invite code input to uppercase", () => {
    renderPage();
    const input = screen.getByPlaceholderText(/ab12cd/i);
    fireEvent.change(input, { target: { value: "abc123" } });
    expect(input.value).toBe("ABC123");
  });

  it("shows error when invite code not found", async () => {
    renderPage();
    const input = screen.getByPlaceholderText(/ab12cd/i);
    fireEvent.change(input, { target: { value: "XXXXXX" } });
    fireEvent.click(screen.getByRole("button", { name: /join chama/i }));
    const error = await screen.findByText(/invalid invite code/i);
    expect(error).toBeInTheDocument();
  });

  it("shows error when input is empty on submit", async () => {
    renderPage();
    fireEvent.submit(
      screen.getByRole("button", { name: /join chama/i }).closest("form"),
    );
    const error = await screen.findByText(/please enter an invite code/i);
    expect(error).toBeInTheDocument();
  });

  it("renders info box about missing invite code", () => {
    renderPage();
    expect(screen.getByText(/don't have an invite code/i)).toBeInTheDocument();
  });

  it("renders back to dashboard link", () => {
    renderPage();
    expect(
      screen.getByRole("link", { name: /back to dashboard/i }),
    ).toBeInTheDocument();
  });
});
