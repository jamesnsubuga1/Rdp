import { WorkflowJob } from "@/lib/types";

type ProviderExecutionResult = {
  externalJobId: string;
  assets: WorkflowJob["assets"];
  notes: string[];
};

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildMockVideoUrl(job: WorkflowJob) {
  const slug = encodeURIComponent(job.prompt.slice(0, 32) || job.id);
  return `https://example.com/renders/${job.id}/${slug}.mp4`;
}

function buildMockThumbnailUrl(job: WorkflowJob, variant: string) {
  return `https://example.com/renders/${job.id}/thumbnail-${variant}.png`;
}

function buildMockCaptionUrl(job: WorkflowJob) {
  return `https://example.com/renders/${job.id}/captions.vtt`;
}

export async function executeVideoJob(job: WorkflowJob): Promise<ProviderExecutionResult> {
  const providerName = process.env.VIDEO_MODEL_PROVIDER || job.provider || "runway";
  const modelName = process.env.VIDEO_MODEL_NAME || job.providerModel || "gen-4-turbo";
  const externalJobId = `${providerName}-${createId("remote")}`;

  const assets: WorkflowJob["assets"] = [
    {
      id: createId("asset"),
      kind: "video",
      label: job.type === "prompt-video" ? "Rendered master video" : "Rendered highlight clip",
      url: buildMockVideoUrl(job),
      notes: `${providerName}/${modelName} placeholder result. Replace with real provider response URLs.`
    },
    {
      id: createId("asset"),
      kind: "captions",
      label: "Synced captions",
      url: buildMockCaptionUrl(job),
      notes: "Expected output from an STT/caption renderer such as AssemblyAI or Whisper."
    },
    {
      id: createId("asset"),
      kind: "thumbnail",
      label: "Thumbnail variant A",
      url: buildMockThumbnailUrl(job, "a"),
      notes: "First A/B thumbnail candidate."
    },
    {
      id: createId("asset"),
      kind: "thumbnail",
      label: "Thumbnail variant B",
      url: buildMockThumbnailUrl(job, "b"),
      notes: "Second A/B thumbnail candidate."
    }
  ];

  const notes = [
    `Executed through ${providerName} using model ${modelName}.`,
    job.type === "prompt-video"
      ? "Prompt execution preserves 9:16 framing and minimum 90-second runtime."
      : "Clip execution assumes semantic segmentation, highlight detection, and auto-reframing."
  ];

  return {
    externalJobId,
    assets,
    notes
  };
}

export async function publishToYoutube(job: WorkflowJob) {
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

  return {
    ok: Boolean(refreshToken),
    channel: "Configured YouTube channel",
    videoId: `yt-${createId("video")}`,
    message: refreshToken
      ? "Mock publish succeeded using configured OAuth refresh token."
      : "No YouTube refresh token configured, so publish was simulated only."
  };
}
