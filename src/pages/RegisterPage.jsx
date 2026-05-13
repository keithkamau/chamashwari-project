import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "../services/firebase";

const RegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const saveUserToFirestore = async (user, displayName) => {
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      displayName: displayName || user.displayName,
      email: user.email,
      photoURL: user.photoURL || null,
      createdAt: new Date().toISOString(),
    });
  };

  const handleEmailRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }
    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }
    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        form.email,
        form.password,
      );
      await updateProfile(user, { displayName: form.displayName });
      await saveUserToFirestore(user, form.displayName);
      navigate("/dashboard");
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    setLoading(true);
    try {
      const { user } = await signInWithPopup(auth, googleProvider);
      await saveUserToFirestore(user, user.displayName);
      navigate("/dashboard");
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  };

  const friendlyError = (code) => {
    switch (code) {
      case "auth/email-already-in-use":
        return "An account with this email already exists.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/weak-password":
        return "Password must be at least 6 characters.";
      default:
        return "Something went wrong. Please try again.";
    }
  };

  return (
    <div className='min-h-screen bg-warm flex items-center justify-center px-4 py-12'>
      <div className='w-full max-w-sm'>
        {/* Logo */}
        <div className='text-center mb-8'>
          <h1 className='text-4xl font-display text-primary font-semibold'>
            Chama<span className='text-accent'>Shwari</span>
          </h1>
          <p className='text-brand text-xs tracking-widest uppercase mt-2 font-body'>
            Savings. Simplified.
          </p>
        </div>

        {/* Card */}
        <div className='bg-surface border border-tint rounded-2xl p-8 shadow-sm'>
          <h2 className='text-xl font-display text-primary font-semibold mb-1'>
            Create an account
          </h2>
          <p className='text-sm font-body text-brand mb-6'>
            Join your chama and start saving today
          </p>

          {/* Error */}
          {error && (
            <div className='mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-body'>
              {error}
            </div>
          )}

          {/* Google Sign Up */}
          <button
            onClick={handleGoogleRegister}
            disabled={loading}
            className='w-full flex items-center justify-center gap-3 border border-tint bg-warm hover:bg-tint/20 text-primary font-body font-medium py-3 px-4 rounded-xl transition-colors duration-200 mb-5 disabled:opacity-50'
          >
            <GoogleIcon />
            Continue with Google
          </button>

          {/* Divider */}
          <div className='flex items-center gap-3 mb-5'>
            <div className='flex-1 h-px bg-tint' />
            <span className='text-xs text-brand font-body uppercase tracking-widest'>
              or
            </span>
            <div className='flex-1 h-px bg-tint' />
          </div>

          {/* Form */}
          <form onSubmit={handleEmailRegister} className='space-y-4'>
            <div>
              <label className='block text-sm font-body font-medium text-primary mb-1'>
                Full name
              </label>
              <input
                type='text'
                name='displayName'
                value={form.displayName}
                onChange={handleChange}
                required
                placeholder='Your Name'
                className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
              />
            </div>

            <div>
              <label className='block text-sm font-body font-medium text-primary mb-1'>
                Email address
              </label>
              <input
                type='email'
                name='email'
                value={form.email}
                onChange={handleChange}
                required
                placeholder='you@example.com'
                className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
              />
            </div>

            <div>
              <label className='block text-sm font-body font-medium text-primary mb-1'>
                Password
              </label>
              <input
                type='password'
                name='password'
                value={form.password}
                onChange={handleChange}
                required
                placeholder='••••••••'
                className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
              />
            </div>

            <div>
              <label className='block text-sm font-body font-medium text-primary mb-1'>
                Confirm password
              </label>
              <input
                type='password'
                name='confirmPassword'
                value={form.confirmPassword}
                onChange={handleChange}
                required
                placeholder='••••••••'
                className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
              />
            </div>

            <button
              type='submit'
              disabled={loading}
              className='w-full bg-brand hover:bg-primary text-white font-body font-semibold py-3 px-4 rounded-xl transition-colors duration-200 disabled:opacity-50'
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>
        </div>

        {/* Login link */}
        <p className='mt-5 text-center text-sm font-body text-brand'>
          Already have an account?{" "}
          <Link
            to='/login'
            className='text-accent font-semibold hover:underline'
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

const GoogleIcon = () => (
  <svg width='18' height='18' viewBox='0 0 18 18'>
    <path
      fill='#4285F4'
      d='M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z'
    />
    <path
      fill='#34A853'
      d='M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z'
    />
    <path
      fill='#FBBC05'
      d='M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z'
    />
    <path
      fill='#EA4335'
      d='M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z'
    />
  </svg>
);

export default RegisterPage;
