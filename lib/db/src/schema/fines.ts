import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { issuesTable } from "./issues";

export const finesTable = pgTable("fines", {
  id: serial("id").primaryKey(),
  issueId: integer("issue_id").notNull().references(() => issuesTable.id),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  amount: real("amount").notNull(),
  reason: text("reason").notNull().default("overdue"),
  status: text("status").notNull().default("pending"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  waivedById: integer("waived_by_id").references(() => usersTable.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertFineSchema = createInsertSchema(finesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFine = z.infer<typeof insertFineSchema>;
export type Fine = typeof finesTable.$inferSelect;
