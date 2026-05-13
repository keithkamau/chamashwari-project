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
  updateDoc,
} from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const LOAN_STATUSES = ["Pending", "Approved", "Rejected", "Repaid"];

const STATUS_STYLES = {
  Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  Approved: "bg-tint/30 text-primary border-midtone",
  Rejected: "bg-red-50 text-red-700 border-red-200",
  Repaid: "bg-surface text-midtone border-tint",
};

const LoansPage = () => {
  const { chamaId } = useParams();
  const { currentUser } = useAuth();
  const [chama, setChama] = useState(null);
  const [loans, setLoans] = useState([]);
  const [members, setMembers] = useState({});
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ amount: "", reason: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const membersCache = useRef({});
  const isAdmin = chama?.adminIds?.includes(currentUser?.uid);

  // Fetch chama and pre-fetch members
  useEffect(() => {
    const fetchChama = async () => {
      const snap = await getDoc(doc(db, "chamas", chamaId));
      if (snap.exists()) {
        const chamaData = { id: snap.id, ...snap.data() };
        setChama(chamaData);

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

  // Real-time loans listener
  useEffect(() => {
    const q = query(
      collection(db, "loans"),
      where("chamaId", "==", chamaId),
      orderBy("createdAt", "desc"),
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setLoans(data);
      setLoading(false);

      // Resolve unknown members
      const unknownIds = [
        ...new Set(
          data
            .map((l) => l.memberId)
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
      return setError("Please enter a valid loan amount.");
    }
    if (!form.reason.trim()) {
      return setError("Please provide a reason for the loan.");
    }

    // Check for existing pending or approved loan
    const hasActiveLoan = loans.some(
      (l) =>
        l.memberId === currentUser.uid &&
        (l.status === "Pending" || l.status === "Approved"),
    );
    if (hasActiveLoan) {
      return setError("You already have an active or pending loan.");
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, "loans"), {
        chamaId,
        memberId: currentUser.uid,
        memberName: currentUser.displayName || currentUser.email,
        amount: Number(form.amount),
        reason: form.reason.trim(),
        status: "Pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setForm({ amount: "", reason: "" });
      setSuccess("Loan request submitted successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error(err);
      setError("Failed to submit loan request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (loanId, newStatus) => {
    try {
      await updateDoc(doc(db, "loans", loanId), {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error("Failed to update loan status:", err);
    }
  };

  const filteredLoans = loans.filter((l) => {
    if (activeTab === "all") return true;
    if (activeTab === "mine") return l.memberId === currentUser.uid;
    return l.status.toLowerCase() === activeTab;
  });

  const totalApproved = loans
    .filter((l) => l.status === "Approved" || l.status === "Repaid")
    .reduce((sum, l) => sum + l.amount, 0);

  const pendingCount = loans.filter((l) => l.status === "Pending").length;

  return (
    <div className='min-h-screen bg-warm'>
      <Navbar />

      <main className='max-w-4xl mx-auto px-6 py-10'>
        {/* Back */}
        <Link
          to={`/chama/${chamaId}`}
          className='text-sm font-body text-brand hover:text-primary transition-colors mb-6 inline-flex items-center gap-1'
        >
          ← Back to Chama
        </Link>

        <h2 className='text-3xl font-display text-primary font-semibold mt-2 mb-1'>
          Loans
        </h2>
        <p className='text-brand font-body text-sm mb-8'>
          {chama?.name} · Request and manage group loans
        </p>

        {/* Stats */}
        <div className='grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8'>
          <div className='bg-surface border border-tint rounded-2xl px-5 py-4'>
            <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
              Total Loaned
            </p>
            <p className='text-primary font-display font-semibold text-xl'>
              KES {totalApproved.toLocaleString()}
            </p>
          </div>
          <div className='bg-surface border border-tint rounded-2xl px-5 py-4'>
            <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
              Pending Requests
            </p>
            <p className='text-primary font-display font-semibold text-xl'>
              {pendingCount}
            </p>
          </div>
          <div className='bg-surface border border-tint rounded-2xl px-5 py-4 col-span-2 sm:col-span-1'>
            <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
              Total Requests
            </p>
            <p className='text-primary font-display font-semibold text-xl'>
              {loans.length}
            </p>
          </div>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          {/* Request Form */}
          <div className='lg:col-span-1'>
            <div className='bg-surface border border-tint rounded-2xl p-6 shadow-sm'>
              <h3 className='text-lg font-display text-primary font-semibold mb-4'>
                Request a Loan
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
                    placeholder='e.g. 5000'
                    className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
                  />
                </div>

                <div>
                  <label className='block text-sm font-body font-medium text-primary mb-1'>
                    Reason
                  </label>
                  <textarea
                    name='reason'
                    value={form.reason}
                    onChange={handleChange}
                    required
                    rows={3}
                    placeholder='Briefly explain why you need this loan'
                    className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition resize-none'
                  />
                </div>

                <button
                  type='submit'
                  disabled={submitting}
                  className='w-full bg-brand hover:bg-primary text-white font-body font-semibold py-3 rounded-xl text-sm transition-colors duration-200 disabled:opacity-50'
                >
                  {submitting ? "Submitting..." : "Submit Request"}
                </button>
              </form>
            </div>
          </div>

          {/* Loans List */}
          <div className='lg:col-span-2'>
            <div className='bg-surface border border-tint rounded-2xl shadow-sm overflow-hidden'>
              {/* Tabs */}
              <div className='px-6 py-4 border-b border-tint flex gap-2 flex-wrap'>
                {[
                  { key: "all", label: "All" },
                  { key: "mine", label: "Mine" },
                  { key: "pending", label: "Pending" },
                  { key: "approved", label: "Approved" },
                  { key: "repaid", label: "Repaid" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`text-xs font-body font-medium px-3 py-1.5 rounded-full border transition-colors duration-200 ${
                      activeTab === tab.key
                        ? "bg-brand text-white border-brand"
                        : "bg-warm text-brand border-tint hover:border-brand"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className='px-6 py-10 text-center text-brand font-body text-sm'>
                  Loading loans...
                </div>
              ) : filteredLoans.length === 0 ? (
                <div className='px-6 py-10 text-center'>
                  <p className='text-4xl mb-3'>🤝</p>
                  <p className='text-primary font-display font-semibold mb-1'>
                    No loans found
                  </p>
                  <p className='text-brand font-body text-sm'>
                    {activeTab === "all"
                      ? "No loan requests have been made yet."
                      : `No ${activeTab} loans found.`}
                  </p>
                </div>
              ) : (
                <ul className='divide-y divide-tint'>
                  {filteredLoans.map((loan) => (
                    <li key={loan.id} className='px-6 py-4'>
                      <div className='flex items-start justify-between gap-4'>
                        <div className='flex items-center gap-3'>
                          <div className='w-9 h-9 rounded-full bg-brand/10 border border-tint flex items-center justify-center text-brand font-display font-semibold text-sm flex-shrink-0'>
                            {(members[loan.memberId] || loan.memberName)
                              ?.charAt(0)
                              .toUpperCase()}
                          </div>
                          <div>
                            <p className='text-primary font-body font-medium text-sm'>
                              {members[loan.memberId] || loan.memberName}
                              {loan.memberId === currentUser.uid && (
                                <span className='ml-2 text-xs text-accent font-semibold'>
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className='text-midtone font-body text-xs mt-0.5'>
                              {loan.reason}
                            </p>
                            <p className='text-midtone font-body text-xs mt-0.5'>
                              {formatDate(loan.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className='text-right flex-shrink-0'>
                          <p className='text-primary font-display font-semibold text-sm mb-1'>
                            KES {Number(loan.amount).toLocaleString()}
                          </p>
                          <span
                            className={`text-xs font-body font-medium px-2 py-0.5 rounded-full border ${
                              STATUS_STYLES[loan.status]
                            }`}
                          >
                            {loan.status}
                          </span>
                        </div>
                      </div>

                      {/* Admin Actions */}
                      {isAdmin && loan.status === "Pending" && (
                        <div className='mt-3 flex gap-2 pl-12'>
                          <button
                            onClick={() =>
                              handleStatusUpdate(loan.id, "Approved")
                            }
                            className='text-xs font-body font-semibold px-3 py-1.5 rounded-lg bg-brand text-white hover:bg-primary transition-colors'
                          >
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              handleStatusUpdate(loan.id, "Rejected")
                            }
                            className='text-xs font-body font-semibold px-3 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors'
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      {isAdmin && loan.status === "Approved" && (
                        <div className='mt-3 flex gap-2 pl-12'>
                          <button
                            onClick={() =>
                              handleStatusUpdate(loan.id, "Repaid")
                            }
                            className='text-xs font-body font-semibold px-3 py-1.5 rounded-lg bg-surface text-primary border border-tint hover:bg-tint/20 transition-colors'
                          >
                            Mark as Repaid
                          </button>
                        </div>
                      )}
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

export default LoansPage;
