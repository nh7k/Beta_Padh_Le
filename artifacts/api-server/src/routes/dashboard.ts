import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, usersTable, booksTable, issuesTable, finesTable, reservationsTable } from "@workspace/db";
import { requireAuth, getUser } from "../lib/auth";

const router: IRouter = Router();

router.get("/dashboard/stats", requireAuth as any, async (_req, res): Promise<void> => {
  const [{ totalBooks }] = await db.select({ totalBooks: sql<number>`count(*)` }).from(booksTable).where(eq(booksTable.isActive, true));
  const [{ totalUsers }] = await db.select({ totalUsers: sql<number>`count(*)` }).from(usersTable).where(eq(usersTable.isActive, true));
  const [{ activeIssues }] = await db.select({ activeIssues: sql<number>`count(*)` }).from(issuesTable).where(sql`${issuesTable.status} = 'issued'`);

  const now = new Date();
  const [{ overdueIssues }] = await db.select({ overdueIssues: sql<number>`count(*)` }).from(issuesTable)
    .where(sql`${issuesTable.status} IN ('issued', 'overdue') AND ${issuesTable.due_date} < ${now.toISOString()}`);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const paidFines = await db.select({ amount: finesTable.amount }).from(finesTable)
    .where(sql`${finesTable.status} = 'paid' AND ${finesTable.paid_at} >= ${todayStart.toISOString()}`);
  const finesCollectedToday = paidFines.reduce((sum, f) => sum + f.amount, 0);

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const [{ issuesThisMonth }] = await db.select({ issuesThisMonth: sql<number>`count(*)` }).from(issuesTable)
    .where(sql`${issuesTable.issue_date} >= ${monthStart.toISOString()}`);
  const [{ returnsThisMonth }] = await db.select({ returnsThisMonth: sql<number>`count(*)` }).from(issuesTable)
    .where(sql`${issuesTable.status} = 'returned' AND ${issuesTable.return_date} >= ${monthStart.toISOString()}`);

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const [{ newRegistrationsThisWeek }] = await db.select({ newRegistrationsThisWeek: sql<number>`count(*)` }).from(usersTable)
    .where(sql`${usersTable.created_at} >= ${weekStart.toISOString()}`);

  res.json({
    totalBooks: Number(totalBooks),
    totalUsers: Number(totalUsers),
    activeIssues: Number(activeIssues),
    overdueIssues: Number(overdueIssues),
    finesCollectedToday,
    issuesThisMonth: Number(issuesThisMonth),
    returnsThisMonth: Number(returnsThisMonth),
    newRegistrationsThisWeek: Number(newRegistrationsThisWeek),
  });
});

router.get("/dashboard/activity", requireAuth as any, async (_req, res): Promise<void> => {
  const recentIssues = await db.select({
    id: issuesTable.id,
    userId: issuesTable.userId,
    bookId: issuesTable.bookId,
    status: issuesTable.status,
    createdAt: issuesTable.createdAt,
    returnDate: issuesTable.returnDate,
  }).from(issuesTable).orderBy(sql`${issuesTable.createdAt} DESC`).limit(10);

  const activities = [];
  for (const issue of recentIssues) {
    const [user] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, issue.userId));
    const [book] = await db.select({ title: booksTable.title }).from(booksTable).where(eq(booksTable.id, issue.bookId));
    const isReturn = issue.status === "returned" && issue.returnDate;
    activities.push({
      id: issue.id,
      type: isReturn ? "return" : "issue",
      description: isReturn ? `Returned "${book?.title || 'Unknown'}"` : `Borrowed "${book?.title || 'Unknown'}"`,
      userName: user?.name || "Unknown",
      bookTitle: book?.title || null,
      timestamp: isReturn ? issue.returnDate : issue.createdAt,
    });
  }

  const recentUsers = await db.select({ id: usersTable.id, name: usersTable.name, createdAt: usersTable.createdAt })
    .from(usersTable).orderBy(sql`${usersTable.created_at} DESC`).limit(5);

  for (const u of recentUsers) {
    activities.push({
      id: u.id + 100000,
      type: "registration",
      description: `New student registered`,
      userName: u.name,
      bookTitle: null,
      timestamp: u.createdAt,
    });
  }

  activities.sort((a, b) => new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime());

  res.json(activities.slice(0, 15));
});

router.get("/dashboard/student-stats", requireAuth as any, async (req, res): Promise<void> => {
  const user = getUser(req);

  const [{ activeIssues }] = await db.select({ activeIssues: sql<number>`count(*)` }).from(issuesTable)
    .where(sql`${issuesTable.user_id} = ${user.id} AND ${issuesTable.status} != 'returned'`);

  const pendingFines = await db.select({ amount: finesTable.amount }).from(finesTable)
    .where(sql`${finesTable.user_id} = ${user.id} AND ${finesTable.status} = 'pending'`);
  const pendingFinesTotal = pendingFines.reduce((sum, f) => sum + f.amount, 0);

  const [{ activeReservations }] = await db.select({ activeReservations: sql<number>`count(*)` }).from(reservationsTable)
    .where(sql`${reservationsTable.user_id} = ${user.id} AND ${reservationsTable.status} = 'active'`);

  const monthStart = new Date();
  monthStart.setDate(1);
  const [{ booksReadThisMonth }] = await db.select({ booksReadThisMonth: sql<number>`count(*)` }).from(issuesTable)
    .where(sql`${issuesTable.user_id} = ${user.id} AND ${issuesTable.status} = 'returned' AND ${issuesTable.return_date} >= ${monthStart.toISOString()}`);

  const [{ overdueCount }] = await db.select({ overdueCount: sql<number>`count(*)` }).from(issuesTable)
    .where(sql`${issuesTable.user_id} = ${user.id} AND ${issuesTable.due_date} < NOW() AND ${issuesTable.status} != 'returned'`);

  res.json({
    activeIssues: Number(activeIssues),
    pendingFines: pendingFinesTotal,
    activeReservations: Number(activeReservations),
    booksReadThisMonth: Number(booksReadThisMonth),
    overdueCount: Number(overdueCount),
  });
});

export default router;
