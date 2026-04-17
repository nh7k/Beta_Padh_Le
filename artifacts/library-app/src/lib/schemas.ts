import { z } from "zod";
import { User, UserRole, LoginBody, RegisterBody } from "@workspace/api-client-react";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "student"] as const),
  studentId: z.string().optional(),
  department: z.string().optional(),
}).refine(data => {
  if (data.role === "student" && !data.studentId) {
    return false;
  }
  return true;
}, {
  message: "Student ID is required for students",
  path: ["studentId"],
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;