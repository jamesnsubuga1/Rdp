import { promises as fs } from "fs";
import path from "path";

import { createDraftJob } from "@/lib/automation";
import { AppState, ChannelSettings, JobTimelineEvent, JobType, WorkflowJob } from "@/lib/types";

const dataPath = path.join(process.cwd(), "data", "app-state.json");

const defaultSettings: ChannelSettings = {
  niche: "AI-generated storytelling",
  postingIntervalHours: 18,
  targetResolution: "4k",
  verticalFormat: "9:16",
  defaultDurationSeconds: 90,
  autoSchedule: true,
  requireApprovalBeforePublishing: true
};

const defaultState: AppState = {
  settings: defaultSettings,
  jobs: []
};

function normalizeState(state: AppState): AppState {
  return {
    settings: {
      ...defaultSettings,
      ...state.settings
    },
    jobs: state.jobs.map((job) => ({
      ...job,
      provider: job.provider || process.env.VIDEO_MODEL_PROVIDER || "runway",
      providerModel: job.providerModel || process.env.VIDEO_MODEL_NAME || "gen-4-turbo",
      timeline: job.timeline || [],
      assets: job.assets || [],
      notes: job.notes || [],
      insights: job.insights || [],
      seoTags: job.seoTags || []
    }))
  };
}

async function ensureDataFile() {
  await fs.mkdir(path.dirname(dataPath), { recursive: true });

  try {
    await fs.access(dataPath);
  } catch {
    await fs.writeFile(dataPath, JSON.stringify(defaultState, null, 2), "utf8");
  }
}

export async function readState() {
  await ensureDataFile();
  const raw = await fs.readFile(dataPath, "utf8");
  return normalizeState(JSON.parse(raw) as AppState);
}

export async function writeState(state: AppState) {
  await ensureDataFile();
  await fs.writeFile(dataPath, JSON.stringify(state, null, 2), "utf8");
}

export async function seedState() {
  const state = await readState();

  if (state.jobs.length > 0) {
    return state;
  }

  const promptJob = createDraftJob(state, {
    type: "prompt-video",
    prompt: "A cinematic 3D futuristic city story with neon lights, drones, and a surprising reveal."
  });
  const clipJob = createDraftJob(state, {
    type: "clip-video",
    prompt: "Podcast highlight about AI replacing repetitive work.",
    sourceVideoUrl: "https://example.com/30-minute-podcast.mp4"
  });

  const seededState = {
    ...state,
    jobs: [promptJob, clipJob]
  };

  await writeState(seededState);
  return seededState;
}

export async function createJob(input: {
  type: JobType;
  prompt: string;
  sourceVideoUrl?: string;
}) {
  const state = await readState();
  const job = createDraftJob(state, input);

  state.jobs.unshift(job);
  await writeState(state);

  return job;
}

export async function updateJobStatus(jobId: string, status: WorkflowJob["status"]) {
  const state = await readState();
  state.jobs = state.jobs.map((job) => (job.id === jobId ? { ...job, status } : job));
  await writeState(state);
}

export async function getJob(jobId: string) {
  const state = await readState();
  return state.jobs.find((job) => job.id === jobId) ?? null;
}

export async function updateJob(jobId: string, updater: (job: WorkflowJob) => WorkflowJob) {
  const state = await readState();
  let updatedJob: WorkflowJob | null = null;

  state.jobs = state.jobs.map((job) => {
    if (job.id !== jobId) {
      return job;
    }

    updatedJob = updater(job);
    return updatedJob;
  });

  await writeState(state);
  return updatedJob;
}

export async function appendTimelineEvent(jobId: string, event: JobTimelineEvent) {
  return updateJob(jobId, (job) => ({
    ...job,
    timeline: [event, ...job.timeline]
  }));
}

export async function updateSettings(settings: Partial<ChannelSettings>) {
  const state = await readState();
  state.settings = { ...state.settings, ...settings };
  await writeState(state);
  return state.settings;
}
