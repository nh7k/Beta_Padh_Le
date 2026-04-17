import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, finesTable, issuesTable, booksTable, usersTable } from "@workspace/db";
import { requireAuth, requireAdmin, getUser } from "../lib/auth";

const router: IRouter = Router();

async function buildFineResponse(fine: typeof finesTable.$inferSelect) {
  const [issue] = await db.select().from(issuesTable).where(eq(issuesTable.id, fine.issueId));
  let book = undefined;
  let user = undefined;
  if (issue) {
    const [b] = await db.select().from(booksTable).where(eq(booksTable.id, issue.bookId));
    const [u] = await db.select().from(usersTable).where(eq(usersTable.id, issue.userId));
    book = b;
    user = u;
  }
  const fineUser = await db.select().from(usersTable).where(eq(usersTable.id, fine.userId));

  return {
    id: fine.id,
    issueId: fine.issueId,
    userId: fine.userId,
    amount: fine.amount,
    reason: fine.reason,
    status: fine.status,
    paidAt: fine.paidAt,
    createdAt: fine.createdAt,
    user: fineUser[0] ? formatUser(fineUser[0]) : undefined,
    issue: issue ? {
      id: issue.id,
      bookId: issue.bookId,
      userId: issue.userId,
      issueDate: issue.issueDate,
      dueDate: issue.dueDate,
      returnDate: issue.returnDate,
      status: issue.status,
      renewalCount: issue.renewalCount,
      maxRenewals: issue.maxRenewals,
      notes: issue.notes,
      createdAt: issue.createdAt,
      book: book ? formatBook(book) : undefined,
      user: user ? formatUser(user) : undefined,
    } : undefined,
  };
}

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

router.get("/fines", requireAdmin as any, async (_req, res): Promise<void> => {
  const fines = await db.select().from(finesTable).orderBy(sql`${finesTable.createdAt} DESC`);
  const results = await Promise.all(fines.map(buildFineResponse));
  res.json(results);
});

router.get("/fines/my-fines", requireAuth as any, async (req, res): Promise<void> => {
  const user = getUser(req);
  const fines = await db.select().from(finesTable)
    .where(eq(finesTable.userId, user.id))
    .orderBy(sql`${finesTable.createdAt} DESC`);
  const results = await Promise.all(fines.map(buildFineResponse));
  res.json(results);
});

router.get("/fines/summary", requireAdmin as any, async (_req, res): Promise<void> => {
  const fines = await db.select().from(finesTable);
  const totalCollected = fines.filter(f => f.status === "paid").reduce((sum, f) => sum + f.amount, 0);
  const totalPending = fines.filter(f => f.status === "pending").reduce((sum, f) => sum + f.amount, 0);
  const totalWaived = fines.filter(f => f.status === "waived").reduce((sum, f) => sum + f.amount, 0);
  const totalFines = fines.length;
  res.json({ totalCollected, totalPending, totalWaived, totalFines });
});

router.post("/fines/:id/pay", requireAdmin as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid fine ID" });
    return;
  }

  const [fine] = await db
    .update(finesTable)
    .set({ status: "paid", paidAt: new Date() })
    .where(eq(finesTable.id, id))
    .returning();

  if (!fine) {
    res.status(404).json({ error: "Fine not found" });
    return;
  }

  res.json(await buildFineResponse(fine));
});

router.post("/fines/:id/waive", requireAdmin as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid fine ID" });
    return;
  }

  const [fine] = await db
    .update(finesTable)
    .set({ status: "waived" })
    .where(eq(finesTable.id, id))
    .returning();

  if (!fine) {
    res.status(404).json({ error: "Fine not found" });
    return;
  }

  res.json(await buildFineResponse(fine));
});

export default router;
