import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const FREQUENCIES = ["Weekly", "Bi-weekly", "Monthly"];

const CreateChamaPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    description: "",
    contributionAmount: "",
    frequency: "Monthly",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const generateInviteCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Chama name is required.");
    if (
      !form.contributionAmount ||
      isNaN(form.contributionAmount) ||
      Number(form.contributionAmount) <= 0
    ) {
      return setError("Please enter a valid contribution amount.");
    }
    setLoading(true);
    try {
      const inviteCode = generateInviteCode();
      const chamaRef = await addDoc(collection(db, "chamas"), {
        name: form.name.trim(),
        description: form.description.trim(),
        contributionAmount: Number(form.contributionAmount),
        frequency: form.frequency,
        inviteCode,
        createdBy: currentUser.uid,
        adminIds: [currentUser.uid],
        memberIds: [currentUser.uid],
        createdAt: new Date().toISOString(),
      });
      navigate(`/chama/${chamaRef.id}`);
    } catch (err) {
      console.error(err);
      setError("Failed to create chama. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-warm'>
      <Navbar />

      <main className='max-w-xl mx-auto px-6 py-10'>
        {/* Back */}
        <Link
          to='/dashboard'
          className='text-sm font-body text-brand hover:text-primary transition-colors mb-6 inline-flex items-center gap-1'
        >
          ← Back to Dashboard
        </Link>

        <h2 className='text-3xl font-display text-primary font-semibold mt-2 mb-1'>
          Create a Chama
        </h2>
        <p className='text-brand font-body text-sm mb-8'>
          Set up your group savings details below.
        </p>

        <div className='bg-surface border border-tint rounded-2xl p-8 shadow-sm'>
          {error && (
            <div className='mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-body'>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className='space-y-5'>
            <div>
              <label className='block text-sm font-body font-medium text-primary mb-1'>
                Chama name <span className='text-accent'>*</span>
              </label>
              <input
                type='text'
                name='name'
                value={form.name}
                onChange={handleChange}
                required
                placeholder='e.g. Maendeleo Savings Group'
                className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
              />
            </div>

            <div>
              <label className='block text-sm font-body font-medium text-primary mb-1'>
                Description
              </label>
              <textarea
                name='description'
                value={form.description}
                onChange={handleChange}
                rows={3}
                placeholder='What is this chama about?'
                className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition resize-none'
              />
            </div>

            <div>
              <label className='block text-sm font-body font-medium text-primary mb-1'>
                Contribution amount (KES) <span className='text-accent'>*</span>
              </label>
              <input
                type='number'
                name='contributionAmount'
                value={form.contributionAmount}
                onChange={handleChange}
                required
                min='1'
                placeholder='e.g. 2000'
                className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
              />
            </div>

            <div>
              <label className='block text-sm font-body font-medium text-primary mb-1'>
                Contribution frequency <span className='text-accent'>*</span>
              </label>
              <select
                name='frequency'
                value={form.frequency}
                onChange={handleChange}
                className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm focus:outline-none focus:ring-2 focus:ring-brand transition'
              >
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div className='pt-2 flex gap-3'>
              <button
                type='button'
                onClick={() => navigate("/dashboard")}
                className='flex-1 border border-tint text-primary font-body font-semibold py-3 rounded-xl text-sm hover:bg-tint/20 transition-colors duration-200'
              >
                Cancel
              </button>
              <button
                type='submit'
                disabled={loading}
                className='flex-1 bg-brand hover:bg-primary text-white font-body font-semibold py-3 rounded-xl text-sm transition-colors duration-200 disabled:opacity-50'
              >
                {loading ? "Creating..." : "Create Chama"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default CreateChamaPage;
