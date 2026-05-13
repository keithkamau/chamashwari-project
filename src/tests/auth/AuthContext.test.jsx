export const mockUser = {
  uid: "test-uid-123",
  email: "test@chamaswari.com",
  displayName: "Peter Muturi",
  photoURL: null,
};import { render, screen } from "@testing-library/react";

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

import { AuthProvider, useAuth } from "../../context/AuthContext";

const TestConsumer = () => {
  const { currentUser, loading } = useAuth();
  return (
    <div>
      <span data-testid='user'>{currentUser ? currentUser.email : "none"}</span>
      <span data-testid='loading'>{loading ? "loading" : "ready"}</span>
    </div>
  );
};

describe("AuthContext", () => {
  it("provides null user when logged out", () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );
    expect(screen.getByTestId("user").textContent).toBe("none");
  });

  it("sets loading to false after auth resolves", () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );
    expect(screen.getByTestId("loading").textContent).toBe("ready");
  });

  it("throws when useAuth is used outside AuthProvider", () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    expect(() => render(<TestConsumer />)).toThrow(
      "useAuth must be used within an AuthProvider",
    );
    consoleError.mockRestore();
  });

  it("provides user when logged in", () => {
    const mockUser = {
      uid: "123",
      email: "peter@chamaswari.com",
      displayName: "Peter Muturi",
    };
    require("firebase/auth").onAuthStateChanged.mockImplementation(
      (auth, callback) => {
        callback(mockUser);
        return jest.fn();
      },
    );
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );
    expect(screen.getByTestId("user").textContent).toBe("peter@chamaswari.com");
  });
});

export const mockAuthContext = {
  currentUser: mockUser,
  loading: false,
};

export const mockEmptyAuthContext = {
  currentUser: null,
  loading: false,
};

// Mock firebase/auth module
jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn((auth, callback) => {
    callback(null);
    return jest.fn();
  }),
  signInWithEmailAndPassword: jest.fn(),
  signInWithPopup: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  updateProfile: jest.fn(),
  signOut: jest.fn(),
  GoogleAuthProvider: jest.fn(),
}));

// Mock firebase/firestore module
jest.mock("firebase/firestore", () => ({
  getFirestore: jest.fn(),
  collection: jest.fn(),
  doc: jest.fn(),
  getDoc: jest.fn(),
  getDocs: jest.fn(),
  addDoc: jest.fn(),
  updateDoc: jest.fn(),
  setDoc: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  orderBy: jest.fn(),
  onSnapshot: jest.fn(),
  arrayUnion: jest.fn(),
}));

// Mock services/firebase
jest.mock("../../services/firebase", () => ({
  auth: {},
  db: {},
  googleProvider: {},
}));
