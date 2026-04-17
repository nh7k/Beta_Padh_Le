import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Search, Mail, BookOpen, Shield, GraduationCap } from 'lucide-react';
import { useListUsers } from '@workspace/api-client-react';
import { PageTransition } from '@/components/ui/page-transition';

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const { data: users, isLoading } = useListUsers({ search: search || undefined, role: roleFilter || undefined });

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-heading">Users</h1>
          <p className="text-white/50 text-sm mt-1">{users?.length || 0} registered members</p>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, student ID..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/50 text-sm"
            />
          </div>
          <div className="flex gap-2">
            {['', 'student', 'admin'].map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  roleFilter === r
                    ? 'bg-purple-600/30 border border-purple-500/50 text-white'
                    : 'bg-white/5 border border-white/10 text-white/50 hover:text-white'
                }`}
              >
                {r === '' ? 'All' : r === 'student' ? 'Students' : 'Admins'}
              </button>
            ))}
          </div>
        </div>

        {/* Users Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl p-5 animate-pulse h-40" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users?.map((user, i) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass-card rounded-2xl p-5 border border-white/5 hover:border-white/10 transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/40 to-cyan-500/40 border border-white/10 flex items-center justify-center text-lg font-bold text-white flex-shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white">{user.name}</div>
                    <div className="text-xs text-white/50 flex items-center gap-1 mt-1">
                      <Mail size={10} />
                      <span className="truncate">{user.email}</span>
                    </div>
                    {user.studentId && (
                      <div className="text-xs text-cyan-400 mt-1">{user.studentId}</div>
                    )}
                  </div>
                  <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full flex-shrink-0 ${
                    user.role === 'admin'
                      ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                      : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  }`}>
                    {user.role === 'admin' ? <Shield size={10} /> : <GraduationCap size={10} />}
                    {user.role}
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-2 text-center">
                  <div>
                    <div className="text-lg font-bold text-white">{user.maxBooksAllowed || 3}</div>
                    <div className="text-xs text-white/40">Max Books</div>
                  </div>
                  <div>
                    <div className={`text-lg font-bold ${user.isActive ? 'text-green-400' : 'text-red-400'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </div>
                    <div className="text-xs text-white/40">Status</div>
                  </div>
                </div>

                {user.department && (
                  <div className="mt-3 text-xs text-white/40">
                    {user.department}
                  </div>
                )}

                <div className={`mt-3 flex items-center gap-1.5 text-xs ${user.isActive ? 'text-green-400' : 'text-red-400'}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${user.isActive ? 'bg-green-400' : 'bg-red-400'}`} />
                  {user.isActive ? 'Active' : 'Inactive'}
                </div>
              </motion.div>
            ))}
            {users?.length === 0 && (
              <div className="col-span-3 text-center py-12 text-white/30 text-sm">No users found</div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
