import { useState } from 'react';
import { useRoute, Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Save, Star, QrCode, MapPin, Calendar, Globe } from 'lucide-react';
import { useGetBook, useUpdateBook, getGetBookQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/hooks/use-toast';

export default function AdminBookDetail() {
  const [, params] = useRoute('/admin/books/:id');
  const id = Number(params?.id);
  const { data: book, isLoading } = useGetBook(id, { query: { enabled: !!id, queryKey: getGetBookQueryKey(id) } });
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});
  const qc = useQueryClient();
  const { toast } = useToast();

  const mutation = useUpdateBook({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetBookQueryKey(id) });
        setEditing(false);
        toast({ title: 'Book updated' });
      },
    },
  });

  const startEdit = () => {
    setForm({
      title: book?.title, author: book?.author, category: book?.category,
      description: book?.description, publisher: book?.publisher,
      publishedYear: book?.publishedYear, pages: book?.pages,
      shelf: book?.shelf, row: book?.row, isActive: book?.isActive,
      totalCopies: book?.totalCopies, availableCopies: book?.availableCopies,
    });
    setEditing(true);
  };

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/50 text-sm";

  if (isLoading) {
    return (
      <PageTransition>
        <div className="glass-card rounded-2xl p-8 animate-pulse h-64" />
      </PageTransition>
    );
  }

  if (!book) {
    return <PageTransition><div className="text-white/50">Book not found</div></PageTransition>;
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/books">
            <button className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors">
              <ArrowLeft size={18} />
            </button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold font-heading text-white">{book.title}</h1>
            <p className="text-white/50 text-sm">{book.author}</p>
          </div>
          <div className="ml-auto flex gap-3">
            {!editing ? (
              <button onClick={startEdit} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm hover:bg-white/10 transition-colors">
                Edit Book
              </button>
            ) : (
              <>
                <button onClick={() => setEditing(false)} className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm">
                  Cancel
                </button>
                <button
                  onClick={() => mutation.mutate({ id, data: form })}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white text-sm font-medium"
                >
                  <Save size={14} /> Save
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Cover + QR */}
          <div className="space-y-4">
            <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
              <div className="aspect-[3/4] bg-gradient-to-br from-purple-900 to-slate-900">
                {book.coverImage ? (
                  <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen size={48} className="text-white/20" />
                  </div>
                )}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-white/5">
              <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-white">
                <QrCode size={16} className="text-cyan-400" />
                QR Code
              </div>
              {book.qrCode ? (
                <img src={book.qrCode} alt="QR Code" className="w-full rounded-xl" />
              ) : (
                <div className="bg-white/5 rounded-xl py-8 text-center text-white/30 text-sm">No QR code</div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="md:col-span-2 space-y-4">
            <div className="glass-card rounded-2xl p-6 border border-white/5">
              <h2 className="text-lg font-bold font-heading mb-5">Book Details</h2>
              {editing ? (
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs text-white/60 mb-1 block">Title</label>
                    <input value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs text-white/60 mb-1 block">Author</label>
                    <input value={form.author || ''} onChange={(e) => setForm({ ...form, author: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs text-white/60 mb-1 block">Category</label>
                    <input value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs text-white/60 mb-1 block">Total Copies</label>
                    <input type="number" value={form.totalCopies || 1} onChange={(e) => setForm({ ...form, totalCopies: Number(e.target.value) })} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs text-white/60 mb-1 block">Available Copies</label>
                    <input type="number" value={form.availableCopies || 0} onChange={(e) => setForm({ ...form, availableCopies: Number(e.target.value) })} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs text-white/60 mb-1 block">Shelf</label>
                    <input value={form.shelf || ''} onChange={(e) => setForm({ ...form, shelf: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-xs text-white/60 mb-1 block">Row</label>
                    <input value={form.row || ''} onChange={(e) => setForm({ ...form, row: e.target.value })} className={inputClass} />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs text-white/60 mb-1 block">Description</label>
                    <textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className={inputClass + " resize-none"} />
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { label: 'ISBN', value: book.isbn },
                      { label: 'Category', value: book.category },
                      { label: 'Language', value: book.language },
                      { label: 'Publisher', value: book.publisher || '-' },
                      { label: 'Year', value: book.publishedYear || '-' },
                      { label: 'Pages', value: book.pages || '-' },
                    ].map((item) => (
                      <div key={item.label}>
                        <div className="text-xs text-white/40 mb-1">{item.label}</div>
                        <div className="text-sm text-white">{item.value}</div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-cyan-400" />
                      <span className="text-sm text-white/70">
                        Shelf {book.shelf || '?'}, Row {book.row || '?'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star size={14} className="text-yellow-400 fill-yellow-400" />
                      <span className="text-sm text-white/70">{book.ratingAverage.toFixed(1)} ({book.ratingCount})</span>
                    </div>
                    <div className={`text-sm px-3 py-1 rounded-full ${book.availableCopies > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {book.availableCopies}/{book.totalCopies} available
                    </div>
                  </div>

                  {book.description && (
                    <div className="pt-4 border-t border-white/10">
                      <div className="text-xs text-white/40 mb-2">Description</div>
                      <p className="text-sm text-white/70 leading-relaxed">{book.description}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
