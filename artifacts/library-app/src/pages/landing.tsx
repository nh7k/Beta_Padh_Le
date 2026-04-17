import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { Library, BookOpen, Users, TrendingUp, Shield, Zap, Star, ArrowRight } from 'lucide-react';
import { useGetFeaturedBooks, useGetBookCategories } from '@workspace/api-client-react';

export default function Landing() {
  const { data: featured } = useGetFeaturedBooks();
  const { data: categories } = useGetBookCategories();

  const stats = [
    { label: 'Books Available', value: '12,000+', icon: BookOpen },
    { label: 'Active Members', value: '3,500+', icon: Users },
    { label: 'Issues Per Month', value: '2,800+', icon: TrendingUp },
    { label: 'Categories', value: (categories?.categories?.length || 8) + '+', icon: Star },
  ];

  const features = [
    {
      icon: Zap,
      title: 'Instant Book Tracking',
      desc: 'Real-time availability with QR code scanning for seamless check-in and check-out.',
    },
    {
      icon: Shield,
      title: 'Smart Fine Management',
      desc: 'Automated fine calculation, notifications, and easy payment tracking.',
    },
    {
      icon: Users,
      title: 'Role-Based Access',
      desc: 'Separate dashboards for admins and students with tailored features.',
    },
    {
      icon: Star,
      title: 'Smart Reservations',
      desc: '48-hour hold system ensures you never miss a book you want.',
    },
  ];

  return (
    <div className="min-h-screen text-white overflow-x-hidden">
      {/* Hero */}
      <header className="flex items-center justify-between px-8 py-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-400 flex items-center justify-center shadow-[0_0_20px_rgba(102,126,234,0.5)]">
            <Library size={22} />
          </div>
          <span className="text-xl font-bold font-heading">Nexus<span className="gradient-text">LMS</span></span>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/login">
            <button className="px-5 py-2.5 rounded-xl border border-white/20 text-white/80 hover:text-white hover:border-white/40 transition-all font-medium">
              Sign In
            </button>
          </Link>
          <Link href="/register">
            <button className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-semibold hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(102,126,234,0.4)]">
              Get Started
            </button>
          </Link>
        </nav>
      </header>

      <main className="px-8 max-w-7xl mx-auto">
        {/* Hero Section */}
        <section className="pt-24 pb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-white/60 mb-8">
              <Zap size={14} className="text-cyan-400" />
              The next-generation library management system
            </div>
            <h1 className="text-6xl md:text-7xl font-bold font-heading leading-tight mb-6">
              Manage Your Library
              <br />
              <span className="gradient-text">Like Never Before</span>
            </h1>
            <p className="text-xl text-white/60 max-w-2xl mx-auto mb-10">
              A powerful, beautiful platform for universities and colleges. Track books, manage issues, automate fines, and delight your readers.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link href="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white text-lg font-semibold shadow-[0_0_30px_rgba(102,126,234,0.5)] flex items-center gap-2"
                >
                  Start for Free <ArrowRight size={18} />
                </motion.button>
              </Link>
              <Link href="/login">
                <button className="px-8 py-4 rounded-xl border border-white/20 text-white/80 text-lg font-medium hover:border-white/40 hover:text-white transition-all">
                  Sign In
                </button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Stats */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-24">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i, duration: 0.5 }}
              className="glass-card rounded-2xl p-6 text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-white/10 flex items-center justify-center mx-auto mb-4">
                <stat.icon size={22} className="text-cyan-400" />
              </div>
              <div className="text-3xl font-bold font-heading gradient-text mb-1">{stat.value}</div>
              <div className="text-sm text-white/50">{stat.label}</div>
            </motion.div>
          ))}
        </section>

        {/* Features */}
        <section className="mb-24">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold font-heading mb-4">Everything You Need</h2>
            <p className="text-white/50 text-lg">Powerful features designed for modern libraries</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 * i, duration: 0.5 }}
                className="glass-card rounded-2xl p-8 neon-glow transition-all duration-300 border border-white/5"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/30 to-cyan-500/30 border border-white/10 flex items-center justify-center mb-5">
                  <f.icon size={26} className="text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold font-heading mb-3">{f.title}</h3>
                <p className="text-white/60 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Featured Books */}
        {featured && featured.length > 0 && (
          <section className="mb-24">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold font-heading mb-4">Featured Books</h2>
              <p className="text-white/50">Explore our top-rated collection</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featured.slice(0, 4).map((book, i) => (
                <motion.div
                  key={book.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * i }}
                  className="glass-card rounded-xl overflow-hidden border border-white/5 group"
                >
                  <div className="aspect-[3/4] bg-gradient-to-br from-purple-900 to-cyan-900 relative overflow-hidden">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen size={40} className="text-white/30" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-xs text-white/80">{book.ratingAverage.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-sm font-semibold text-white line-clamp-1">{book.title}</div>
                    <div className="text-xs text-white/50 mt-1">{book.author}</div>
                    <div className="text-xs text-cyan-400 mt-2">
                      {book.availableCopies > 0 ? `${book.availableCopies} available` : 'All checked out'}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="mb-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl p-16 border border-white/10 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-cyan-500/10" />
            <div className="relative">
              <h2 className="text-4xl font-bold font-heading mb-4">Ready to Transform Your Library?</h2>
              <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto">Join thousands of students and librarians who love NexusLMS.</p>
              <Link href="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  className="px-10 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white text-lg font-semibold shadow-[0_0_30px_rgba(102,126,234,0.5)]"
                >
                  Get Started Free
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-white/5 py-8 text-center text-white/40 text-sm">
        NexusLMS — Modern Library Management System
      </footer>
    </div>
  );
}
