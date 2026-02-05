// app/actions/profile.ts
"use server";

import { db } from "@/lib/db";
import { users, industryInsights } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { generateAIInsights } from "./dashboard";

export async function updateUser(data: {
  industry: string;
  experience: number;
  bio: string;
  skills: string[];
}) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.clerkUserId, userId))
    .limit(1);

  if (!user) throw new Error("User not found");

  try {
    // Check if industry exists
    let [insight] = await db
      .select()
      .from(industryInsights)
      .where(eq(industryInsights.industry, data.industry))
      .limit(1);

    // If industry doesn't exist, create it
    if (!insight) {
      const insights = await generateAIInsights(data.industry);
      [insight] = await db
        .insert(industryInsights)
        .values({
          industry: data.industry,
          ...insights,
          nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        })
        .returning();
    }

    // Update the user
    const [updatedUser] = await db
      .update(users)
      .set({
        industry: data.industry,
        experience: data.experience,
        bio: data.bio,
        skills: data.skills,
      })
      .where(eq(users.id, user.id))
      .returning();

    revalidatePath("/");
    return updatedUser;
  } catch (error) {
    console.error("Error updating user and industry:", error);
    throw new Error("Failed to update profile");
  }
}

export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const [user] = await db
    .select({ industry: users.industry })
    .from(users)
    .where(eq(users.clerkUserId, userId))
    .limit(1);

  if (!user) throw new Error("User not found");

  return {
    isOnboarded: !!user?.industry,
  };
}
