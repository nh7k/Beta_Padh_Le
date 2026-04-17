import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, reservationsTable, booksTable, usersTable } from "@workspace/db";
import { CreateReservationBody } from "@workspace/api-zod";
import { requireAuth, requireAdmin, getUser } from "../lib/auth";

const router: IRouter = Router();

function formatBook(book: typeof booksTable.$inferSelect) {
  return {
    id: book.id, title: book.title, author: book.author, isbn: book.isbn,
    category: book.category, description: book.description, coverImage: book.coverImage,
    totalCopies: book.totalCopies, availableCopies: book.availableCopies,
    publisher: book.publisher, publishedYear: book.publishedYear, language: book.language,
    pages: book.pages, qrCode: book.qrCode, ratingAverage: book.ratingAverage,
    ratingCount: book.ratingCount, isActive: book.isActive, shelf: book.shelf,
    row: book.row, createdAt: book.createdAt,
  };
}

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id, name: user.name, email: user.email, role: user.role,
    studentId: user.studentId, department: user.department, phone: user.phone,
    isActive: user.isActive, maxBooksAllowed: user.maxBooksAllowed, createdAt: user.createdAt,
  };
}

async function buildReservationResponse(res: typeof reservationsTable.$inferSelect) {
  const [book] = await db.select().from(booksTable).where(eq(booksTable.id, res.bookId));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, res.userId));
  return {
    id: res.id,
    bookId: res.bookId,
    userId: res.userId,
    reservedAt: res.reservedAt,
    expiresAt: res.expiresAt,
    status: res.status,
    createdAt: res.createdAt,
    book: book ? formatBook(book) : undefined,
    user: user ? formatUser(user) : undefined,
  };
}

router.get("/reservations", requireAdmin as any, async (_req, res): Promise<void> => {
  const reservations = await db.select().from(reservationsTable).orderBy(sql`${reservationsTable.createdAt} DESC`);
  const results = await Promise.all(reservations.map(buildReservationResponse));
  res.json(results);
});

router.get("/reservations/my-reservations", requireAuth as any, async (req, res): Promise<void> => {
  const user = getUser(req);
  const reservations = await db.select().from(reservationsTable)
    .where(eq(reservationsTable.userId, user.id))
    .orderBy(sql`${reservationsTable.createdAt} DESC`);
  const results = await Promise.all(reservations.map(buildReservationResponse));
  res.json(results);
});

router.post("/reservations", requireAuth as any, async (req, res): Promise<void> => {
  const parsed = CreateReservationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const user = getUser(req);
  const { bookId } = parsed.data;

  const [book] = await db.select().from(booksTable).where(eq(booksTable.id, bookId));
  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }

  const existing = await db.select().from(reservationsTable)
    .where(and(
      eq(reservationsTable.bookId, bookId),
      eq(reservationsTable.userId, user.id),
      eq(reservationsTable.status, "active")
    ));
  if (existing.length > 0) {
    res.status(400).json({ error: "Already reserved this book" });
    return;
  }

  const reservedAt = new Date();
  const expiresAt = new Date(reservedAt);
  expiresAt.setHours(expiresAt.getHours() + 48);

  const [reservation] = await db.insert(reservationsTable).values({
    bookId,
    userId: user.id,
    reservedAt,
    expiresAt,
    status: "active",
  }).returning();

  res.status(201).json(await buildReservationResponse(reservation));
});

router.delete("/reservations/:id", requireAuth as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid reservation ID" });
    return;
  }

  const [reservation] = await db
    .update(reservationsTable)
    .set({ status: "cancelled" })
    .where(eq(reservationsTable.id, id))
    .returning();

  if (!reservation) {
    res.status(404).json({ error: "Reservation not found" });
    return;
  }
  res.sendStatus(204);
});

router.put("/reservations/:id/fulfill", requireAdmin as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid reservation ID" });
    return;
  }

  const [reservation] = await db
    .update(reservationsTable)
    .set({ status: "fulfilled" })
    .where(eq(reservationsTable.id, id))
    .returning();

  if (!reservation) {
    res.status(404).json({ error: "Reservation not found" });
    return;
  }
  res.json(await buildReservationResponse(reservation));
});

export default router;
