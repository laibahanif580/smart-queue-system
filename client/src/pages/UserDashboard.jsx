import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getQueues, joinQueue, leaveQueue, getMyStatus } from '../utils/api';
import toast from 'react-hot-toast';
import { Clock, Users, Plus, LogOut, RefreshCw, Ticket } from 'lucide-react';

function QueueCard({ queue, onJoin, onLeave, myStatus, loadingId }) {
  const isInThisQueue = myStatus[queue._id]?.inQueue;
  const status = myStatus[queue._id];

  return (
    <div className="card hover:shadow-lg hover:border-lavender-200 transition-all duration-200 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-800 text-lg">{queue.queueName}</h3>
          {queue.description && <p className="text-sm text-gray-500 mt-0.5">{queue.description}</p>}
        </div>
        <span className="badge-active">● Active</span>
      </div>

      <div className="flex gap-4 text-sm text-gray-500">
        <div className="flex items-center gap-1.5">
          <Users size={14} className="text-lavender-400" />
          <span>{queue.totalWaiting} waiting</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={14} className="text-lavender-400" />
          <span>~{queue.avgServiceTime} min/person</span>
        </div>
      </div>

      {isInThisQueue && status && (
        <div className="bg-lavender-50 rounded-xl p-4 border border-lavender-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 ticket-gradient rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
              #{status.ticketNumber}
            </div>
            <div>
              <p className="font-semibold text-gray-800">Position #{status.position}</p>
              <p className="text-sm text-lavender-600">
                ~{status.estimatedWait === 0 ? 'You\'re next!' : `${status.estimatedWait} min wait`}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        {isInThisQueue ? (
          <button
            onClick={() => onLeave(queue._id)}
            disabled={loadingId === queue._id}
            className="btn-danger flex items-center gap-1.5 flex-1 justify-center"
          >
            {loadingId === queue._id ? (
              <span className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
            ) : <><LogOut size={14} /> Leave Queue</>}
          </button>
        ) : (
          <button
            onClick={() => onJoin(queue._id)}
            disabled={loadingId === queue._id}
            className="btn-primary flex items-center gap-1.5 flex-1 justify-center"
          >
            {loadingId === queue._id ? (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : <><Plus size={14} /> Join Queue</>}
          </button>
        )}
      </div>
    </div>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();
  const [queues, setQueues] = useState([]);
  const [myStatus, setMyStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingId, setLoadingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchQueues = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const { data } = await getQueues();
      setQueues(data.queues);

      // Get status for each queue
      const statusMap = {};
      await Promise.all(
        data.queues.map(async (q) => {
          try {
            const { data: s } = await getMyStatus(q._id);
            statusMap[q._id] = s;
          } catch {}
        })
      );
      setMyStatus(statusMap);
    } catch (err) {
      if (!silent) toast.error('Failed to load queues');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchQueues();
    const interval = setInterval(() => fetchQueues(true), 15000);
    return () => clearInterval(interval);
  }, [fetchQueues]);

  const handleJoin = async (queueId) => {
    setLoadingId(queueId);
    try {
      const { data } = await joinQueue(queueId);
      toast.success(`🎟️ Ticket #${data.ticketNumber} — You're #${data.position} in line!`);
      fetchQueues(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join queue');
    } finally {
      setLoadingId(null);
    }
  };

  const handleLeave = async (queueId) => {
    setLoadingId(queueId);
    try {
      await leaveQueue(queueId);
      toast.success('You left the queue');
      fetchQueues(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to leave queue');
    } finally {
      setLoadingId(null);
    }
  };

  const inQueues = Object.values(myStatus).filter((s) => s?.inQueue).length;

  return (
    <div className="min-h-screen mesh-bg">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="animate-fade-in">
            <h1 className="font-display text-3xl font-bold text-gray-800">
              Hello, {user.name.split(' ')[0]} 👋
            </h1>
            <p className="text-gray-500 mt-1">
              {inQueues > 0 ? `You're in ${inQueues} queue${inQueues > 1 ? 's' : ''}` : 'Browse and join a queue below'}
            </p>
          </div>
          <button
            onClick={() => fetchQueues(true)}
            disabled={refreshing}
            className="btn-secondary flex items-center gap-2 text-sm py-2 px-4"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Stats */}
        {inQueues > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Queues Joined', value: inQueues, icon: Ticket },
              { label: 'Avg Wait', value: `${Object.values(myStatus).filter(s => s?.inQueue).reduce((a, s) => a + (s?.estimatedWait || 0), 0)} min`, icon: Clock },
              { label: 'Best Position', value: `#${Math.min(...Object.values(myStatus).filter(s => s?.inQueue).map(s => s?.position || 99))}`, icon: Users },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="card text-center animate-slide-up">
                <Icon size={20} className="text-lavender-400 mx-auto mb-2" />
                <div className="text-xl font-bold text-gray-800">{value}</div>
                <div className="text-xs text-gray-500">{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Queues */}
        <div>
          <h2 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Available Queues
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card h-48 animate-pulse bg-lavender-50" />
              ))}
            </div>
          ) : queues.length === 0 ? (
            <div className="card text-center py-16">
              <div className="text-5xl mb-4">🎟️</div>
              <p className="text-gray-600 font-medium">No active queues right now</p>
              <p className="text-sm text-gray-400 mt-1">Check back later or ask an admin to create one</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {queues.map((q) => (
                <QueueCard
                  key={q._id}
                  queue={q}
                  myStatus={myStatus}
                  onJoin={handleJoin}
                  onLeave={handleLeave}
                  loadingId={loadingId}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
