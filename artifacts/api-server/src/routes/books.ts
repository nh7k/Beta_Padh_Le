import { Router, type IRouter } from "express";
import { eq, ilike, and, or, sql } from "drizzle-orm";
import { db, booksTable } from "@workspace/db";
import { CreateBookBody, UpdateBookBody, ListBooksQueryParams, GetBookParams, UpdateBookParams, DeleteBookParams } from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../lib/auth";
import QRCode from "qrcode";

const router: IRouter = Router();

function formatBook(book: typeof booksTable.$inferSelect) {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    category: book.category,
    description: book.description,
    coverImage: book.coverImage,
    totalCopies: book.totalCopies,
    availableCopies: book.availableCopies,
    publisher: book.publisher,
    publishedYear: book.publishedYear,
    language: book.language,
    pages: book.pages,
    qrCode: book.qrCode,
    ratingAverage: book.ratingAverage,
    ratingCount: book.ratingCount,
    isActive: book.isActive,
    shelf: book.shelf,
    row: book.row,
    createdAt: book.createdAt,
  };
}

router.get("/books", async (req, res): Promise<void> => {
  const params = ListBooksQueryParams.safeParse(req.query);
  const search = params.success ? params.data.search : undefined;
  const category = params.success ? params.data.category : undefined;
  const available = params.success ? params.data.available : undefined;
  const page = params.success && params.data.page ? parseInt(params.data.page) : 1;
  const limit = params.success && params.data.limit ? parseInt(params.data.limit) : 20;
  const offset = (page - 1) * limit;

  const conditions = [eq(booksTable.isActive, true)];

  if (search) {
    conditions.push(or(
      ilike(booksTable.title, `%${search}%`),
      ilike(booksTable.author, `%${search}%`),
      ilike(booksTable.isbn, `%${search}%`),
      ilike(booksTable.category, `%${search}%`)
    )!);
  }
  if (category) {
    conditions.push(ilike(booksTable.category, `%${category}%`));
  }
  if (available === "true") {
    conditions.push(sql`${booksTable.availableCopies} > 0`);
  }

  const books = await db.select().from(booksTable).where(and(...conditions)).limit(limit).offset(offset);
  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(booksTable).where(and(...conditions));

  const total = Number(count);
  res.json({
    books: books.map(formatBook),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
});

router.get("/books/categories", async (_req, res): Promise<void> => {
  const result = await db
    .selectDistinct({ category: booksTable.category })
    .from(booksTable)
    .where(eq(booksTable.isActive, true));
  res.json({ categories: result.map((r) => r.category).filter(Boolean) });
});

router.get("/books/featured", async (_req, res): Promise<void> => {
  const books = await db
    .select()
    .from(booksTable)
    .where(and(eq(booksTable.isActive, true), sql`${booksTable.availableCopies} > 0`))
    .orderBy(sql`${booksTable.ratingAverage} DESC`)
    .limit(8);
  res.json(books.map(formatBook));
});

router.get("/books/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid book ID" });
    return;
  }

  const [book] = await db.select().from(booksTable).where(eq(booksTable.id, id));
  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }
  res.json(formatBook(book));
});

router.post("/books", requireAdmin as any, async (req, res): Promise<void> => {
  const parsed = CreateBookBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const qrData = JSON.stringify({
    type: "LIBRARY_BOOK",
    isbn: data.isbn,
    title: data.title,
  });

  let qrCode: string | null = null;
  try {
    qrCode = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: "H",
      width: 300,
      margin: 2,
      color: { dark: "#1a1a2e", light: "#ffffff" },
    });
  } catch {
    qrCode = null;
  }

  const [book] = await db.insert(booksTable).values({
    ...data,
    availableCopies: data.totalCopies,
    qrCode,
    description: data.description ?? null,
    coverImage: data.coverImage ?? null,
    publisher: data.publisher ?? null,
    publishedYear: data.publishedYear ?? null,
    pages: data.pages ?? null,
    shelf: data.shelf ?? null,
    row: data.row ?? null,
  }).returning();

  res.status(201).json(formatBook(book));
});

router.put("/books/:id", requireAdmin as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid book ID" });
    return;
  }

  const parsed = UpdateBookBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [book] = await db
    .update(booksTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(booksTable.id, id))
    .returning();

  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }
  res.json(formatBook(book));
});

router.delete("/books/:id", requireAdmin as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid book ID" });
    return;
  }

  const [book] = await db
    .update(booksTable)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(booksTable.id, id))
    .returning();

  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
