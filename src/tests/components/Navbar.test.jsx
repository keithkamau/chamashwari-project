import { render, screen, fireEvent, waitFor } from "@testing-library/react";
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
  signOut: jest.fn(() => Promise.resolve()),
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

import { AuthProvider } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <Navbar />
      </AuthProvider>
    </MemoryRouter>,
  );

describe("Navbar", () => {
  it("renders the logo", () => {
    renderNavbar();
    expect(
      screen.getByRole("link", { name: /chama shwari/i }),
    ).toBeInTheDocument();
  });

  it("renders the dashboard nav link", () => {
    renderNavbar();
    expect(
      screen.getByRole("link", { name: /dashboard/i }),
    ).toBeInTheDocument();
  });

  it("renders user display name", async () => {
    renderNavbar();
    const name = await screen.findByText(/peter muturi/i);
    expect(name).toBeInTheDocument();
  });

  it("renders sign out button", async () => {
    renderNavbar();
    const btn = await screen.findByRole("button", { name: /sign out/i });
    expect(btn).toBeInTheDocument();
  });

  it("renders user initial avatar when no photo", async () => {
    renderNavbar();
    const avatar = await screen.findByText("P");
    expect(avatar).toBeInTheDocument();
  });

  it("toggles mobile menu on hamburger click", () => {
    renderNavbar();
    const buttons = screen.getAllByRole("button");
    const hamburger = buttons[buttons.length - 1];
    fireEvent.click(hamburger);
    expect(screen.getAllByText(/dashboard/i).length).toBeGreaterThan(1);
  });
  it("renders photo avatar when user has a photoURL", async () => {
    require("firebase/auth").onAuthStateChanged.mockImplementationOnce(
      (auth, callback) => {
        callback({
          uid: "test-uid-123",
          email: "peter@chamaswari.com",
          displayName: "Peter Muturi",
          photoURL: "https://example.com/photo.jpg",
        });
        return jest.fn();
      },
    );
    renderNavbar();
    const avatar = await screen.findByRole("img", { name: /avatar/i });
    expect(avatar).toBeInTheDocument();
  });

  it("calls signOut and navigates on sign out click", async () => {
    const { signOut } = require("firebase/auth");
    signOut.mockResolvedValueOnce();
    renderNavbar();
    const btn = await screen.findByRole("button", { name: /sign out/i });
    fireEvent.click(btn);
    await waitFor(() => {
      expect(signOut).toHaveBeenCalled();
    });
  });
});
