"use server";

import { revalidatePath } from "next/cache";

import { publishToYoutube, executeVideoJob } from "@/lib/providers/video-pipeline";
import { createJob, getJob, updateJob, updateJobStatus, updateSettings } from "@/lib/storage";

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function createEvent(type: "approved" | "executed" | "published" | "scheduled" | "failed", message: string) {
  return {
    id: `evt-${Math.random().toString(36).slice(2, 10)}`,
    type,
    message,
    createdAt: new Date().toISOString()
  };
}

export async function createPromptVideoAction(formData: FormData) {
  const prompt = getString(formData, "prompt");

  if (!prompt) {
    throw new Error("Prompt is required.");
  }

  await createJob({
    type: "prompt-video",
    prompt
  });
  revalidatePath("/");
}

export async function createClipAction(formData: FormData) {
  const prompt = getString(formData, "prompt");
  const sourceVideoUrl = getString(formData, "sourceVideoUrl");

  if (!sourceVideoUrl) {
    throw new Error("Source video URL is required.");
  }

  await createJob({
    type: "clip-video",
    prompt,
    sourceVideoUrl
  });
  revalidatePath("/");
}

export async function approveJobAction(formData: FormData) {
  const jobId = getString(formData, "jobId");
  await updateJob(jobId, (job) => ({
    ...job,
    status: "scheduled",
    timeline: [
      createEvent("approved", "User approved this job for the publishing queue."),
      createEvent("scheduled", `Reserved for publish slot ${job.scheduledFor ?? "pending"}.`),
      ...job.timeline
    ]
  }));
  revalidatePath("/");
}

export async function rejectJobAction(formData: FormData) {
  const jobId = getString(formData, "jobId");
  await updateJobStatus(jobId, "draft");
  revalidatePath("/");
}

export async function markPublishedAction(formData: FormData) {
  const jobId = getString(formData, "jobId");
  await updateJobStatus(jobId, "published");
  revalidatePath("/");
}

export async function saveSettingsAction(formData: FormData) {
  const niche = getString(formData, "niche");
  const postingIntervalHours = Number(getString(formData, "postingIntervalHours") || "18");
  const targetResolution = getString(formData, "targetResolution") === "1080p" ? "1080p" : "4k";
  const defaultDurationSeconds = Math.max(90, Number(getString(formData, "defaultDurationSeconds") || "90"));

  await updateSettings({
    niche,
    postingIntervalHours,
    targetResolution,
    defaultDurationSeconds
  });
  revalidatePath("/");
}

export async function executeJobAction(formData: FormData) {
  const jobId = getString(formData, "jobId");
  const job = await getJob(jobId);

  if (!job) {
    throw new Error("Job not found.");
  }

  try {
    const result = await executeVideoJob(job);

    await updateJob(job.id, (currentJob) => ({
      ...currentJob,
      status: "awaiting-review",
      externalJobId: result.externalJobId,
      assets: result.assets,
      notes: [...currentJob.notes, ...result.notes],
      timeline: [
        createEvent("executed", `Execution finished via ${currentJob.provider}/${currentJob.providerModel}.`),
        ...currentJob.timeline
      ]
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown execution error";

    await updateJob(job.id, (currentJob) => ({
      ...currentJob,
      status: "failed",
      timeline: [createEvent("failed", message), ...currentJob.timeline]
    }));
  }

  revalidatePath("/");
}

export async function publishJobAction(formData: FormData) {
  const jobId = getString(formData, "jobId");
  const job = await getJob(jobId);

  if (!job) {
    throw new Error("Job not found.");
  }

  try {
    const result = await publishToYoutube(job);

    await updateJob(job.id, (currentJob) => ({
      ...currentJob,
      status: "published",
      notes: [...currentJob.notes, result.message],
      timeline: [
        createEvent("published", `Publish request completed for ${result.videoId}.`),
        ...currentJob.timeline
      ]
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown publish error";

    await updateJob(job.id, (currentJob) => ({
      ...currentJob,
      status: "failed",
      timeline: [createEvent("failed", message), ...currentJob.timeline]
    }));
  }

  revalidatePath("/");
}
