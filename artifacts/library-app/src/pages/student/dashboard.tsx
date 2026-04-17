import { motion } from 'framer-motion';
import { BookOpen, Clock, AlertTriangle, Bookmark, TrendingUp } from 'lucide-react';
import { useGetStudentDashboardStats, useGetMyIssues, useGetMyReservations } from '@workspace/api-client-react';
import { PageTransition } from '@/components/ui/page-transition';
import { useAuth } from '@/lib/auth';
import { Link } from 'wouter';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useGetStudentDashboardStats();
  const { data: myIssuesData } = useGetMyIssues();
  const { data: myReservationsData } = useGetMyReservations();
  const allMyIssues = Array.isArray(myIssuesData) ? myIssuesData : [];
  const allMyReservations = Array.isArray(myReservationsData) ? myReservationsData : [];
  const currentIssues = allMyIssues.filter((i: any) => i.status !== 'returned');
  const activeReservations = allMyReservations.filter((r: any) => r.status === 'active');

  const statCards = [
    { icon: BookOpen, label: 'Currently Borrowed', value: data?.activeIssues || 0, color: 'from-purple-500 to-purple-700', accent: 'text-purple-400', bg: 'bg-purple-500/10' },
    { icon: TrendingUp, label: 'Read This Month', value: data?.booksReadThisMonth || 0, color: 'from-yellow-500 to-orange-600', accent: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { icon: AlertTriangle, label: 'Overdue Books', value: data?.overdueCount || 0, color: 'from-red-500 to-red-700', accent: 'text-red-400', bg: 'bg-red-500/10' },
    { icon: Bookmark, label: 'Active Reservations', value: data?.activeReservations || 0, color: 'from-cyan-500 to-cyan-700', accent: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  ];

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-white">
            Welcome back, <span className="gradient-text">{user?.name.split(' ')[0]}</span>
          </h1>
          <p className="text-white/50 mt-1">Here's what's happening with your library account</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-5 border border-white/5"
            >
              <div className={`w-11 h-11 rounded-xl ${card.bg} flex items-center justify-center mb-4`}>
                <card.icon size={20} className={card.accent} />
              </div>
              <div className="text-2xl font-bold text-white font-heading">{isLoading ? '...' : card.value}</div>
              <div className="text-xs text-white/50 mt-1">{card.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Pending Fine Banner */}
        {data && data.pendingFines > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card rounded-2xl p-5 border border-red-500/30 bg-red-500/5 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                <AlertTriangle size={18} className="text-red-400" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Outstanding Fine</div>
                <div className="text-xs text-white/60">You have ₹{data.pendingFines.toFixed(2)} in pending fines</div>
              </div>
            </div>
            <Link href="/fines">
              <button className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/30 transition-colors">
                View Fines
              </button>
            </Link>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Current Books */}
          <div className="glass-card rounded-2xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold font-heading flex items-center gap-2">
                <BookOpen size={18} className="text-cyan-400" />
                My Current Books
              </h2>
              <Link href="/my-books">
                <span className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer">View all</span>
              </Link>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                Array(3).fill(0).map((_, i) => (
                  <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />
                ))
              ) : currentIssues.length > 0 ? (
                currentIssues.slice(0, 4).map((issue) => {
                  const daysLeft = Math.ceil((new Date(issue.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  const isOverdue = daysLeft < 0;
                  const isDueSoon = daysLeft >= 0 && daysLeft <= 3;
                  return (
                    <div key={issue.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                      <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                        <BookOpen size={16} className="text-purple-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white font-medium truncate">{issue.book?.title}</div>
                        <div className="text-xs text-white/40">{issue.book?.author}</div>
                      </div>
                      <div className={`text-xs font-semibold ${isOverdue ? 'text-red-400' : isDueSoon ? 'text-yellow-400' : 'text-white/50'}`}>
                        {isOverdue ? `${Math.abs(daysLeft)}d late` : `${daysLeft}d left`}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10">
                  <BookOpen size={32} className="text-white/20 mx-auto mb-3" />
                  <div className="text-sm text-white/40">No books borrowed currently</div>
                  <Link href="/books">
                    <button className="mt-3 text-xs text-cyan-400 hover:text-cyan-300">Browse catalog</button>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Active Reservations */}
          <div className="glass-card rounded-2xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold font-heading flex items-center gap-2">
                <Bookmark size={18} className="text-purple-400" />
                My Reservations
              </h2>
              <Link href="/reservations">
                <span className="text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer">View all</span>
              </Link>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                Array(2).fill(0).map((_, i) => (
                  <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />
                ))
              ) : activeReservations.length > 0 ? (
                activeReservations.slice(0, 3).map((res) => {
                  const hoursLeft = Math.ceil((new Date(res.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60));
                  return (
                    <div key={res.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                      <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
                        <Bookmark size={16} className="text-cyan-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white font-medium truncate">{res.book?.title}</div>
                        <div className="text-xs text-white/40">{res.book?.author}</div>
                      </div>
                      <div className={`text-xs font-semibold ${hoursLeft < 6 ? 'text-yellow-400' : 'text-cyan-400'}`}>
                        {hoursLeft > 0 ? `${hoursLeft}h left` : 'Expired'}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10">
                  <Bookmark size={32} className="text-white/20 mx-auto mb-3" />
                  <div className="text-sm text-white/40">No active reservations</div>
                  <Link href="/books">
                    <button className="mt-3 text-xs text-cyan-400 hover:text-cyan-300">Browse catalog</button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats summary */}
        <div className="glass-card rounded-2xl p-6 border border-white/5">
          <h2 className="text-lg font-bold font-heading mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-cyan-400" />
            Reading Stats
          </h2>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold gradient-text font-heading">{allMyIssues.length}</div>
              <div className="text-xs text-white/50 mt-1">Total Books Borrowed</div>
            </div>
            <div>
              <div className="text-3xl font-bold gradient-text font-heading">{allMyReservations.length}</div>
              <div className="text-xs text-white/50 mt-1">Total Reservations</div>
            </div>
            <div>
              <div className="text-3xl font-bold gradient-text font-heading">{data?.booksReadThisMonth || 0}</div>
              <div className="text-xs text-white/50 mt-1">Books Read This Month</div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
