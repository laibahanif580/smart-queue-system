import { useState, useEffect, useCallback } from 'react';
import { getQueues, createQueue, callNextUser, removeUser, toggleQueue, deleteQueue } from '../utils/api';
import toast from 'react-hot-toast';
import {
  Plus, Users, ChevronRight, Trash2, ToggleLeft, ToggleRight,
  Bell, UserX, Clock, RefreshCw, X
} from 'lucide-react';

function CreateQueueModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ queueName: '', description: '', avgServiceTime: 5 });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onCreate(form);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fade-in">
      <div className="card w-full max-w-md shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold text-gray-800">Create New Queue</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Queue Name *</label>
            <input
              type="text"
              value={form.queueName}
              onChange={(e) => setForm({ ...form, queueName: e.target.value })}
              className="input-field"
              placeholder="e.g. Barber Shop Queue"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
              placeholder="Optional description"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Avg. Service Time (min)</label>
            <input
              type="number"
              value={form.avgServiceTime}
              onChange={(e) => setForm({ ...form, avgServiceTime: Number(e.target.value) })}
              className="input-field"
              min="1"
              max="60"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
              {loading ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><Plus size={16} /> Create</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function QueuePanel({ queue, onCallNext, onRemoveUser, onToggle, onDelete, loadingActions }) {
  const waitingUsers = queue.users || [];

  return (
    <div className="card flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-800 text-lg">{queue.queueName}</h3>
            <span className={queue.isActive ? 'badge-active' : 'badge bg-gray-100 text-gray-500 border-gray-200'}>
              {queue.isActive ? '● Active' : '○ Paused'}
            </span>
          </div>
          {queue.description && <p className="text-sm text-gray-400 mt-0.5">{queue.description}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggle(queue._id)}
            disabled={loadingActions[queue._id]}
            className="text-lavender-500 hover:text-lavender-700 transition-colors p-1"
            title={queue.isActive ? 'Pause queue' : 'Activate queue'}
          >
            {queue.isActive ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
          </button>
          <button
            onClick={() => onDelete(queue._id)}
            disabled={loadingActions[queue._id]}
            className="text-red-300 hover:text-red-500 transition-colors p-1"
            title="Delete queue"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="flex gap-4 text-sm">
        <div className="flex items-center gap-1.5 text-gray-500">
          <Users size={14} className="text-lavender-400" />
          <span>{waitingUsers.length} waiting</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-500">
          <Clock size={14} className="text-lavender-400" />
          <span>~{queue.avgServiceTime} min/person</span>
        </div>
        {waitingUsers.length > 0 && (
          <div className="flex items-center gap-1.5 text-gray-500">
            <Clock size={14} className="text-amber-400" />
            <span>Total: ~{(waitingUsers.length) * queue.avgServiceTime} min</span>
          </div>
        )}
      </div>

      {/* Call Next Button */}
      <button
        onClick={() => onCallNext(queue._id)}
        disabled={waitingUsers.length === 0 || loadingActions[queue._id]}
        className="btn-primary flex items-center gap-2 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loadingActions[queue._id] ? (
          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <><Bell size={16} /> Call Next Person</>
        )}
      </button>

      {/* Queue list */}
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Queue ({waitingUsers.length})</p>
        {waitingUsers.length === 0 ? (
          <div className="text-center py-6 text-gray-400 text-sm">
            <div className="text-3xl mb-2">🎉</div>
            Queue is empty
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {waitingUsers.map((entry, idx) => (
              <div
                key={entry._id}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  idx === 0 ? 'bg-lavender-50 border-lavender-200' : 'bg-gray-50 border-gray-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                    idx === 0 ? 'ticket-gradient text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    #{entry.ticketNumber}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      {entry.user?.name || 'Unknown'}
                      {idx === 0 && <span className="ml-2 text-xs text-lavender-500 font-semibold">NEXT</span>}
                    </p>
                    <p className="text-xs text-gray-400">{entry.user?.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => onRemoveUser(queue._id, entry._id)}
                  className="text-gray-300 hover:text-red-500 transition-colors p-1"
                  title="Remove from queue"
                >
                  <UserX size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingActions, setLoadingActions] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const setAction = (id, val) => setLoadingActions((p) => ({ ...p, [id]: val }));

  const fetchQueues = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const { data } = await getQueues();
      setQueues(data.queues);
    } catch {
      if (!silent) toast.error('Failed to load queues');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchQueues();
    const interval = setInterval(() => fetchQueues(true), 10000);
    return () => clearInterval(interval);
  }, [fetchQueues]);

  const handleCreate = async (form) => {
    try {
      await createQueue(form);
      toast.success('Queue created!');
      fetchQueues(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create queue');
      throw err;
    }
  };

  const handleCallNext = async (queueId) => {
    setAction(queueId, true);
    try {
      const { data } = await callNextUser(queueId);
      toast.success(data.message, { duration: 4000, icon: '🔔' });
      fetchQueues(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to call next user');
    } finally {
      setAction(queueId, false);
    }
  };

  const handleRemoveUser = async (queueId, entryId) => {
    try {
      await removeUser(queueId, entryId);
      toast.success('User removed');
      fetchQueues(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove user');
    }
  };

  const handleToggle = async (id) => {
    setAction(id, true);
    try {
      const { data } = await toggleQueue(id);
      toast.success(data.message);
      fetchQueues(true);
    } catch {
      toast.error('Failed to toggle queue');
    } finally {
      setAction(id, false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this queue? This cannot be undone.')) return;
    setAction(id, true);
    try {
      await deleteQueue(id);
      toast.success('Queue deleted');
      fetchQueues(true);
    } catch {
      toast.error('Failed to delete queue');
    } finally {
      setAction(id, false);
    }
  };

  const totalWaiting = queues.reduce((a, q) => a + (q.totalWaiting || 0), 0);

  return (
    <div className="min-h-screen mesh-bg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="animate-fade-in">
            <h1 className="font-display text-3xl font-bold text-gray-800">Admin Panel</h1>
            <p className="text-gray-500 mt-1">Manage your queues and customers</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => fetchQueues(true)} disabled={refreshing} className="btn-secondary flex items-center gap-2 text-sm py-2 px-4">
              <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
            </button>
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={16} /> New Queue
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Queues', value: queues.length },
            { label: 'Active Queues', value: queues.filter((q) => q.isActive).length },
            { label: 'Total Waiting', value: totalWaiting },
          ].map(({ label, value }) => (
            <div key={label} className="card text-center animate-slide-up">
              <div className="text-2xl font-bold text-gradient">{value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* Queues grid */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2].map((i) => <div key={i} className="card h-72 animate-pulse bg-lavender-50" />)}
          </div>
        ) : queues.length === 0 ? (
          <div className="card text-center py-20">
            <div className="text-5xl mb-4">🎛️</div>
            <p className="font-semibold text-gray-700 text-lg">No queues yet</p>
            <p className="text-sm text-gray-400 mt-1 mb-6">Create your first queue to get started</p>
            <button onClick={() => setShowModal(true)} className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} /> Create Queue
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {queues.map((q) => (
              <QueuePanel
                key={q._id}
                queue={q}
                onCallNext={handleCallNext}
                onRemoveUser={handleRemoveUser}
                onToggle={handleToggle}
                onDelete={handleDelete}
                loadingActions={loadingActions}
              />
            ))}
          </div>
        )}
      </div>

      {showModal && <CreateQueueModal onClose={() => setShowModal(false)} onCreate={handleCreate} />}
    </div>
  );
}
