import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import contributionIcon from "../assets/contribution-icon.png";
import loanIcon from "../assets/loan-icon.png";
import meetingIcon from "../assets/meeting-icon.png";

const ChamaDetailPage = () => {
  const { chamaId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [chama, setChama] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = chama?.adminIds?.includes(currentUser?.uid);

  useEffect(() => {
    const fetchChama = async () => {
      try {
        const ref = doc(db, "chamas", chamaId);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          navigate("/dashboard");
          return;
        }
        setChama({ id: snap.id, ...snap.data() });
      } catch (err) {
        console.error(err);
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };
    fetchChama();
  }, [chamaId, navigate]);

  if (loading) {
    return (
      <div className='min-h-screen bg-warm'>
        <Navbar />
        <div className='flex items-center justify-center py-20'>
          <p className='text-brand font-body text-sm'>Loading chama...</p>
        </div>
      </div>
    );
  }

  const quickLinks = [
    {
      label: "Contributions",
      description: "Record and track member contributions",
      path: `/chama/${chamaId}/contributions`,
      icon: `${contributionIcon}`,
    },
    {
      label: "Loans",
      description: "Manage loan requests and repayments",
      path: `/chama/${chamaId}/loans`,
      icon: `${loanIcon}`,
    },
    {
      label: "Meetings",
      description: "View minutes, schedules and announcements",
      path: `/chama/${chamaId}/meetings`,
      icon: `${meetingIcon}`,
    },
  ];

  return (
    <div className='min-h-screen bg-warm'>
      <Navbar />

      <main className='max-w-6xl mx-auto px-6 py-10'>
        {/* Back */}
        <Link
          to='/dashboard'
          className='text-sm font-body text-brand hover:text-primary transition-colors mb-6 inline-flex items-center gap-1'
        >
          &larr; Back to Dashboard
        </Link>

        {/* Header */}
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-2 mb-8'>
          <div className='flex items-center gap-4'>
            <div className='w-14 h-14 rounded-2xl bg-brand flex items-center justify-center text-white font-display font-bold text-2xl shadow-sm'>
              {chama.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className='text-3xl font-display text-primary font-semibold'>
                {chama.name}
              </h2>
              <p className='text-brand font-body text-sm mt-0.5'>
                {chama.description || "No description provided."}
              </p>
            </div>
          </div>

          {isAdmin && (
            <span className='self-start sm:self-auto text-xs font-body font-semibold bg-accent/10 text-accent border border-accent/30 px-3 py-1 rounded-full'>
              Admin
            </span>
          )}
        </div>

        {/* Stats Row */}
        <div className='grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10'>
          <StatCard label='Members' value={chama.memberIds?.length || 0} />
          <StatCard
            label='Contribution'
            value={`KES ${Number(chama.contributionAmount).toLocaleString()}`}
          />
          <StatCard label='Frequency' value={chama.frequency} />
          <StatCard
            label='Invite Code'
            value={chama.inviteCode}
            mono
            copyable
          />
        </div>

        {/* Quick Links */}
        <h3 className='text-lg font-display text-primary font-semibold mb-4'>
          Manage
        </h3>
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-5'>
          {quickLinks.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className='bg-surface border border-tint rounded-2xl p-6 text-left hover:shadow-md hover:border-brand transition-all duration-200 group'
            >
              <img
                src={item.icon}
                alt={item.label}
                className=' mb-3 block w-20 h-20 mx-auto group-hover:scale-105 transition-transform duration-200'
              />
              <h4 className='text-primary font-display font-semibold text-lg mb-1 group-hover:text-brand transition-colors'>
                {item.label}
              </h4>
              <p className='text-brand font-body text-sm'>{item.description}</p>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ label, value, mono, copyable }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className='bg-surface border border-tint rounded-2xl px-5 py-4'>
      <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
        {label}
      </p>
      <div className='flex items-center justify-between gap-2'>
        <p
          className={`text-primary font-semibold text-lg ${mono ? "font-mono tracking-widest" : "font-display"}`}
        >
          {value}
        </p>
        {copyable && (
          <button
            onClick={handleCopy}
            className='text-xs font-body text-brand hover:text-accent transition-colors'
          >
            {copied ? "Copied!" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );
};

export default ChamaDetailPage;
