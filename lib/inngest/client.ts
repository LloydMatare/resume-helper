import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "mentor-ai", // Unique app ID
  name: "Mentor Ai",
  credentials: {
    gemini: {
      apiKey: process.env.GEMINI_API_KEY,
    },
  },
});
