import { useState } from 'react';
import { useRoute, Link } from 'wouter';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Star, MapPin, Globe, QrCode, Bookmark, CheckCircle, Clock } from 'lucide-react';
import {
  useGetBook, useCreateReservation, getGetBookQueryKey, getListReservationsQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/ui/page-transition';
import { useToast } from '@/hooks/use-toast';

export default function BookDetail() {
  const [, params] = useRoute('/books/:id');
  const id = Number(params?.id);
  const { data: book, isLoading } = useGetBook(id, { query: { enabled: !!id, queryKey: getGetBookQueryKey(id) } });
  const qc = useQueryClient();
  const { toast } = useToast();
  const [showQR, setShowQR] = useState(false);

  const reserveMutation = useCreateReservation({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getGetBookQueryKey(id) });
        qc.invalidateQueries({ queryKey: getListReservationsQueryKey() });
        toast({ title: 'Book reserved! You have 48 hours to pick it up.' });
      },
      onError: (e: any) => toast({ title: e?.data?.error || 'Cannot reserve book', variant: 'destructive' }),
    },
  });

  if (isLoading) {
    return (
      <PageTransition>
        <div className="glass-card rounded-2xl p-8 animate-pulse h-96" />
      </PageTransition>
    );
  }

  if (!book) {
    return (
      <PageTransition>
        <div className="text-center py-20">
          <div className="text-white/40 mb-4">Book not found</div>
          <Link href="/books"><button className="text-cyan-400 text-sm">Back to catalog</button></Link>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        <Link href="/books">
          <button className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
            <ArrowLeft size={16} />
            Back to catalog
          </button>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left: Cover + Actions */}
          <div className="space-y-4">
            <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
              <div className="aspect-[3/4] bg-gradient-to-br from-purple-900 to-slate-900">
                {book.coverImage ? (
                  <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BookOpen size={64} className="text-white/20" />
                  </div>
                )}
              </div>
            </div>

            {/* Availability badge */}
            <div className={`glass-card rounded-xl p-4 border text-center ${
              book.availableCopies > 0 ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'
            }`}>
              <div className={`text-sm font-semibold mb-1 ${book.availableCopies > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {book.availableCopies > 0 ? 'Available' : 'All Copies Checked Out'}
              </div>
              <div className="text-xs text-white/50">
                {book.availableCopies} of {book.totalCopies} copies available
              </div>
            </div>

            {/* Reserve Button */}
            {book.availableCopies === 0 ? (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => reserveMutation.mutate({ data: { bookId: id } })}
                disabled={reserveMutation.isPending}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-medium flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Bookmark size={16} />
                {reserveMutation.isPending ? 'Reserving...' : 'Reserve Book (48h hold)'}
              </motion.button>
            ) : (
              <div className="text-center text-xs text-white/40 py-2">
                This book is available. Visit the library to borrow it.
              </div>
            )}

            {/* Shelf info */}
            {(book.shelf || book.row) && (
              <div className="glass-card rounded-xl p-4 border border-white/5 flex items-center gap-3">
                <MapPin size={18} className="text-cyan-400 flex-shrink-0" />
                <div>
                  <div className="text-xs text-white/40">Location</div>
                  <div className="text-sm text-white mt-0.5">
                    Shelf {book.shelf || '?'} · Row {book.row || '?'}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Details */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <div className="text-purple-400 text-sm mb-2">{book.category}</div>
              <h1 className="text-3xl font-bold font-heading text-white mb-2">{book.title}</h1>
              <p className="text-lg text-white/60 mb-4">by {book.author}</p>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={16}
                      className={s <= Math.round(book.ratingAverage) ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}
                    />
                  ))}
                  <span className="text-sm text-white/60 ml-1">{book.ratingAverage.toFixed(1)} ({book.ratingCount} ratings)</span>
                </div>
              </div>
            </div>

            {/* Meta Info */}
            <div className="glass-card rounded-2xl p-6 border border-white/5">
              <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-4">Book Details</h2>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'ISBN', value: book.isbn },
                  { label: 'Language', value: book.language },
                  { label: 'Publisher', value: book.publisher || 'Unknown' },
                  { label: 'Year', value: book.publishedYear || 'Unknown' },
                  { label: 'Pages', value: book.pages ? `${book.pages} pages` : 'Unknown' },
                  { label: 'Category', value: book.category },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="text-xs text-white/40 mb-1">{item.label}</div>
                    <div className="text-sm text-white">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            {book.description && (
              <div className="glass-card rounded-2xl p-6 border border-white/5">
                <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-4">Description</h2>
                <p className="text-sm text-white/70 leading-relaxed">{book.description}</p>
              </div>
            )}

            {/* QR Code */}
            {book.qrCode && (
              <div className="glass-card rounded-2xl p-5 border border-white/5">
                <button
                  onClick={() => setShowQR(!showQR)}
                  className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors"
                >
                  <QrCode size={16} className="text-cyan-400" />
                  {showQR ? 'Hide QR Code' : 'Show QR Code'}
                </button>
                {showQR && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4">
                    <img src={book.qrCode} alt="Book QR Code" className="w-48 rounded-xl mx-auto" />
                    <div className="text-xs text-white/40 text-center mt-2">Scan to quickly access this book</div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
