export const mockUser = {
  uid: "test-uid-123",
  email: "test@chamaswari.com",
  displayName: "Peter Muturi",
  photoURL: null,
};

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
