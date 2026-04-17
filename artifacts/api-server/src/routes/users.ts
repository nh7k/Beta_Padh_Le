import { Router, type IRouter } from "express";
import { eq, ilike, or, sql } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { UpdateUserBody, ListUsersQueryParams, GetUserParams, UpdateUserParams } from "@workspace/api-zod";
import { requireAdmin } from "../lib/auth";

const router: IRouter = Router();

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    studentId: user.studentId,
    department: user.department,
    phone: user.phone,
    isActive: user.isActive,
    maxBooksAllowed: user.maxBooksAllowed,
    createdAt: user.createdAt,
  };
}

router.get("/users", requireAdmin as any, async (req, res): Promise<void> => {
  const params = ListUsersQueryParams.safeParse(req.query);
  const search = params.success ? params.data.search : undefined;
  const role = params.success ? params.data.role : undefined;

  let query = db.select().from(usersTable);
  const conditions = [];

  if (search) {
    conditions.push(or(
      ilike(usersTable.name, `%${search}%`),
      ilike(usersTable.email, `%${search}%`),
    )!);
  }
  if (role) {
    conditions.push(eq(usersTable.role, role));
  }

  const users = await db.select().from(usersTable).where(
    conditions.length === 1 ? conditions[0] :
    conditions.length > 1 ? sql`${conditions[0]} AND ${conditions[1]}` : undefined
  ).orderBy(sql`${usersTable.createdAt} DESC`);

  res.json(users.map(formatUser));
});

router.get("/users/:id", requireAdmin as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(formatUser(user));
});

router.put("/users/:id", requireAdmin as any, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }

  const parsed = UpdateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db
    .update(usersTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(usersTable.id, id))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(formatUser(user));
});

export default router;
