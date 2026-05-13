import { useEffect, useState } from "react";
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

const MEETING_TYPES = ["Scheduled", "Minutes", "Announcement"];

const TYPE_STYLES = {
  Scheduled: "bg-tint/30 text-primary border-midtone",
  Minutes: "bg-accent/10 text-accent border-accent/30",
  Announcement: "bg-yellow-50 text-yellow-700 border-yellow-200",
};

const MeetingsPage = () => {
  const { chamaId } = useParams();
  const { currentUser } = useAuth();
  const [chama, setChama] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    type: "Scheduled",
    date: "",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const isAdmin = chama?.adminIds?.includes(currentUser?.uid);

  // Fetch chama
  useEffect(() => {
    const fetchChama = async () => {
      const snap = await getDoc(doc(db, "chamas", chamaId));
      if (snap.exists()) setChama({ id: snap.id, ...snap.data() });
    };
    fetchChama();
  }, [chamaId]);

  // Real-time meetings listener
  useEffect(() => {
    const q = query(
      collection(db, "meetings"),
      where("chamaId", "==", chamaId),
      orderBy("createdAt", "desc"),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMeetings(data);
      setLoading(false);
    });

    return unsubscribe;
  }, [chamaId]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Title is required.");
    if (form.type === "Scheduled" && !form.date) {
      return setError("Please select a date for the scheduled meeting.");
    }
    if (!form.description.trim()) return setError("Description is required.");

    setSubmitting(true);
    try {
      await addDoc(collection(db, "meetings"), {
        chamaId,
        title: form.title.trim(),
        type: form.type,
        date: form.date || null,
        description: form.description.trim(),
        createdBy: currentUser.uid,
        createdByName: currentUser.displayName || currentUser.email,
        createdAt: new Date().toISOString(),
      });
      setForm({ title: "", type: "Scheduled", date: "", description: "" });
      setShowForm(false);
    } catch (err) {
      console.error(err);
      setError("Failed to post. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMeetings = meetings.filter((m) => {
    if (activeTab === "all") return true;
    return m.type.toLowerCase() === activeTab;
  });

  const upcomingCount = meetings.filter(
    (m) => m.type === "Scheduled" && m.date && new Date(m.date) >= new Date(),
  ).length;

  return (
    <div className='min-h-screen bg-warm'>
      <Navbar />

      <main className='max-w-3xl mx-auto px-6 py-10'>
        {/* Back */}
        <Link
          to={`/chama/${chamaId}`}
          className='text-sm font-body text-brand hover:text-primary transition-colors mb-6 inline-flex items-center gap-1'
        >
          &larr; Back to Chama
        </Link>

        {/* Header */}
        <div className='flex items-start justify-between gap-4 mt-2 mb-8'>
          <div>
            <h2 className='text-3xl font-display text-primary font-semibold mb-1'>
              Meetings
            </h2>
            <p className='text-brand font-body text-sm'>
              {chama?.name} · Schedules, minutes and announcements
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setShowForm(!showForm)}
              className='shrink-0 bg-brand hover:bg-primary text-white font-body font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors duration-200'
            >
              {showForm ? "Cancel" : "+ Post"}
            </button>
          )}
        </div>

        {/* Stats */}
        <div className='grid grid-cols-3 gap-4 mb-8'>
          <div className='bg-surface border border-tint rounded-2xl px-5 py-4'>
            <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
              Total Posts
            </p>
            <p className='text-primary font-display font-semibold text-xl'>
              {meetings.length}
            </p>
          </div>
          <div className='bg-surface border border-tint rounded-2xl px-5 py-4'>
            <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
              Upcoming
            </p>
            <p className='text-primary font-display font-semibold text-xl'>
              {upcomingCount}
            </p>
          </div>
          <div className='bg-surface border border-tint rounded-2xl px-5 py-4'>
            <p className='text-xs font-body text-midtone uppercase tracking-widest mb-1'>
              Minutes
            </p>
            <p className='text-primary font-display font-semibold text-xl'>
              {meetings.filter((m) => m.type === "Minutes").length}
            </p>
          </div>
        </div>

        {/* Post Form — Admin only */}
        {isAdmin && showForm && (
          <div className='bg-surface border border-tint rounded-2xl p-6 shadow-sm mb-8'>
            <h3 className='text-lg font-display text-primary font-semibold mb-4'>
              New Post
            </h3>

            {error && (
              <div className='mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-body'>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className='space-y-4'>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-body font-medium text-primary mb-1'>
                    Title <span className='text-accent'>*</span>
                  </label>
                  <input
                    type='text'
                    name='title'
                    value={form.title}
                    onChange={handleChange}
                    required
                    placeholder='e.g. January Meeting'
                    className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition'
                  />
                </div>

                <div>
                  <label className='block text-sm font-body font-medium text-primary mb-1'>
                    Type <span className='text-accent'>*</span>
                  </label>
                  <select
                    name='type'
                    value={form.type}
                    onChange={handleChange}
                    className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm focus:outline-none focus:ring-2 focus:ring-brand transition'
                  >
                    {MEETING_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {form.type === "Scheduled" && (
                <div>
                  <label className='block text-sm font-body font-medium text-primary mb-1'>
                    Date <span className='text-accent'>*</span>
                  </label>
                  <input
                    type='datetime-local'
                    name='date'
                    value={form.date}
                    onChange={handleChange}
                    className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm focus:outline-none focus:ring-2 focus:ring-brand transition'
                  />
                </div>
              )}

              <div>
                <label className='block text-sm font-body font-medium text-primary mb-1'>
                  {form.type === "Minutes"
                    ? "Meeting minutes"
                    : form.type === "Announcement"
                      ? "Announcement details"
                      : "Agenda / details"}{" "}
                  <span className='text-accent'>*</span>
                </label>
                <textarea
                  name='description'
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder={
                    form.type === "Minutes"
                      ? "Summarize what was discussed and decided..."
                      : form.type === "Announcement"
                        ? "Write your announcement here..."
                        : "What will be discussed in this meeting?"
                  }
                  className='w-full px-4 py-3 rounded-xl border border-tint bg-warm text-primary font-body text-sm placeholder:text-midtone focus:outline-none focus:ring-2 focus:ring-brand transition resize-none'
                />
              </div>

              <div className='flex gap-3'>
                <button
                  type='button'
                  onClick={() => setShowForm(false)}
                  className='flex-1 border border-tint text-primary font-body font-semibold py-3 rounded-xl text-sm hover:bg-tint/20 transition-colors duration-200'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  disabled={submitting}
                  className='flex-1 bg-brand hover:bg-primary text-white font-body font-semibold py-3 rounded-xl text-sm transition-colors duration-200 disabled:opacity-50'
                >
                  {submitting ? "Posting..." : "Post"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tabs */}
        <div className='flex gap-2 flex-wrap mb-6'>
          {[
            { key: "all", label: "All" },
            { key: "scheduled", label: "Scheduled" },
            { key: "minutes", label: "Minutes" },
            { key: "announcement", label: "Announcements" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`text-xs font-body font-medium px-3 py-1.5 rounded-full border transition-colors duration-200 ${
                activeTab === tab.key
                  ? "bg-brand text-white border-brand"
                  : "bg-surface text-brand border-tint hover:border-brand"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Meetings Feed */}
        {loading ? (
          <div className='text-center py-10 text-brand font-body text-sm'>
            Loading meetings...
          </div>
        ) : filteredMeetings.length === 0 ? (
          <div className='text-center py-16 border-2 border-dashed border-tint rounded-2xl bg-surface'>
            <p className='text-4xl mb-3'>📋</p>
            <p className='text-primary font-display font-semibold mb-1'>
              Nothing here yet
            </p>
            <p className='text-brand font-body text-sm'>
              {isAdmin
                ? "Post a meeting, minutes or announcement above."
                : "Your admin hasn't posted anything yet."}
            </p>
          </div>
        ) : (
          <div className='space-y-4'>
            {filteredMeetings.map((meeting) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const MeetingCard = ({ meeting }) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = meeting.description.length > 200;

  return (
    <div className='bg-surface border border-tint rounded-2xl p-6 hover:border-brand transition-colors duration-200'>
      <div className='flex items-start justify-between gap-4 mb-3'>
        <div className='flex items-center gap-2 flex-wrap'>
          <span
            className={`text-xs font-body font-semibold px-2.5 py-1 rounded-full border ${
              TYPE_STYLES[meeting.type]
            }`}
          >
            {meeting.type}
          </span>
          {meeting.type === "Scheduled" && meeting.date && (
            <span className='text-xs font-body text-midtone'>
              {formatDateTime(meeting.date)}
            </span>
          )}
        </div>
        <span className='text-xs font-body text-midtone shrink-0'>
          {formatDate(meeting.createdAt)}
        </span>
      </div>

      <h4 className='text-primary font-display font-semibold text-lg mb-2'>
        {meeting.title}
      </h4>

      <p className='text-brand font-body text-sm leading-relaxed'>
        {isLong && !expanded
          ? `${meeting.description.substring(0, 200)}...`
          : meeting.description}
      </p>

      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className='mt-2 text-xs font-body font-semibold text-accent hover:underline'
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}

      <p className='text-xs font-body text-midtone mt-4'>
        Posted by {meeting.createdByName}
      </p>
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

const formatDateTime = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default MeetingsPage;
