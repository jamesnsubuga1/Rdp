import { NextRequest, NextResponse } from "next/server";

import { executeVideoJob } from "@/lib/providers/video-pipeline";
import { getJob, updateJob } from "@/lib/storage";

function createEvent(type: "executed" | "failed", message: string) {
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
    const result = await executeVideoJob(job);
    const updated = await updateJob(job.id, (currentJob) => ({
      ...currentJob,
      status: "awaiting-review",
      externalJobId: result.externalJobId,
      assets: result.assets,
      notes: [...currentJob.notes, ...result.notes],
      timeline: [
        createEvent("executed", `Execution completed for ${currentJob.provider}/${currentJob.providerModel}.`),
        ...currentJob.timeline
      ]
    }));

    return NextResponse.json({ ok: true, job: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown execution error";

    await updateJob(job.id, (currentJob) => ({
      ...currentJob,
      status: "failed",
      timeline: [createEvent("failed", message), ...currentJob.timeline]
    }));

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
