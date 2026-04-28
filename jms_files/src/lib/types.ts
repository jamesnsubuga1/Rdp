export type JobType = "prompt-video" | "clip-video";
export type JobStatus =
  | "draft"
  | "queued"
  | "processing"
  | "awaiting-review"
  | "approved"
  | "scheduled"
  | "published"
  | "failed";

export type OutputAsset = {
  id: string;
  kind: "video" | "thumbnail" | "captions";
  label: string;
  url: string;
  notes?: string;
};

export type JobTimelineEvent = {
  id: string;
  type: "created" | "executed" | "approved" | "scheduled" | "published" | "failed";
  message: string;
  createdAt: string;
};

export type ClipInsight = {
  start: number;
  end: number;
  hook: string;
  reason: string;
  engagementScore: number;
  retentionForecast: number;
  topicCluster: string;
};

export type WorkflowJob = {
  id: string;
  type: JobType;
  title: string;
  prompt: string;
  sourceVideoUrl?: string;
  status: JobStatus;
  createdAt: string;
  scheduledFor?: string;
  durationSeconds: number;
  aspectRatio: "9:16";
  resolution: "1080p" | "4k";
  reviewRequired: boolean;
  viralityScore: number;
  seoTitle: string;
  seoDescription: string;
  seoTags: string[];
  notes: string[];
  insights: ClipInsight[];
  assets: OutputAsset[];
  provider: string;
  providerModel: string;
  externalJobId?: string;
  timeline: JobTimelineEvent[];
};

export type ChannelSettings = {
  niche: string;
  postingIntervalHours: number;
  targetResolution: "1080p" | "4k";
  verticalFormat: "9:16";
  defaultDurationSeconds: number;
  autoSchedule: boolean;
  requireApprovalBeforePublishing: boolean;
};

export type AppState = {
  settings: ChannelSettings;
  jobs: WorkflowJob[];
};
