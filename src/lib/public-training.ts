import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";

export const TRAINING_CONTENT_TAG = "public-training-content";

export const getPublishedTopics = unstable_cache(
  () => db.topic.findMany({ where: { published: true, deletedAt: null }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { scenarios: { where: { published: true, deletedAt: null } } } } } }),
  ["published-topics-v1"],
  { tags: [TRAINING_CONTENT_TAG], revalidate: 60 },
);

export const getPublishedScenarios = unstable_cache(
  (topic: string | null) => db.scenario.findMany({
    where: { published: true, deletedAt: null, topic: { published: true, deletedAt: null, ...(topic ? { slug: topic } : {}) } },
    select: { id: true, slug: true, title: true, platform: true, topicId: true, xp: true },
    orderBy: [{ topic: { sortOrder: "asc" } }, { createdAt: "asc" }],
  }),
  ["published-scenarios-v1"],
  { tags: [TRAINING_CONTENT_TAG], revalidate: 60 },
);

export const getPublishedScenario = unstable_cache(
  (id: string) => db.scenario.findFirst({
    where: { OR: [{ id }, { slug: id }], published: true, deletedAt: null, topic: { published: true, deletedAt: null } },
    select: { id: true, slug: true, title: true, platform: true, senderName: true, context: true, question: true, xp: true, redFlags: true,
      topic: { select: { slug: true, title: true } },
      options: { select: { id: true, label: true, text: true }, orderBy: { sortOrder: "asc" } },
    },
  }),
  ["published-scenario-detail-v1"],
  { tags: [TRAINING_CONTENT_TAG], revalidate: 60 },
);

// Server-only scoring data. Never return this result from the public scenario API.
export const getScoringScenario = unstable_cache(
  (id: string) => db.scenario.findFirst({
    where: { id, published: true, deletedAt: null },
    select: { id: true, topicId: true, xp: true, explanation: true, redFlags: true, lesson: true,
      options: { select: { id: true, label: true, correct: true, feedback: true, consequence: true } },
    },
  }),
  ["scoring-scenario-v1"],
  { tags: [TRAINING_CONTENT_TAG], revalidate: 60 },
);
