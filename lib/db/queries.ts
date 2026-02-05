// lib/db/queries.ts
import { db } from "./";
import {
  users,
  assessments,
  resumes,
  coverLetters,
  industryInsights,
} from "./schema";
import { eq, and, desc, asc, like, inArray } from "drizzle-orm";
import type { InferInsertModel, InferSelectModel } from "drizzle-orm";

export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;

// User queries
export async function getUserByEmail(email: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  return user;
}

export async function getUserByClerkId(clerkUserId: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkUserId, clerkUserId))
    .limit(1);
  return user;
}

export async function createUser(userData: NewUser) {
  const [user] = await db.insert(users).values(userData).returning();
  return user;
}

export async function updateUser(clerkUserId: string, updates: Partial<User>) {
  const [user] = await db
    .update(users)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(users.clerkUserId, clerkUserId))
    .returning();
  return user;
}

// Assessment queries
export async function getUserAssessments(userId: string) {
  return await db
    .select()
    .from(assessments)
    .where(eq(assessments.userId, userId))
    .orderBy(desc(assessments.createdAt));
}

// Industry insights queries
export async function getIndustryInsight(industry: string) {
  const [insight] = await db
    .select()
    .from(industryInsights)
    .where(eq(industryInsights.industry, industry))
    .limit(1);
  return insight;
}

// Resume queries
export async function getUserResume(userId: string) {
  const [resume] = await db
    .select()
    .from(resumes)
    .where(eq(resumes.userId, userId))
    .limit(1);
  return resume;
}

// Cover letter queries
export async function getUserCoverLetters(userId: string) {
  return await db
    .select()
    .from(coverLetters)
    .where(eq(coverLetters.userId, userId))
    .orderBy(desc(coverLetters.createdAt));
}
