import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const DashboardPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [chamas, setChamas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChamas = async () => {
      try {
        const q = query(
          collection(db, "chamas"),
          where("memberIds", "array-contains", currentUser.uid),
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setChamas(data);
      } catch (err) {
        console.error("Error fetching chamas:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChamas();
  }, [currentUser]);

  return (
    <div className='min-h-screen bg-warm'>
      <Navbar />

      <main className='max-w-6xl mx-auto px-6 py-10'>
        {/* Header */}
        <div className='mb-8'>
          <h2 className='text-3xl font-display text-primary font-semibold'>
            Good to see you,{" "}
            {currentUser?.displayName?.split(" ")[0] || "there"}
          </h2>
          <p className='text-brand font-body text-sm mt-1'>
            Manage your chamas, contributions and loans all in one place.
          </p>
        </div>

        {/* Actions */}
        <div className='flex flex-wrap gap-3 mb-10'>
          <button
            onClick={() => navigate("/chama/create")}
            className='bg-brand hover:bg-primary text-white font-body font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors duration-200'
          >
            + Create Chama
          </button>
          <button
            onClick={() => navigate("/chama/join")}
            className='border border-brand text-brand hover:bg-tint/30 font-body font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors duration-200'
          >
            Join via Invite Code
          </button>
        </div>

        {/* Chama List */}
        {loading ? (
          <div className='text-brand font-body text-sm'>
            Loading your chamas...
          </div>
        ) : chamas.length === 0 ? (
          <EmptyState onCreateClick={() => navigate("/chama/create")} />
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
            {chamas.map((chama) => (
              <ChamaCard
                key={chama.id}
                chama={chama}
                onClick={() => navigate(`/chama/${chama.id}`)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const ChamaCard = ({ chama, onClick }) => (
  <div
    onClick={onClick}
    className='bg-surface border border-tint rounded-2xl p-6 cursor-pointer hover:shadow-md hover:border-brand transition-all duration-200'
  >
    <div className='flex items-center justify-between mb-4'>
      <div className='w-10 h-10 rounded-xl bg-brand flex items-center justify-center text-white font-display font-semibold text-lg'>
        {chama.name?.charAt(0).toUpperCase()}
      </div>
      <span className='text-xs font-body text-midtone bg-tint/40 px-2 py-1 rounded-full'>
        {chama.memberIds?.length || 0} members
      </span>
    </div>
    <h3 className='text-primary font-display font-semibold text-lg mb-1'>
      {chama.name}
    </h3>
    <p className='text-brand font-body text-sm line-clamp-2'>
      {chama.description || "No description provided."}
    </p>
    <div className='mt-4 pt-4 border-t border-tint flex items-center justify-between'>
      <span className='text-xs font-body text-midtone'>
        KES {chama.contributionAmount?.toLocaleString() || "0"} / cycle
      </span>
      <span className='text-xs font-body text-accent font-medium'>View →</span>
    </div>
  </div>
);

const EmptyState = ({ onCreateClick }) => (
  <div className='text-center py-20 border-2 border-dashed border-tint rounded-2xl bg-surface'>
    <div className='text-5xl mb-4'>🚫</div>
    <h3 className='text-primary font-display text-xl font-semibold mb-2'>
      No chamas yet
    </h3>
    <p className='text-brand font-body text-sm mb-6'>
      Create a new chama or join one using an invite code.
    </p>
    <button
      onClick={onCreateClick}
      className='bg-brand hover:bg-primary text-white font-body font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors duration-200'
    >
      + Create your first Chama
    </button>
  </div>
);

export default DashboardPage;
