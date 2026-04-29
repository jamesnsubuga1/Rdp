import { NextRequest, NextResponse } from "next/server";

import { publishToYoutube } from "@/lib/providers/video-pipeline";
import { getJob, updateJob } from "@/lib/storage";

function createEvent(type: "published" | "failed", message: string) {
  return {
    id: `evt-${Math.random().toString(36).slice(2, 10)}`,
    type,
    message,
    createdAt: new Date().toISOString()
  };
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { jobId?: string };

  if (!body.jobId) {
    return NextResponse.json({ error: "jobId is required" }, { status: 400 });
  }

  const job = await getJob(body.jobId);

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  try {
    const result = await publishToYoutube(job);
    const updated = await updateJob(job.id, (currentJob) => ({
      ...currentJob,
      status: "published",
      notes: [...currentJob.notes, result.message],
      timeline: [
        createEvent("published", `Published to YouTube as ${result.videoId}.`),
        ...currentJob.timeline
      ]
    }));

    return NextResponse.json({ ok: result.ok, publish: result, job: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown publish error";

    await updateJob(job.id, (currentJob) => ({
      ...currentJob,
      status: "failed",
      timeline: [createEvent("failed", message), ...currentJob.timeline]
    }));

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
