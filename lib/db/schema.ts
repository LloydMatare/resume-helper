// lib/db/schema.ts
import {
  pgTable,
  uuid,
  text,
  varchar,
  integer,
  timestamp,
  json,
  real,
  boolean,
  serial,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// User table
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: varchar("clerk_user_id", { length: 255 }).unique(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  name: varchar("name", { length: 255 }),
  imageUrl: text("image_url"),
  industry: varchar("industry", { length: 255 }),
  bio: text("bio"),
  experience: integer("experience"),
  skills: text("skills").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Industry Insights table
export const industryInsights = pgTable("industry_insights", {
  id: uuid("id").primaryKey().defaultRandom(),
  industry: varchar("industry", { length: 255 }).unique().notNull(),
  salaryRanges: json("salary_ranges").$type<
    Array<{
      role: string;
      min: number;
      max: number;
      median: number;
      location?: string;
    }>
  >(),
  growthRate: real("growth_rate"),
  demandLevel: varchar("demand_level", { length: 50 }),
  topSkills: text("top_skills").array(),
  marketOutlook: varchar("market_outlook", { length: 50 }),
  keyTrends: text("key_trends").array(),
  recommendedSkills: text("recommended_skills").array(),
  lastUpdated: timestamp("last_updated").defaultNow(),
  nextUpdate: timestamp("next_update"),
});

// Assessments table
export const assessments = pgTable("assessments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  quizScore: real("quiz_score").notNull(),
  questions: json("questions")
    .$type<
      Array<{
        question: string;
        answer: string;
        userAnswer: string;
        isCorrect: boolean;
      }>
    >()
    .notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  improvementTip: text("improvement_tip"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Resume table
export const resumes = pgTable("resumes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .unique()
    .notNull()
    .references(() => users.id),
  content: text("content").notNull(),
  atsScore: real("ats_score"),
  feedback: text("feedback"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Cover Letter table
export const coverLetters = pgTable("cover_letters", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  content: text("content").notNull(),
  jobDescription: text("job_description"),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  jobTitle: varchar("job_title", { length: 255 }).notNull(),
  status: varchar("status", { length: 50 }).default("draft"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Define relations
export const usersRelations = relations(users, ({ one, many }) => ({
  industryInsight: one(industryInsights, {
    fields: [users.industry],
    references: [industryInsights.industry],
  }),
  assessments: many(assessments),
  resume: one(resumes),
  coverLetters: many(coverLetters),
}));

export const industryInsightsRelations = relations(
  industryInsights,
  ({ many }) => ({
    users: many(users),
  }),
);

export const assessmentsRelations = relations(assessments, ({ one }) => ({
  user: one(users, {
    fields: [assessments.userId],
    references: [users.id],
  }),
}));

export const resumesRelations = relations(resumes, ({ one }) => ({
  user: one(users, {
    fields: [resumes.userId],
    references: [users.id],
  }),
}));

export const coverLettersRelations = relations(coverLetters, ({ one }) => ({
  user: one(users, {
    fields: [coverLetters.userId],
    references: [users.id],
  }),
}));

// Export all tables
export * from "./schema";
