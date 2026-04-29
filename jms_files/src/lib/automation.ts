import { AppState, ClipInsight, JobType, WorkflowJob } from "@/lib/types";

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso() {
  return new Date().toISOString();
}

function createEvent(type: WorkflowJob["timeline"][number]["type"], message: string) {
  return {
    id: createId("evt"),
    type,
    message,
    createdAt: nowIso()
  };
}

function addHours(date: Date, hours: number) {
  const next = new Date(date);
  next.setHours(next.getHours() + hours);
  return next;
}

export function computeNextPublishSlot(jobs: WorkflowJob[], intervalHours: number) {
  const scheduledDates = jobs
    .map((job) => job.scheduledFor)
    .filter((value): value is string => Boolean(value))
    .map((value) => new Date(value))
    .sort((a, b) => a.getTime() - b.getTime());

  const lastSlot = scheduledDates.at(-1) ?? new Date();
  return addHours(lastSlot, intervalHours).toISOString();
}

export function buildInsightsFromPrompt(prompt: string): ClipInsight[] {
  const topic = prompt.split(" ").slice(0, 4).join(" ") || "AI short";

  return [
    {
      start: 0,
      end: 12,
      hook: "Start with the strongest claim in the first 3 seconds.",
      reason: "High-energy intro optimized for Shorts retention.",
      engagementScore: 91,
      retentionForecast: 88,
      topicCluster: topic
    },
    {
      start: 12,
      end: 55,
      hook: "Deliver the visual payoff while captions reinforce the message.",
      reason: "Pairs motion and narration for better completion rate.",
      engagementScore: 87,
      retentionForecast: 81,
      topicCluster: topic
    },
    {
      start: 55,
      end: 95,
      hook: "End with a surprising reveal or takeaway.",
      reason: "Designed to feel complete without losing momentum.",
      engagementScore: 84,
      retentionForecast: 79,
      topicCluster: topic
    }
  ];
}

export function buildInsightsFromSource(sourceVideoUrl: string, prompt: string): ClipInsight[] {
  const sourceName = sourceVideoUrl.replace(/^https?:\/\//, "").slice(0, 36);

  return [
    {
      start: 142,
      end: 236,
      hook: "Use the most emotional beat as the opening frame.",
      reason: `Detected highlight cluster from ${sourceName}.`,
      engagementScore: 93,
      retentionForecast: 86,
      topicCluster: prompt || "highlight segment"
    },
    {
      start: 486,
      end: 580,
      hook: "Lead with tension, then reveal the punchline.",
      reason: "Semantic break makes the clip feel self-contained.",
      engagementScore: 89,
      retentionForecast: 83,
      topicCluster: prompt || "controversial moment"
    }
  ];
}

export function buildSeo(prompt: string, type: JobType) {
  const topic = prompt.trim() || "AI generated short";
  const verb = type === "prompt-video" ? "Generated" : "Clipped";

  return {
    title: `${verb} Viral Short: ${topic.slice(0, 60)}`,
    description: `Auto-produced vertical video optimized for YouTube Shorts. Topic: ${topic}. Includes hook pacing, retention-aware structure, captions, and thumbnail variants.`,
    tags: ["youtube shorts", "ai video", "viral clips", topic]
  };
}

export function scoreVirality(prompt: string, insights: ClipInsight[]) {
  const promptBonus = /shock|secret|amazing|viral|controversial|insane|story/i.test(prompt) ? 6 : 0;
  const averageEngagement =
    insights.reduce((sum, insight) => sum + insight.engagementScore + insight.retentionForecast, 0) /
    (insights.length * 2);

  return Math.min(99, Math.round(averageEngagement + promptBonus));
}

export function createDraftJob(state: AppState, input: {
  type: JobType;
  prompt: string;
  sourceVideoUrl?: string;
}) {
  const insights =
    input.type === "prompt-video"
      ? buildInsightsFromPrompt(input.prompt)
      : buildInsightsFromSource(input.sourceVideoUrl ?? "", input.prompt);
  const seo = buildSeo(input.prompt, input.type);
  const viralityScore = scoreVirality(input.prompt, insights);
  const scheduledFor = computeNextPublishSlot(state.jobs, state.settings.postingIntervalHours);

  const job: WorkflowJob = {
    id: createId(input.type === "prompt-video" ? "gen" : "clip"),
    type: input.type,
    title: seo.title,
    prompt: input.prompt,
    sourceVideoUrl: input.sourceVideoUrl,
    status: "awaiting-review",
    createdAt: nowIso(),
    scheduledFor,
    durationSeconds: Math.max(90, state.settings.defaultDurationSeconds),
    aspectRatio: "9:16",
    resolution: state.settings.targetResolution,
    reviewRequired: state.settings.requireApprovalBeforePublishing,
    viralityScore,
    seoTitle: seo.title,
    seoDescription: seo.description,
    seoTags: seo.tags,
    notes: [
      input.type === "prompt-video"
        ? "Ready to send to a video generation provider such as Runway, Kling, Pika, or Veo."
        : "Ready to send to a clipping pipeline with scene detection, ASR, and reframing.",
      "Approval is required before this job can be published to YouTube."
    ],
    insights,
    assets: [
      {
        id: createId("asset"),
        kind: "video",
        label: input.type === "prompt-video" ? "Generated preview" : "Highlight clip preview",
        url: "https://example.com/video-preview.mp4",
        notes: "Replace with signed URLs from your rendering pipeline."
      },
      {
        id: createId("asset"),
        kind: "captions",
        label: "Dynamic captions",
        url: "https://example.com/captions.vtt"
      },
      {
        id: createId("asset"),
        kind: "thumbnail",
        label: "Thumbnail A/B set",
        url: "https://example.com/thumbnail-a.png",
        notes: "Generate 2-3 variants before final publishing."
      }
    ],
    provider: process.env.VIDEO_MODEL_PROVIDER || "runway",
    providerModel: process.env.VIDEO_MODEL_NAME || "gen-4-turbo",
    timeline: [
      createEvent(
        "created",
        input.type === "prompt-video"
          ? "Prompt video job created and queued for provider execution."
          : "Highlight clip job created and queued for source analysis."
      )
    ]
  };

  return job;
}
