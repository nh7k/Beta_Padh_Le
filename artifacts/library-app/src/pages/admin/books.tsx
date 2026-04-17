import { useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Search, Edit, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  useListBooks, useCreateBook, useDeleteBook, useGetBookCategories,
  getListBooksQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/hooks/use-toast';

export default function AdminBooks() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '', author: '', isbn: '', category: '', language: 'English',
    totalCopies: 1, publisher: '', publishedYear: '', pages: '', description: '', shelf: '', row: '',
  });
  const qc = useQueryClient();
  const { toast } = useToast();

  const params = { search: search || undefined, category: category || undefined, page: String(page), limit: '12' };
  const { data, isLoading } = useListBooks(params);
  const { data: cats } = useGetBookCategories();
  const createMutation = useCreateBook({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListBooksQueryKey() });
        setShowAdd(false);
        setForm({ title: '', author: '', isbn: '', category: '', language: 'English', totalCopies: 1, publisher: '', publishedYear: '', pages: '', description: '', shelf: '', row: '' });
        toast({ title: 'Book added successfully' });
      },
      onError: () => toast({ title: 'Failed to add book', variant: 'destructive' }),
    },
  });
  const deleteMutation = useDeleteBook({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListBooksQueryKey() });
        toast({ title: 'Book removed' });
      },
    },
  });

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/50 text-sm";

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-heading text-white">Books</h1>
            <p className="text-white/50 text-sm mt-1">{data?.total || 0} books in catalog</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-medium text-sm shadow-[0_0_15px_rgba(102,126,234,0.3)]"
          >
            <Plus size={16} /> Add Book
          </motion.button>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={16} />
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by title, author, ISBN..."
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
        </div>

        {/* Book Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => (
              <div key={i} className="glass-card rounded-xl aspect-[3/4] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {data?.books.map((book) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card rounded-xl overflow-hidden border border-white/5 group relative"
              >
                <div className="aspect-[3/4] bg-gradient-to-br from-purple-900 to-slate-900 relative">
                  {book.coverImage ? (
                    <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen size={28} className="text-white/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link href={`/admin/books/${book.id}`}>
                      <button className="w-7 h-7 rounded-lg bg-blue-500/80 flex items-center justify-center">
                        <Edit size={12} />
                      </button>
                    </Link>
                    <button
                      onClick={() => deleteMutation.mutate({ id: book.id })}
                      className="w-7 h-7 rounded-lg bg-red-500/80 flex items-center justify-center"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className={`text-xs px-2 py-0.5 rounded-full inline-block ${
                      book.availableCopies > 0 ? 'bg-green-500/30 text-green-400' : 'bg-red-500/30 text-red-400'
                    }`}>
                      {book.availableCopies}/{book.totalCopies} avail.
                    </div>
                  </div>
                </div>
                <div className="p-3">
                  <div className="text-xs font-semibold text-white line-clamp-2 leading-tight">{book.title}</div>
                  <div className="text-xs text-white/40 mt-0.5 line-clamp-1">{book.author}</div>
                  <div className="text-xs text-purple-400 mt-1">{book.category}</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center disabled:opacity-30"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm text-white/60">Page {page} of {data.totalPages}</span>
            <button
              disabled={page >= data.totalPages}
              onClick={() => setPage(page + 1)}
              className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center disabled:opacity-30"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Add Book Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl p-6 w-full max-w-lg border border-white/10 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold font-heading">Add New Book</h2>
              <button onClick={() => setShowAdd(false)} className="text-white/40 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate({ data: { ...form, totalCopies: Number(form.totalCopies), publishedYear: form.publishedYear ? Number(form.publishedYear) : null, pages: form.pages ? Number(form.pages) : null } as any }); }} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs text-white/60 mb-1 block">Title *</label>
                  <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="Book title" className={inputClass} />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Author *</label>
                  <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required placeholder="Author name" className={inputClass} />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">ISBN *</label>
                  <input value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} required placeholder="ISBN-13" className={inputClass} />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Category *</label>
                  <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required placeholder="Category" className={inputClass} />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Copies *</label>
                  <input type="number" value={form.totalCopies} onChange={(e) => setForm({ ...form, totalCopies: Number(e.target.value) })} min={1} required className={inputClass} />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Publisher</label>
                  <input value={form.publisher} onChange={(e) => setForm({ ...form, publisher: e.target.value })} placeholder="Publisher" className={inputClass} />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Year</label>
                  <input type="number" value={form.publishedYear} onChange={(e) => setForm({ ...form, publishedYear: e.target.value })} placeholder="2024" className={inputClass} />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Shelf</label>
                  <input value={form.shelf} onChange={(e) => setForm({ ...form, shelf: e.target.value })} placeholder="A-Z" className={inputClass} />
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Row</label>
                  <input value={form.row} onChange={(e) => setForm({ ...form, row: e.target.value })} placeholder="1-99" className={inputClass} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-white/60 mb-1 block">Description</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Book description..." className={inputClass + " resize-none"} />
                </div>
              </div>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-medium disabled:opacity-50 mt-2"
              >
                {createMutation.isPending ? 'Adding...' : 'Add Book'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </PageTransition>
  );
}
