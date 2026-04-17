import { useState } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import {
  useListFines, usePayFine, getListFinesQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/hooks/use-toast';

export default function AdminFines() {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: finesData, isLoading } = useListFines();
  const allFines = Array.isArray(finesData) ? finesData : [];
  const fines = statusFilter ? allFines.filter(f => f.status === statusFilter) : allFines;

  const payMutation = usePayFine({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListFinesQueryKey() });
        toast({ title: 'Fine marked as paid' });
      },
    },
  });

  const totalPending = fines.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0);
  const totalPaid = fines.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);

  const statusColors: Record<string, string> = {
    pending: 'bg-red-500/20 text-red-400 border-red-500/30',
    paid: 'bg-green-500/20 text-green-400 border-green-500/30',
    waived: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-heading">Fines Management</h1>
          <p className="text-white/50 text-sm mt-1">Track and collect overdue fines</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="glass-card rounded-2xl p-5 border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                <AlertTriangle size={18} className="text-red-400" />
              </div>
              <div className="text-sm text-white/50">Pending</div>
            </div>
            <div className="text-2xl font-bold text-red-400">₹{totalPending.toFixed(2)}</div>
          </div>
          <div className="glass-card rounded-2xl p-5 border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                <CheckCircle size={18} className="text-green-400" />
              </div>
              <div className="text-sm text-white/50">Collected</div>
            </div>
            <div className="text-2xl font-bold text-green-400">₹{totalPaid.toFixed(2)}</div>
          </div>
          <div className="glass-card rounded-2xl p-5 border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                <DollarSign size={18} className="text-purple-400" />
              </div>
              <div className="text-sm text-white/50">Total Records</div>
            </div>
            <div className="text-2xl font-bold text-white">{fines.length}</div>
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2">
          {['', 'pending', 'paid', 'waived'].map((s) => (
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

        {/* Fines Table */}
        <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-white/10">
              <tr>
                {['Student', 'Book', 'Amount', 'Days Overdue', 'Due Date', 'Status', 'Actions'].map((h) => (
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
                fines.map((fine) => (
                  <tr key={fine.id} className="border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <div className="text-sm text-white">{fine.user?.name || `User #${fine.userId}`}</div>
                      <div className="text-xs text-white/40">{fine.user?.studentId}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-white/80 line-clamp-1">{fine.issue?.book?.title || `Issue #${fine.issueId}`}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className={`text-sm font-bold ${fine.status === 'pending' ? 'text-red-400' : 'text-green-400'}`}>
                        ₹{fine.amount.toFixed(2)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/60">
                      {fine.issue?.dueDate ? Math.ceil((Date.now() - new Date(fine.issue.dueDate).getTime()) / (1000 * 60 * 60 * 24)) : '-'}d
                    </td>
                    <td className="px-4 py-3 text-sm text-white/60">
                      {fine.issue?.dueDate ? new Date(fine.issue.dueDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full border ${statusColors[fine.status]}`}>
                        {fine.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {fine.status === 'pending' && (
                        <button
                          onClick={() => payMutation.mutate({ id: fine.id })}
                          disabled={payMutation.isPending}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 text-xs border border-green-500/30 hover:bg-green-500/30 transition-colors"
                        >
                          <CheckCircle size={12} /> Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {fines.length === 0 && !isLoading && (
            <div className="text-center py-12 text-white/30 text-sm">No fines found</div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
