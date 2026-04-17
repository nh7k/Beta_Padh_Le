import { motion } from 'framer-motion';
import { BookOpen, Users, AlertTriangle, DollarSign, TrendingUp, Clock, Activity } from 'lucide-react';
import { useGetDashboardStats, useGetRecentActivity, useGetOverdueIssues } from '@workspace/api-client-react';
import { PageTransition } from '@/components/ui/page-transition';

function StatCard({ icon: Icon, label, value, color, delay = 0 }: {
  icon: any; label: string; value: string | number; color: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="glass-card rounded-2xl p-6 border border-white/5 hover:border-white/10 transition-all"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="text-3xl font-bold font-heading text-white mb-1">{value}</div>
      <div className="text-sm text-white/50">{label}</div>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: activity } = useGetRecentActivity();
  const { data: overdue } = useGetOverdueIssues();

  const typeColors: Record<string, string> = {
    issue: 'text-cyan-400',
    return: 'text-green-400',
    reservation: 'text-purple-400',
    fine: 'text-red-400',
    registration: 'text-yellow-400',
  };

  const typeIcons: Record<string, any> = {
    issue: BookOpen,
    return: BookOpen,
    reservation: Clock,
    fine: DollarSign,
    registration: Users,
  };

  return (
    <PageTransition>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-heading text-white mb-1">Admin Dashboard</h1>
          <p className="text-white/50">Overview of your library system</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statsLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl p-6 animate-pulse">
                <div className="w-12 h-12 rounded-xl bg-white/5 mb-4" />
                <div className="h-8 bg-white/5 rounded mb-2" />
                <div className="h-4 bg-white/5 rounded w-3/4" />
              </div>
            ))
          ) : (
            <>
              <StatCard icon={BookOpen} label="Total Books" value={stats?.totalBooks || 0} color="bg-gradient-to-br from-purple-500 to-purple-700" delay={0} />
              <StatCard icon={Users} label="Total Users" value={stats?.totalUsers || 0} color="bg-gradient-to-br from-cyan-500 to-cyan-700" delay={0.1} />
              <StatCard icon={Activity} label="Active Issues" value={stats?.activeIssues || 0} color="bg-gradient-to-br from-blue-500 to-blue-700" delay={0.2} />
              <StatCard icon={AlertTriangle} label="Overdue" value={stats?.overdueIssues || 0} color="bg-gradient-to-br from-red-500 to-red-700" delay={0.3} />
            </>
          )}
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={DollarSign} label="Fines Today" value={`₹${(stats?.finesCollectedToday || 0).toFixed(0)}`} color="bg-gradient-to-br from-green-500 to-green-700" delay={0.1} />
          <StatCard icon={TrendingUp} label="Issues This Month" value={stats?.issuesThisMonth || 0} color="bg-gradient-to-br from-yellow-500 to-yellow-700" delay={0.15} />
          <StatCard icon={BookOpen} label="Returns This Month" value={stats?.returnsThisMonth || 0} color="bg-gradient-to-br from-pink-500 to-pink-700" delay={0.2} />
          <StatCard icon={Users} label="New Users (Week)" value={stats?.newRegistrationsThisWeek || 0} color="bg-gradient-to-br from-indigo-500 to-indigo-700" delay={0.25} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="glass-card rounded-2xl p-6 border border-white/5">
            <h2 className="text-lg font-bold font-heading text-white mb-5 flex items-center gap-2">
              <Activity size={18} className="text-cyan-400" />
              Recent Activity
            </h2>
            <div className="space-y-3">
              {activity?.slice(0, 8).map((item) => {
                const Icon = typeIcons[item.type] || Activity;
                return (
                  <div key={item.id} className="flex items-start gap-3 py-2 border-b border-white/5 last:border-0">
                    <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0`}>
                      <Icon size={14} className={typeColors[item.type] || 'text-white/50'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white truncate">{item.description}</div>
                      <div className="text-xs text-white/40 mt-0.5">{item.userName} · {new Date(item.timestamp).toLocaleDateString()}</div>
                    </div>
                  </div>
                );
              })}
              {(!activity || activity.length === 0) && (
                <div className="text-center text-white/40 py-8 text-sm">No recent activity</div>
              )}
            </div>
          </div>

          {/* Overdue Books */}
          <div className="glass-card rounded-2xl p-6 border border-white/5">
            <h2 className="text-lg font-bold font-heading text-white mb-5 flex items-center gap-2">
              <AlertTriangle size={18} className="text-red-400" />
              Overdue Books
              {overdue && overdue.length > 0 && (
                <span className="ml-auto bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded-full border border-red-500/30">
                  {overdue.length}
                </span>
              )}
            </h2>
            <div className="space-y-3">
              {overdue?.slice(0, 6).map((issue) => {
                const daysOverdue = Math.ceil((Date.now() - new Date(issue.dueDate).getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={issue.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                    <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                      <BookOpen size={14} className="text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white truncate">{issue.book?.title || 'Unknown Book'}</div>
                      <div className="text-xs text-white/40">{issue.user?.name}</div>
                    </div>
                    <div className="text-xs text-red-400 font-semibold whitespace-nowrap">{daysOverdue}d late</div>
                  </div>
                );
              })}
              {(!overdue || overdue.length === 0) && (
                <div className="text-center text-white/40 py-8 text-sm">No overdue books</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
