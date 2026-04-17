import { useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { BookOpen, Search, Star, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { useListBooks, useGetBookCategories } from '@workspace/api-client-react';
import { PageTransition } from '@/components/ui/page-transition';

export default function BooksPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [availability, setAvailability] = useState('');
  const [page, setPage] = useState(1);

  const params = {
    search: search || undefined,
    category: category || undefined,
    availability: availability || undefined,
    page: String(page),
    limit: '16',
  };
  const { data, isLoading } = useListBooks(params);
  const { data: cats } = useGetBookCategories();

  return (
    <PageTransition>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold font-heading">Browse Books</h1>
          <p className="text-white/50 text-sm mt-1">Discover and borrow from our collection</p>
        </div>

        {/* Search + Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search title, author, ISBN..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/50 text-sm"
            />
          </div>
          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-400/50"
          >
            <option value="">All Categories</option>
            {cats?.categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            value={availability}
            onChange={(e) => { setAvailability(e.target.value); setPage(1); }}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-400/50"
          >
            <option value="">Any Availability</option>
            <option value="available">Available Now</option>
            <option value="unavailable">Currently Unavailable</option>
          </select>
        </div>

        {/* Category Pills */}
        {cats && cats.categories.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => { setCategory(''); setPage(1); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                !category ? 'bg-purple-600/40 border border-purple-500/50 text-white' : 'bg-white/5 border border-white/10 text-white/50 hover:text-white'
              }`}
            >
              All
            </button>
            {cats.categories.map((c) => (
              <button
                key={c}
                onClick={() => { setCategory(c); setPage(1); }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  category === c ? 'bg-purple-600/40 border border-purple-500/50 text-white' : 'bg-white/5 border border-white/10 text-white/50 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Results count */}
        <div className="text-sm text-white/40">
          {isLoading ? 'Loading...' : `${data?.total || 0} books found`}
        </div>

        {/* Books Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="glass-card rounded-xl aspect-[3/4] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {data?.books.map((book, i) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link href={`/books/${book.id}`}>
                  <div className="glass-card rounded-xl overflow-hidden border border-white/5 hover:border-white/15 transition-all group cursor-pointer">
                    <div className="aspect-[3/4] bg-gradient-to-br from-purple-900/60 to-slate-900 relative overflow-hidden">
                      {book.coverImage ? (
                        <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-3">
                          <BookOpen size={24} className="text-white/20" />
                          <div className="text-xs text-white/30 text-center leading-tight">{book.title}</div>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                      {book.availableCopies === 0 && (
                        <div className="absolute top-2 right-2 bg-red-500/80 text-white text-xs px-2 py-0.5 rounded-full">
                          Unavailable
                        </div>
                      )}
                      <div className="absolute bottom-2 left-2 right-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star size={10} className="text-yellow-400 fill-yellow-400" />
                            <span className="text-xs text-white/70">{book.ratingAverage.toFixed(1)}</span>
                          </div>
                          <div className={`text-xs ${book.availableCopies > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {book.availableCopies}/{book.totalCopies}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-3">
                      <div className="text-xs font-semibold text-white line-clamp-2 leading-tight mb-1">{book.title}</div>
                      <div className="text-xs text-white/40 line-clamp-1">{book.author}</div>
                      <div className="text-xs text-purple-400 mt-1">{book.category}</div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && (!data?.books || data.books.length === 0) && (
          <div className="text-center py-16">
            <BookOpen size={48} className="text-white/15 mx-auto mb-4" />
            <div className="text-white/40">No books match your search</div>
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center disabled:opacity-30 hover:bg-white/10 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm text-white/50">Page {page} of {data.totalPages}</span>
            <button
              disabled={page >= data.totalPages}
              onClick={() => setPage(page + 1)}
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center disabled:opacity-30 hover:bg-white/10 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
