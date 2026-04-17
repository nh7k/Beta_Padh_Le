import { motion } from 'framer-motion';
import { Bookmark, X, Clock, CheckCircle, BookOpen } from 'lucide-react';
import {
  useListReservations, useCancelReservation, getListReservationsQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'wouter';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';

export default function StudentReservations() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: reservationsData, isLoading } = useListReservations();
  const allReservations = Array.isArray(reservationsData) ? reservationsData : [];
  const reservations = allReservations.filter(r => r.userId === user?.id);

  const cancelMutation = useCancelReservation({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListReservationsQueryKey() });
        toast({ title: 'Reservation cancelled' });
      },
    },
  });

  const statusColors: Record<string, string> = {
    active: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    fulfilled: 'bg-green-500/20 text-green-400 border-green-500/30',
    cancelled: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    expired: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const statusIcons: Record<string, any> = {
    active: Clock,
    fulfilled: CheckCircle,
    cancelled: X,
    expired: X,
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-heading">My Reservations</h1>
          <p className="text-white/50 text-sm mt-1">Books you've reserved with a 48-hour hold</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl h-28 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map((res) => {
              const expiresAt = new Date(res.expiresAt);
              const hoursLeft = Math.ceil((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60));
              const isExpiringSoon = res.status === 'active' && hoursLeft < 6 && hoursLeft > 0;
              const StatusIcon = statusIcons[res.status] || Clock;

              return (
                <motion.div
                  key={res.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`glass-card rounded-2xl p-5 border transition-all ${
                    isExpiringSoon ? 'border-yellow-500/30' : 'border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gradient-to-br from-purple-900 to-slate-900">
                      {res.book?.coverImage ? (
                        <img src={res.book.coverImage} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen size={20} className="text-white/20" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-base font-semibold text-white line-clamp-1">{res.book?.title || `Book #${res.bookId}`}</div>
                      <div className="text-sm text-white/50 mt-0.5">{res.book?.author}</div>
                      <div className="text-xs text-white/30 mt-1">Reserved: {new Date(res.createdAt).toLocaleDateString()}</div>

                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2.5 py-1 rounded-full border flex items-center gap-1 ${statusColors[res.status]}`}>
                          <StatusIcon size={10} />
                          {res.status}
                        </span>
                        {res.status === 'active' && (
                          <span className={`text-xs ${isExpiringSoon ? 'text-yellow-400' : 'text-white/50'}`}>
                            {hoursLeft > 0 ? `Expires in ${hoursLeft}h` : 'Expired'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <Link href={`/books/${res.bookId}`}>
                        <button className="text-xs text-cyan-400 hover:text-cyan-300">View book</button>
                      </Link>
                      {res.status === 'active' && (
                        <button
                          onClick={() => cancelMutation.mutate({ id: res.id })}
                          disabled={cancelMutation.isPending}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 text-red-400 text-xs border border-red-500/30 hover:bg-red-500/30 transition-colors"
                        >
                          <X size={12} /> Cancel
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpiringSoon && (
                    <div className="mt-3 px-3 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-xs text-yellow-400">
                      Your reservation expires soon! Pick up the book within {hoursLeft} hours.
                    </div>
                  )}
                </motion.div>
              );
            })}

            {reservations.length === 0 && (
              <div className="text-center py-16">
                <Bookmark size={48} className="text-white/15 mx-auto mb-4" />
                <div className="text-white/40 mb-4">No reservations yet</div>
                <Link href="/books">
                  <button className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white text-sm font-medium">
                    Browse Books
                  </button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
