import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { Library, Mail, Lock, User, IdCard, Building2, UserPlus } from 'lucide-react';
import { useRegisterUser } from '@workspace/api-client-react';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student', studentId: '', department: '',
  });
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const mutation = useRegisterUser({
    mutation: {
      onSuccess: (data) => {
        login(data.token, data.user);
        setLocation(data.user.role === 'admin' ? '/admin' : '/dashboard');
      },
      onError: () => {
        toast({ title: 'Registration failed', description: 'Please check your details and try again', variant: 'destructive' });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      data: {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role as 'admin' | 'student',
        studentId: form.role === 'student' ? form.studentId || null : null,
        department: form.department || null,
      },
    });
  };

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/50 transition-all";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-cyan-400 flex items-center justify-center mx-auto mb-5 shadow-[0_0_30px_rgba(102,126,234,0.5)]">
            <Library size={32} />
          </div>
          <h1 className="text-3xl font-bold font-heading mb-2">Create Account</h1>
          <p className="text-white/50">Join NexusLMS today</p>
        </div>

        <div className="glass-card rounded-2xl p-8 border border-white/10">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">I am a</label>
              <div className="grid grid-cols-2 gap-3">
                {['student', 'admin'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setForm({ ...form, role: r })}
                    className={`py-3 rounded-xl border font-medium capitalize transition-all ${
                      form.role === r
                        ? 'bg-purple-600/30 border-purple-500/60 text-white shadow-[0_0_10px_rgba(102,126,234,0.3)]'
                        : 'border-white/10 text-white/50 hover:border-white/20'
                    }`}
                  >
                    {r === 'student' ? 'Student' : 'Librarian'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  required
                  className={inputClass}
                  data-testid="register-name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@university.edu"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min 6 characters"
                  required
                  minLength={6}
                  className={inputClass}
                />
              </div>
            </div>

            {form.role === 'student' && (
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Student ID</label>
                <div className="relative">
                  <IdCard className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                  <input
                    type="text"
                    value={form.studentId}
                    onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                    placeholder="STU-2024-XXX"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Department</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="e.g. Computer Science"
                  className={inputClass}
                />
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={mutation.isPending}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-semibold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(102,126,234,0.4)] hover:opacity-90 disabled:opacity-50"
            >
              {mutation.isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlus size={18} />
                  Create Account
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-5 text-center text-sm text-white/50">
            Already have an account?{' '}
            <Link href="/login" className="text-cyan-400 hover:text-cyan-300 font-medium">Sign in</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
