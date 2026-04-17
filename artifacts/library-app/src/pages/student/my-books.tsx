import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, RotateCcw, RefreshCw, Clock, CheckCircle } from 'lucide-react';
import {
  useGetMyIssues, useRenewIssue, getGetMyIssuesQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/hooks/use-toast';

export default function MyBooks() {
  const [tab, setTab] = useState<'active' | 'history'>('active');
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: rawIssues, isLoading } = useGetMyIssues();
  const allIssues = Array.isArray(rawIssues) ? rawIssues : [];

  const renewMutation = useRenewIssue({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetMyIssuesQueryKey() });
        toast({ title: 'Book renewed! Due date extended by 14 days.' });
      },
      onError: (e: any) => toast({ title: e?.data?.error || 'Cannot renew book', variant: 'destructive' }),
    },
  });

  const statusColors: Record<string, string> = {
    issued: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    returned: 'bg-green-500/20 text-green-400 border-green-500/30',
    overdue: 'bg-red-500/20 text-red-400 border-red-500/30',
    lost: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  };

  const issues = tab === 'active'
    ? allIssues.filter(i => i.status !== 'returned')
    : allIssues;

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-heading">My Books</h1>
          <p className="text-white/50 text-sm mt-1">Track your borrowed books and reading history</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/10 pb-0">
          {[
            { key: 'active', label: 'Currently Borrowed' },
            { key: 'history', label: 'All History' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as any)}
              className={`px-5 py-2.5 text-sm font-medium transition-all relative ${
                tab === t.key ? 'text-white' : 'text-white/50 hover:text-white/80'
              }`}
            >
              {t.label}
              {tab === t.key && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500 to-cyan-500"
                />
              )}
            </button>
          ))}
        </div>

        {/* Books */}
        {isLoading ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl h-24 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {issues?.map((issue) => {
              const daysLeft = Math.ceil((new Date(issue.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              const isOverdue = issue.status !== 'returned' && daysLeft < 0;
              const canRenew = issue.status !== 'returned' && issue.renewalCount < issue.maxRenewals;

              return (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-card rounded-2xl p-5 border border-white/5 flex items-center gap-4"
                >
                  <div className="w-14 h-20 rounded-lg bg-gradient-to-br from-purple-900 to-slate-900 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {issue.book?.coverImage ? (
                      <img src={issue.book.coverImage} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <BookOpen size={20} className="text-white/30" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-base font-semibold text-white line-clamp-1">{issue.book?.title || `Book #${issue.bookId}`}</div>
                    <div className="text-sm text-white/50 mt-0.5">{issue.book?.author}</div>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="text-xs text-white/40 flex items-center gap-1.5">
                        <Clock size={12} />
                        Issued: {new Date(issue.issueDate).toLocaleDateString()}
                      </div>
                      {issue.status !== 'returned' && (
                        <div className={`text-xs font-semibold ${isOverdue ? 'text-red-400' : daysLeft <= 3 ? 'text-yellow-400' : 'text-white/60'}`}>
                          {isOverdue ? `${Math.abs(daysLeft)} days overdue` : `Due in ${daysLeft} days`}
                        </div>
                      )}
                    </div>
                    {issue.status !== 'returned' && (
                      <div className="text-xs text-white/40 mt-1">
                        Renewals: {issue.renewalCount}/{issue.maxRenewals}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`text-xs px-2.5 py-1 rounded-full border ${statusColors[issue.status] || statusColors.issued}`}>
                      {issue.status}
                    </span>
                    {canRenew && (
                      <button
                        onClick={() => renewMutation.mutate({ id: issue.id })}
                        disabled={renewMutation.isPending}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-500/20 text-purple-400 text-xs border border-purple-500/30 hover:bg-purple-500/30 transition-colors"
                      >
                        <RefreshCw size={12} /> Renew
                      </button>
                    )}
                    {issue.status === 'returned' && (
                      <CheckCircle size={18} className="text-green-400" />
                    )}
                  </div>
                </motion.div>
              );
            })}
            {(!issues || issues.length === 0) && (
              <div className="text-center py-16">
                <BookOpen size={48} className="text-white/15 mx-auto mb-4" />
                <div className="text-white/40 text-sm">
                  {tab === 'active' ? 'No books currently borrowed' : 'No borrowing history yet'}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
