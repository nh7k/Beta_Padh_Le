import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, DollarSign, Clock, BookOpen } from 'lucide-react';
import { useListFines, getListFinesQueryKey } from '@workspace/api-client-react';
import { PageTransition } from '@/components/ui/page-transition';
import { useAuth } from '@/lib/auth';

export default function StudentFines() {
  const { user } = useAuth();
  const { data: finesData, isLoading } = useListFines();
  const allFines = Array.isArray(finesData) ? finesData : [];
  const fines = allFines.filter(f => f.userId === user?.id);

  const pendingFines = fines.filter(f => f.status === 'pending');
  const paidFines = fines.filter(f => f.status === 'paid');
  const totalPending = pendingFines.reduce((sum, f) => sum + f.amount, 0);
  const totalPaid = paidFines.reduce((sum, f) => sum + f.amount, 0);

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-heading">My Fines</h1>
          <p className="text-white/50 text-sm mt-1">Fine rate: ₹2 per day overdue</p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div className={`glass-card rounded-2xl p-6 border ${totalPending > 0 ? 'border-red-500/30 bg-red-500/5' : 'border-white/5'}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${totalPending > 0 ? 'bg-red-500/20' : 'bg-white/5'}`}>
                <AlertTriangle size={18} className={totalPending > 0 ? 'text-red-400' : 'text-white/30'} />
              </div>
              <div className="text-sm text-white/60">Amount Due</div>
            </div>
            <div className={`text-3xl font-bold font-heading ${totalPending > 0 ? 'text-red-400' : 'text-white'}`}>
              ₹{totalPending.toFixed(2)}
            </div>
            <div className="text-xs text-white/40 mt-1">{pendingFines.length} pending fine(s)</div>
          </div>

          <div className="glass-card rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                <CheckCircle size={18} className="text-green-400" />
              </div>
              <div className="text-sm text-white/60">Total Paid</div>
            </div>
            <div className="text-3xl font-bold font-heading text-green-400">₹{totalPaid.toFixed(2)}</div>
            <div className="text-xs text-white/40 mt-1">{paidFines.length} paid fine(s)</div>
          </div>
        </div>

        {/* Info Box */}
        {totalPending > 0 && (
          <div className="glass-card rounded-xl p-4 border border-yellow-500/20 bg-yellow-500/5">
            <div className="flex items-start gap-3">
              <AlertTriangle size={16} className="text-yellow-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-yellow-200/70">
                You have outstanding fines. Please visit the library counter or contact your librarian to pay your fines. Unpaid fines may prevent you from borrowing new books.
              </div>
            </div>
          </div>
        )}

        {/* Fine Records */}
        {isLoading ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl h-24 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <h2 className="text-lg font-bold font-heading">Fine History</h2>
            {fines.map((fine) => (
              <motion.div
                key={fine.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`glass-card rounded-2xl p-5 border transition-all ${
                  fine.status === 'pending' ? 'border-red-500/20' : 'border-white/5'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    fine.status === 'pending' ? 'bg-red-500/20' : 'bg-green-500/20'
                  }`}>
                    {fine.status === 'pending' ? (
                      <AlertTriangle size={20} className="text-red-400" />
                    ) : (
                      <CheckCircle size={20} className="text-green-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white line-clamp-1">
                      {fine.issue?.book?.title || `Issue #${fine.issueId}`}
                    </div>
                    <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                      <div className="text-xs text-white/40 flex items-center gap-1">
                        <Clock size={10} />
                        {fine.issue?.dueDate ? Math.max(0, Math.ceil((Date.now() - new Date(fine.issue.dueDate).getTime()) / (1000 * 60 * 60 * 24))) : 0} days overdue
                      </div>
                      {fine.paidAt && (
                        <div className="text-xs text-white/40">
                          Paid: {new Date(fine.paidAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className={`text-xl font-bold font-heading ${fine.status === 'pending' ? 'text-red-400' : 'text-green-400'}`}>
                      ₹{fine.amount.toFixed(2)}
                    </div>
                    <div className={`text-xs mt-1 px-2 py-0.5 rounded-full inline-block ${
                      fine.status === 'pending' ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                    }`}>
                      {fine.status}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            {fines.length === 0 && (
              <div className="text-center py-16">
                <CheckCircle size={48} className="text-green-400/40 mx-auto mb-4" />
                <div className="text-white/40">No fines on your account</div>
                <div className="text-xs text-white/30 mt-2">Keep returning books on time to avoid fines!</div>
              </div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
