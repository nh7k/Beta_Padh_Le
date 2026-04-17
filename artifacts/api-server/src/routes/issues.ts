import { Router, type IRouter } from "express";
import { eq, and, sql, inArray } from "drizzle-orm";
import { db, booksTable, usersTable, issuesTable, finesTable } from "@workspace/db";
import { CreateIssueBody, ReturnBookBody, ListIssuesQueryParams } from "@workspace/api-zod";
import { requireAuth, requireAdmin, getUser } from "../lib/auth";

const router: IRouter = Router();

const FINE_PER_DAY = 2;

function formatIssue(issue: typeof issuesTable.$inferSelect, book?: typeof booksTable.$inferSelect, user?: typeof usersTable.$inferSelect) {
  return {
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

router.get("/issues", requireAdmin as any, async (req, res): Promise<void> => {
  const params = ListIssuesQueryParams.safeParse(req.query);
  const status = params.success ? params.data.status : undefined;
  const page = params.success && params.data.page ? parseInt(params.data.page) : 1;
  const limit = params.success && params.data.limit ? parseInt(params.data.limit) : 20;
  const offset = (page - 1) * limit;

  const conditions = status ? [eq(issuesTable.status, status)] : [];

  const issues = await db.select().from(issuesTable)
    .where(conditions.length ? conditions[0] : undefined)
    .limit(limit).offset(offset)
    .orderBy(sql`${issuesTable.createdAt} DESC`);

  const bookIds = [...new Set(issues.map((i) => i.bookId))];
  const userIds = [...new Set(issues.map((i) => i.userId))];

  const books = bookIds.length > 0 ? await db.select().from(booksTable).where(inArray(booksTable.id, bookIds)) : [];
  const users = userIds.length > 0 ? await db.select().from(usersTable).where(inArray(usersTable.id, userIds)) : [];

  const bookMap = new Map(books.map((b) => [b.id, b]));
  const userMap = new Map(users.map((u) => [u.id, u]));

  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(issuesTable);
  const total = Number(count);

  res.json({
    issues: issues.map((i) => formatIssue(i, bookMap.get(i.bookId), userMap.get(i.userId))),
    total,
  });
});

router.get("/issues/my-issues", requireAuth as any, async (req, res): Promise<void> => {
  const user = getUser(req);
  const issues = await db.select().from(issuesTable)
    .where(and(eq(issuesTable.userId, user.id), sql`${issuesTable.status} != 'returned'`))
    .orderBy(sql`${issuesTable.dueDate} ASC`);

  const bookIds = [...new Set(issues.map((i) => i.bookId))];
  const books = bookIds.length > 0 ? await db.select().from(booksTable).where(inArray(booksTable.id, bookIds)) : [];
  const bookMap = new Map(books.map((b) => [b.id, b]));

  res.json(issues.map((i) => formatIssue(i, bookMap.get(i.bookId), undefined)));
});

router.get("/issues/overdue", requireAdmin as any, async (req, res): Promise<void> => {
  const now = new Date();
  const issues = await db.select().from(issuesTable)
    .where(and(
      sql`${issuesTable.status} = 'issued'`,
      sql`${issuesTable.due_date} < ${now.toISOString()}`
    ))
    .orderBy(sql`${issuesTable.dueDate} ASC`);

  // Update status to overdue
  for (const issue of issues) {
    await db.update(issuesTable).set({ status: "overdue" }).where(eq(issuesTable.id, issue.id));
  }

  const bookIds = [...new Set(issues.map((i) => i.bookId))];
  const userIds = [...new Set(issues.map((i) => i.userId))];
  const books = bookIds.length > 0 ? await db.select().from(booksTable).where(inArray(booksTable.id, bookIds)) : [];
  const users = userIds.length > 0 ? await db.select().from(usersTable).where(inArray(usersTable.id, userIds)) : [];
  const bookMap = new Map(books.map((b) => [b.id, b]));
  const userMap = new Map(users.map((u) => [u.id, u]));

  res.json(issues.map((i) => formatIssue(i, bookMap.get(i.bookId), userMap.get(i.userId))));
});

router.post("/issues", requireAdmin as any, async (req, res): Promise<void> => {
  const parsed = CreateIssueBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { bookId, userId, notes } = parsed.data;
  const admin = getUser(req);

  const [book] = await db.select().from(booksTable).where(eq(booksTable.id, bookId));
  if (!book) {
    res.status(404).json({ error: "Book not found" });
    return;
  }
  if (book.availableCopies <= 0) {
    res.status(400).json({ error: "No copies available" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const activeIssues = await db.select().from(issuesTable)
    .where(and(eq(issuesTable.userId, userId), sql`${issuesTable.status} != 'returned'`));
  if (activeIssues.length >= user.maxBooksAllowed) {
    res.status(400).json({ error: `User has reached max books limit (${user.maxBooksAllowed})` });
    return;
  }

  const issueDate = new Date();
  const dueDate = new Date(issueDate);
  dueDate.setDate(dueDate.getDate() + 14);

  const [issue] = await db.insert(issuesTable).values({
    bookId,
    userId,
    issuedById: admin.id,
    issueDate,
    dueDate,
    status: "issued",
    notes: notes || null,
  }).returning();

  await db.update(booksTable).set({ availableCopies: book.availableCopies - 1 }).where(eq(booksTable.id, bookId));

  res.status(201).json(formatIssue(issue, book, user));
});

router.put("/issues/:id/return", requireAdmin as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid issue ID" });
    return;
  }

  const bodyParsed = ReturnBookBody.safeParse(req.body);
  const notes = bodyParsed.success ? bodyParsed.data.notes : null;

  const [issue] = await db.select().from(issuesTable).where(eq(issuesTable.id, id));
  if (!issue) {
    res.status(404).json({ error: "Issue not found" });
    return;
  }
  if (issue.status === "returned") {
    res.status(400).json({ error: "Book already returned" });
    return;
  }

  const returnDate = new Date();

  // Calculate fine
  const dueDate = new Date(issue.dueDate);
  const diffMs = returnDate.getTime() - dueDate.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays > 0) {
    const amount = diffDays * FINE_PER_DAY;
    await db.insert(finesTable).values({
      issueId: id,
      userId: issue.userId,
      amount,
      reason: "overdue",
      status: "pending",
    });
  }

  const [updatedIssue] = await db
    .update(issuesTable)
    .set({ status: "returned", returnDate, notes: notes || issue.notes })
    .where(eq(issuesTable.id, id))
    .returning();

  const [book] = await db.select().from(booksTable).where(eq(booksTable.id, issue.bookId));
  if (book) {
    await db.update(booksTable).set({ availableCopies: book.availableCopies + 1 }).where(eq(booksTable.id, book.id));
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, issue.userId));

  res.json(formatIssue(updatedIssue, book, user));
});

router.put("/issues/:id/renew", requireAuth as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid issue ID" });
    return;
  }

  const [issue] = await db.select().from(issuesTable).where(eq(issuesTable.id, id));
  if (!issue) {
    res.status(404).json({ error: "Issue not found" });
    return;
  }
  if (issue.status !== "issued") {
    res.status(400).json({ error: "Can only renew active issues" });
    return;
  }
  if (issue.renewalCount >= issue.maxRenewals) {
    res.status(400).json({ error: "Maximum renewals reached" });
    return;
  }

  const newDueDate = new Date(issue.dueDate);
  newDueDate.setDate(newDueDate.getDate() + 14);

  const [updatedIssue] = await db
    .update(issuesTable)
    .set({ dueDate: newDueDate, renewalCount: issue.renewalCount + 1 })
    .where(eq(issuesTable.id, id))
    .returning();

  const [book] = await db.select().from(booksTable).where(eq(booksTable.id, issue.bookId));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, issue.userId));

  res.json(formatIssue(updatedIssue, book, user));
});

export default router;
