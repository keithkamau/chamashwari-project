import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  arrayUnion,
} from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const JoinChamaPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) return setError("Please enter an invite code.");
    setLoading(true);
    try {
      const q = query(
        collection(db, "chamas"),
        where("inviteCode", "==", inviteCode.trim().toUpperCase()),
      );
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        return setError("Invalid invite code. Please check and try again.");
      }

      const chamaDoc = snapshot.docs[0];
      const chamaData = chamaDoc.data();

      if (chamaData.memberIds?.includes(currentUser.uid)) {
        return setError("You are already a member of this chama.");
      }

      await updateDoc(doc(db, "chamas", chamaDoc.id), {
        memberIds: arrayUnion(currentUser.uid),
      });

      navigate(`/chama/${chamaDoc.id}`);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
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
          Join a Chama
        </h2>
        <p className='text-brand font-body text-sm mb-8'>
          Enter the invite code shared by your chama admin.
        </p>

        <div className='bg-surface border border-tint rounded-2xl p-8 shadow-sm'>
          {error && (
            <div className='mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-body'>
              {error}
            </div>
          )}

          <form onSubmit={handleJoin} className='space-y-5'>
            <div>
              <label className='block text-sm font-body font-medium text-primary mb-1'>
                Invite code
              </label>
              <input
                type='text'
                value={inviteCode}
                onChange={(e) => {
                  setInviteCode(e.target.value.toUpperCase());
                  setError("");
                }}
                required
                maxLength={6}
                placeholder='e.g. AB12CD'
                className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand tracking-widest uppercase transition'
              />
              <p className='text-xs text-midtone font-body mt-1'>
                Invite codes are 6 characters long.
              </p>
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
                {loading ? "Joining..." : "Join Chama"}
              </button>
            </div>
          </form>
        </div>

        {/* Info box */}
        <div className='mt-6 bg-tint/20 border border-tint rounded-xl px-5 py-4'>
          <p className='text-sm font-body text-primary font-medium mb-1'>
            Don't have an invite code?
          </p>
          <p className='text-xs font-body text-brand'>
            Ask your chama chairperson or treasurer to share the invite code
            found in their chama settings.
          </p>
        </div>
      </main>
    </div>
  );
};

export default JoinChamaPage;
