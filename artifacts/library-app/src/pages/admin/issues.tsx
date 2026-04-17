import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, RotateCcw, X, Search } from 'lucide-react';
import {
  useListIssues, useCreateIssue, useReturnBook, useListUsers, useListBooks,
  getListIssuesQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/hooks/use-toast';

export default function AdminIssues() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showIssue, setShowIssue] = useState(false);
  const [issueForm, setIssueForm] = useState({ bookId: '', userId: '' });
  const [bookSearch, setBookSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const qc = useQueryClient();
  const { toast } = useToast();

  const params = { status: statusFilter || undefined, page: String(page), limit: '15' };
  const { data, isLoading } = useListIssues(params, { query: { queryKey: getListIssuesQueryKey(params) } });
  const { data: booksData } = useListBooks({ search: bookSearch || undefined, limit: '10' });
  const { data: users } = useListUsers({ search: userSearch || undefined });

  const issueMutation = useCreateIssue({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListIssuesQueryKey() });
        setShowIssue(false);
        setIssueForm({ bookId: '', userId: '' });
        toast({ title: 'Book issued successfully' });
      },
      onError: (e: any) => toast({ title: e?.data?.error || 'Failed to issue book', variant: 'destructive' }),
    },
  });

  const returnMutation = useReturnBook({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListIssuesQueryKey() });
        toast({ title: 'Book returned' });
      },
      onError: (e: any) => toast({ title: e?.data?.error || 'Failed to return', variant: 'destructive' }),
    },
  });

  const statusColors: Record<string, string> = {
    issued: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    returned: 'bg-green-500/20 text-green-400 border border-green-500/30',
    overdue: 'bg-red-500/20 text-red-400 border border-red-500/30',
    lost: 'bg-gray-500/20 text-gray-400 border border-gray-500/30',
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-heading">Issues</h1>
            <p className="text-white/50 text-sm mt-1">{data?.total || 0} total records</p>
          </div>
          <button
            onClick={() => setShowIssue(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white text-sm font-medium"
          >
            <Plus size={16} /> Issue Book
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          {['', 'issued', 'returned', 'overdue', 'lost'].map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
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

        {/* Issues Table */}
        <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-white/10">
              <tr>
                {['Book', 'Student', 'Issue Date', 'Due Date', 'Status', 'Renewals', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(7).fill(0).map((_, j) => (
                      <td key={j} className="px-4 py-4">
                        <div className="h-4 bg-white/5 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                data?.issues.map((issue) => {
                  const isOverdue = issue.status !== 'returned' && new Date(issue.dueDate) < new Date();
                  return (
                    <tr key={issue.id} className="border-b border-white/5 last:border-0 hover:bg-white/2">
                      <td className="px-4 py-3">
                        <div className="text-sm text-white font-medium line-clamp-1">{issue.book?.title || `Book #${issue.bookId}`}</div>
                        <div className="text-xs text-white/40">{issue.book?.author}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm text-white">{issue.user?.name || `User #${issue.userId}`}</div>
                        <div className="text-xs text-white/40">{issue.user?.studentId}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-white/60">
                        {new Date(issue.issueDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className={`text-sm ${isOverdue && issue.status !== 'returned' ? 'text-red-400 font-semibold' : 'text-white/60'}`}>
                          {new Date(issue.dueDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full ${statusColors[issue.status] || statusColors.issued}`}>
                          {issue.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-white/60">{issue.renewalCount}/{issue.maxRenewals}</td>
                      <td className="px-4 py-3">
                        {issue.status !== 'returned' && (
                          <button
                            onClick={() => returnMutation.mutate({ id: issue.id, data: {} })}
                            disabled={returnMutation.isPending}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 text-xs border border-green-500/30 hover:bg-green-500/30 transition-colors"
                          >
                            <RotateCcw size={12} /> Return
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          {(!data?.issues || data.issues.length === 0) && !isLoading && (
            <div className="text-center py-12 text-white/30 text-sm">No issues found</div>
          )}
        </div>
      </div>

      {/* Issue Book Modal */}
      {showIssue && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowIssue(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl p-6 w-full max-w-md border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold font-heading">Issue a Book</h2>
              <button onClick={() => setShowIssue(false)} className="text-white/40 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); issueMutation.mutate({ data: { bookId: Number(issueForm.bookId), userId: Number(issueForm.userId) } }); }} className="space-y-4">
              <div>
                <label className="text-xs text-white/60 mb-2 block">Search Book</label>
                <input
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  placeholder="Search books..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/50 text-sm mb-2"
                />
                <select
                  value={issueForm.bookId}
                  onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-cyan-400/50 text-sm"
                >
                  <option value="">Select a book</option>
                  {booksData?.books.filter(b => b.availableCopies > 0).map((b) => (
                    <option key={b.id} value={b.id}>{b.title} ({b.availableCopies} avail.)</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/60 mb-2 block">Search Student</label>
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search students..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/50 text-sm mb-2"
                />
                <select
                  value={issueForm.userId}
                  onChange={(e) => setIssueForm({ ...issueForm, userId: e.target.value })}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-cyan-400/50 text-sm"
                >
                  <option value="">Select a student</option>
                  {users?.filter(u => u.role === 'student').map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.studentId || u.email})</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={issueMutation.isPending}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-medium disabled:opacity-50"
              >
                {issueMutation.isPending ? 'Issuing...' : 'Issue Book (14-day loan)'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </PageTransition>
  );
}
