import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const ContributionsPage = () => {
  const { chamaId } = useParams();
  const { currentUser } = useAuth();
  const [chama, setChama] = useState(null);
  const [contributions, setContributions] = useState([]);
  const [members, setMembers] = useState({});
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ amount: "", note: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const membersCache = useRef({});

  const isAdmin = chama?.adminIds?.includes(currentUser?.uid);

  // Fetch chama once
  useEffect(() => {
    const fetchChama = async () => {
      const snap = await getDoc(doc(db, "chamas", chamaId));
      if (snap.exists()) {
        const chamaData = { id: snap.id, ...snap.data() };
        setChama(chamaData);

        // Pre-fetch all members immediately after chama loads
        const memberData = {};
        await Promise.all(
          chamaData.memberIds.map(async (uid) => {
            if (membersCache.current[uid]) return;
            const userSnap = await getDoc(doc(db, "users", uid));
            if (userSnap.exists()) {
              memberData[uid] =
                userSnap.data().displayName || userSnap.data().email;
            }
          }),
        );
        membersCache.current = { ...membersCache.current, ...memberData };
        setMembers({ ...membersCache.current });
      }
    };
    fetchChama();
  }, [chamaId]);

  // Real-time contributions listener
  useEffect(() => {
    const q = query(
      collection(db, "contributions"),
      where("chamaId", "==", chamaId),
      orderBy("createdAt", "desc"),
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Update list immediately with what we have
      setContributions(data);
      setLoading(false);

      // Resolve any member not yet in cache (e.g. a new member just joined)
      const unknownIds = [
        ...new Set(
          data
            .map((c) => c.memberId)
            .filter((uid) => !membersCache.current[uid]),
        ),
      ];

      if (unknownIds.length > 0) {
        const newMembers = {};
        await Promise.all(
          unknownIds.map(async (uid) => {
            const userSnap = await getDoc(doc(db, "users", uid));
            if (userSnap.exists()) {
              newMembers[uid] =
                userSnap.data().displayName || userSnap.data().email;
            }
          }),
        );
        membersCache.current = { ...membersCache.current, ...newMembers };
        setMembers({ ...membersCache.current });
      }
    });

    return unsubscribe;
  }, [chamaId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      return setError("Please enter a valid amount.");
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, "contributions"), {
        chamaId,
        memberId: currentUser.uid,
        memberName: currentUser.displayName || currentUser.email,
        amount: Number(form.amount),
        note: form.note.trim(),
        createdAt: new Date().toISOString(),
      });
      setForm({ amount: "", note: "" });
      setSuccess("Contribution recorded successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError("Failed to record contribution. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const totalContributions = contributions.reduce(
    (sum, c) => sum + c.amount,
    0,
  );
  const myContributions = contributions
    .filter((c) => c.memberId === currentUser.uid)
    .reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className='min-h-screen bg-warm'>
      <Navbar />

      <main className='max-w-4xl mx-auto px-6 py-10'>
        {/* Back */}
        <Link
          to={`/chama/${chamaId}`}
          className='text-sm font-body text-brand hover:text-primary transition-colors mb-6 inline-flex items-center gap-1'
        >
          &larr; Back to Chama
        </Link>

        <h2 className='text-3xl font-display text-primary font-semibold mt-2 mb-1'>
          Contributions
        </h2>
        <p className='text-brand font-body text-sm mb-8'>
          {chama?.name} · KES{" "}
          {Number(chama?.contributionAmount || 0).toLocaleString()} per{" "}
          {chama?.frequency?.toLowerCase()}
        </p>

        {/* Stats */}
        <div className='grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8'>
          <div className='bg-surface border border-tint rounded-2xl px-5 py-4'>
            <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
              Total Collected
            </p>
            <p className='text-primary font-display font-semibold text-xl'>
              KES {totalContributions.toLocaleString()}
            </p>
          </div>
          <div className='bg-surface border border-tint rounded-2xl px-5 py-4'>
            <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
              My Contributions
            </p>
            <p className='text-primary font-display font-semibold text-xl'>
              KES {myContributions.toLocaleString()}
            </p>
          </div>
          <div className='bg-surface border border-tint rounded-2xl px-5 py-4 col-span-2 sm:col-span-1'>
            <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
              Total Records
            </p>
            <p className='text-primary font-display font-semibold text-xl'>
              {contributions.length}
            </p>
          </div>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          {/* Record Form */}
          <div className='lg:col-span-1'>
            <div className='bg-surface border border-tint rounded-2xl p-6 shadow-sm'>
              <h3 className='text-lg font-display text-primary font-semibold mb-4'>
                Record Contribution
              </h3>

              {error && (
                <div className='mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-body'>
                  {error}
                </div>
              )}
              {success && (
                <div className='mb-4 px-4 py-3 rounded-lg bg-tint/30 border border-midtone text-primary text-sm font-body'>
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className='space-y-4'>
                <div>
                  <label className='block text-sm font-body font-medium text-primary mb-1'>
                    Amount (KES)
                  </label>
                  <input
                    type='number'
                    name='amount'
                    value={form.amount}
                    onChange={handleChange}
                    required
                    min='1'
                    placeholder={chama?.contributionAmount || "0"}
                    className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
                  />
                </div>

                <div>
                  <label className='block text-sm font-body font-medium text-primary mb-1'>
                    Note{" "}
                    <span className='text-midtone font-normal'>(optional)</span>
                  </label>
                  <input
                    type='text'
                    name='note'
                    value={form.note}
                    onChange={handleChange}
                    placeholder='e.g. January contribution'
                    className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
                  />
                </div>

                <button
                  type='submit'
                  disabled={submitting}
                  className='w-full bg-brand hover:bg-primary text-white font-body font-semibold py-3 rounded-xl text-sm transition-colors duration-200 disabled:opacity-50'
                >
                  {submitting ? "Recording..." : "Record Contribution"}
                </button>
              </form>
            </div>
          </div>

          {/* Contributions List */}
          <div className='lg:col-span-2'>
            <div className='bg-surface border border-tint rounded-2xl shadow-sm overflow-hidden'>
              <div className='px-6 py-4 border-b border-tint'>
                <h3 className='text-lg font-display text-primary font-semibold'>
                  All Contributions
                </h3>
              </div>

              {loading ? (
                <div className='px-6 py-10 text-center text-brand font-body text-sm'>
                  Loading contributions...
                </div>
              ) : contributions.length === 0 ? (
                <div className='px-6 py-10 text-center'>
                  <p className='text-4xl mb-3'>💰</p>
                  <p className='text-primary font-display font-semibold mb-1'>
                    No contributions yet
                  </p>
                  <p className='text-brand font-body text-sm'>
                    Be the first to record a contribution.
                  </p>
                </div>
              ) : (
                <ul className='divide-y divide-tint'>
                  {contributions.map((c) => (
                    <li
                      key={c.id}
                      className='px-6 py-4 flex items-center justify-between gap-4'
                    >
                      <div className='flex items-center gap-3'>
                        <div className='w-9 h-9 rounded-full bg-brand/10 border border-tint flex items-center justify-center text-brand font-display font-semibold text-sm'>
                          {(members[c.memberId] || c.memberName)
                            ?.charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className='text-primary font-body font-medium text-sm'>
                            {members[c.memberId] || c.memberName}
                            {c.memberId === currentUser.uid && (
                              <span className='ml-2 text-xs text-accent font-semibold'>
                                (you)
                              </span>
                            )}
                          </p>
                          <p className='text-midtone font-body text-xs'>
                            {c.note || formatDate(c.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className='text-right'>
                        <p className='text-primary font-display font-semibold text-sm'>
                          KES {Number(c.amount).toLocaleString()}
                        </p>
                        <p className='text-midtone font-body text-xs'>
                          {formatDate(c.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const formatDate = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default ContributionsPage;
