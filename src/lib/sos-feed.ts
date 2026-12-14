import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";

export const SOS_FEED_TAG = "public-sos-feed";

// Only shared, public chat data belongs here. Ownership is calculated per request.
export const getPublicSosChats = unstable_cache(
  () => db.sosChat.findMany({
    where: { isPublic: true }, orderBy: { updatedAt: "desc" }, take: 50,
    select: { id: true, category: true, guestName: true, learnerId: true, guestTokenHash: true, createdAt: true, updatedAt: true,
      learner: { select: { name: true } },
      messages: { orderBy: { createdAt: "asc" }, select: { id: true, sender: true, body: true, createdAt: true } },
    },
  }),
  ["public-sos-chats-v1"],
  { tags: [SOS_FEED_TAG], revalidate: 5 },
);
