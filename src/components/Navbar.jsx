import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../services/firebase";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const navLinks = [{ label: "Dashboard", path: "/dashboard" }];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className='bg-primary text-white px-6 py-4 shadow-md'>
      <div className='max-w-6xl mx-auto flex items-center justify-between'>
        {/* Logo */}
        <Link to='/dashboard' className='text-2xl font-display font-semibold'>
          Chama<span className='text-accent'>Shwari</span>
        </Link>

        {/* Desktop Nav */}
        <div className='hidden md:flex items-center gap-6'>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-sm font-body font-medium transition-colors duration-200 ${
                isActive(link.path)
                  ? "text-accent"
                  : "text-tint hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop User */}
        <div className='hidden md:flex items-center gap-4'>
          <div className='flex items-center gap-2'>
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt='avatar'
                className='w-8 h-8 rounded-full object-cover border-2 border-midtone'
              />
            ) : (
              <div className='w-8 h-8 rounded-full bg-brand flex items-center justify-center text-white text-sm font-body font-semibold'>
                {currentUser?.displayName?.charAt(0).toUpperCase() || "U"}
              </div>
            )}
            <span className='text-sm font-body text-tint'>
              {currentUser?.displayName || currentUser?.email}
            </span>
          </div>
          <button
            onClick={handleSignOut}
            className='text-sm font-body font-medium text-tint hover:text-accent transition-colors duration-200'
          >
            Sign out
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className='md:hidden flex flex-col gap-1.5 p-1'
        >
          <span
            className={`block w-6 h-0.5 bg-tint transition-transform duration-200 ${menuOpen ? "rotate-45 translate-y-2" : ""}`}
          />
          <span
            className={`block w-6 h-0.5 bg-tint transition-opacity duration-200 ${menuOpen ? "opacity-0" : ""}`}
          />
          <span
            className={`block w-6 h-0.5 bg-tint transition-transform duration-200 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`}
          />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className='md:hidden mt-4 pb-2 border-t border-brand pt-4 flex flex-col gap-4'>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMenuOpen(false)}
              className={`text-sm font-body font-medium ${
                isActive(link.path) ? "text-accent" : "text-tint"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className='flex items-center justify-between pt-2 border-t border-brand'>
            <span className='text-sm font-body text-tint'>
              {currentUser?.displayName || currentUser?.email}
            </span>
            <button
              onClick={handleSignOut}
              className='text-sm font-body font-medium text-tint hover:text-accent transition-colors'
            >
              Sign out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
