import { useState, useEffect } from 'react';
import { getQueues } from '../utils/api';
import { Clock, Users, RefreshCw } from 'lucide-react';

export default function LiveView() {
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const fetchQueues = async () => {
    try {
      const { data } = await getQueues();
      setQueues(data.queues);
      setLastUpdate(new Date());
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueues();
    const interval = setInterval(fetchQueues, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen mesh-bg">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 text-emerald-600 text-sm font-semibold bg-emerald-50 px-4 py-1.5 rounded-full border border-emerald-100 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Queue Display
          </div>
          <h1 className="font-display text-4xl font-bold text-gray-800 mb-2">Queue Status Board</h1>
          <p className="text-gray-500">
            Last updated: {lastUpdate.toLocaleTimeString()} · Auto-refreshes every 8s
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-10 h-10 border-3 border-lavender-300 border-t-lavender-600 rounded-full animate-spin border-4" />
            <p className="text-gray-500">Loading queues...</p>
          </div>
        ) : queues.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🎟️</div>
            <p className="text-gray-600 font-medium text-lg">No active queues at this time</p>
            <p className="text-gray-400 text-sm mt-1">Check back soon</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {queues.map((queue, i) => {
              const waiting = queue.users || [];
              const next = waiting[0];
              const estimated = waiting.length * queue.avgServiceTime;

              return (
                <div
                  key={queue._id}
                  className="card hover:shadow-lg transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  {/* Queue title */}
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="font-display text-xl font-bold text-gray-800">{queue.queueName}</h2>
                      {queue.description && <p className="text-sm text-gray-400">{queue.description}</p>}
                    </div>
                    <span className="badge-active">● Live</span>
                  </div>

                  {/* Now serving */}
                  {next ? (
                    <div className="ticket-gradient rounded-2xl p-5 mb-5 text-white">
                      <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-1">Now Serving</p>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-3xl font-display font-bold">#{next.ticketNumber}</p>
                          <p className="text-white/90 text-sm mt-0.5">{next.user?.name || 'Customer'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white/70 text-xs">Queue</p>
                          <p className="font-semibold">{waiting.length} left</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 mb-5 text-center">
                      <p className="text-emerald-600 font-semibold">✅ Queue is empty — no wait!</p>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="flex gap-4 mb-5 text-sm">
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Users size={14} className="text-lavender-400" />
                      <span>{waiting.length} waiting</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Clock size={14} className="text-lavender-400" />
                      <span>~{estimated} min total wait</span>
                    </div>
                  </div>

                  {/* Queue list */}
                  {waiting.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Up Next</p>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto">
                        {waiting.slice(0, 8).map((entry, idx) => (
                          <div key={entry._id} className={`flex items-center gap-3 px-3 py-2 rounded-xl ${idx === 0 ? 'bg-lavender-50' : 'bg-gray-50'}`}>
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${idx === 0 ? 'ticket-gradient text-white' : 'bg-gray-200 text-gray-500'}`}>
                              {entry.ticketNumber}
                            </div>
                            <span className="text-sm text-gray-600 flex-1">{entry.user?.name || 'Customer'}</span>
                            <span className="text-xs text-gray-400">~{idx * queue.avgServiceTime} min</span>
                          </div>
                        ))}
                        {waiting.length > 8 && (
                          <p className="text-xs text-center text-gray-400 py-1">+{waiting.length - 8} more in queue</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
