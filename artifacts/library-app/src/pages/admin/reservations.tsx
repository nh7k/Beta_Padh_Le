import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bookmark, X, Clock, CheckCircle } from 'lucide-react';
import {
  useListReservations, useCancelReservation, useFulfillReservation,
  getListReservationsQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/hooks/use-toast';

export default function AdminReservations() {
  const [statusFilter, setStatusFilter] = useState('');
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: reservationsData, isLoading } = useListReservations();
  const allReservations = Array.isArray(reservationsData) ? reservationsData : [];
  const reservations = statusFilter ? allReservations.filter(r => r.status === statusFilter) : allReservations;

  const cancelMutation = useCancelReservation({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListReservationsQueryKey() });
        toast({ title: 'Reservation cancelled' });
      },
    },
  });

  const fulfillMutation = useFulfillReservation({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListReservationsQueryKey() });
        toast({ title: 'Reservation fulfilled - book issued' });
      },
      onError: (e: any) => toast({ title: e?.data?.error || 'Failed to fulfill', variant: 'destructive' }),
    },
  });

  const statusColors: Record<string, string> = {
    active: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    fulfilled: 'bg-green-500/20 text-green-400 border-green-500/30',
    cancelled: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    expired: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-heading">Reservations</h1>
          <p className="text-white/50 text-sm mt-1">{reservations.length} total reservations</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {['', 'active', 'fulfilled', 'cancelled', 'expired'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                statusFilter === s
                  ? 'bg-purple-600/30 border border-purple-500/50 text-white'
                  : 'bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10'
              }`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>

        {/* Reservations Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl h-32 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reservations.map((res) => {
              const expiresAt = new Date(res.expiresAt);
              const hoursLeft = Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60));
              const isExpiringSoon = res.status === 'active' && hoursLeft < 6 && hoursLeft > 0;

              return (
                <motion.div
                  key={res.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`glass-card rounded-2xl p-5 border transition-all ${
                    isExpiringSoon ? 'border-yellow-500/30' : 'border-white/5'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                        <Bookmark size={18} className="text-purple-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white line-clamp-1">{res.book?.title || `Book #${res.bookId}`}</div>
                        <div className="text-xs text-white/50 mt-0.5">{res.book?.author}</div>
                        <div className="text-xs text-cyan-400 mt-1">{res.user?.name} · {res.user?.studentId}</div>
                      </div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full border flex-shrink-0 ${statusColors[res.status]}`}>
                      {res.status}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-xs text-white/40 flex items-center gap-1.5">
                      <Clock size={12} />
                      {res.status === 'active' ? (
                        hoursLeft > 0 ? (
                          <span className={isExpiringSoon ? 'text-yellow-400' : ''}>
                            Expires in {hoursLeft}h
                          </span>
                        ) : (
                          <span className="text-red-400">Expired</span>
                        )
                      ) : (
                        <span>{new Date(res.createdAt).toLocaleDateString()}</span>
                      )}
                    </div>
                    {res.status === 'active' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => fulfillMutation.mutate({ id: res.id })}
                          disabled={fulfillMutation.isPending}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 text-xs border border-green-500/30 hover:bg-green-500/30 transition-colors"
                        >
                          <CheckCircle size={12} /> Fulfill
                        </button>
                        <button
                          onClick={() => cancelMutation.mutate({ id: res.id })}
                          disabled={cancelMutation.isPending}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs border border-red-500/30 hover:bg-red-500/30 transition-colors"
                        >
                          <X size={12} /> Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            {reservations.length === 0 && (
              <div className="col-span-2 text-center py-12 text-white/30 text-sm">No reservations found</div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
