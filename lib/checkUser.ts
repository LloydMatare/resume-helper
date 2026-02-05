// lib/checkUser.ts
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const checkUser = async () => {
  const user = await currentUser();

  if (!user) {
    return null;
  }

  try {
    // Find existing user
    const [loggedInUser] = await db
      .select()
      .from(users)
      .where(eq(users.clerkUserId, user.id))
      .limit(1);

    if (loggedInUser) {
      return loggedInUser;
    }

    // Create new user
    const name = `${user.firstName} ${user.lastName}`;
    const email = user.emailAddresses[0]?.emailAddress;

    const [newUser] = await db
      .insert(users)
      .values({
        clerkUserId: user.id,
        name,
        imageUrl: user.imageUrl,
        email,
      })
      .returning();

    return newUser;
  } catch (error) {
    console.error(error);
    return null;
  }
};
