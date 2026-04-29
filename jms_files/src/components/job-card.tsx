import { WorkflowJob } from "@/lib/types";

import {
  approveJobAction,
  executeJobAction,
  markPublishedAction,
  publishJobAction,
  rejectJobAction
} from "@/app/actions";

function formatDate(value?: string) {
  if (!value) {
    return "Not scheduled";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function formatSeconds(seconds: number) {
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

export function JobCard({ job }: { job: WorkflowJob }) {
  return (
    <article className="panel">
      <div className="row">
        <div>
          <p className="eyebrow">{job.type === "prompt-video" ? "Prompt Video" : "Highlight Clip"}</p>
          <h3>{job.title}</h3>
        </div>
        <span className={`status status-${job.status}`}>{job.status}</span>
      </div>

      <p className="muted">{job.prompt}</p>

      <div className="metrics">
        <div>
          <span className="metric-label">Virality Score</span>
          <strong>{job.viralityScore}/99</strong>
        </div>
        <div>
          <span className="metric-label">Duration</span>
          <strong>{formatSeconds(job.durationSeconds)}</strong>
        </div>
        <div>
          <span className="metric-label">Format</span>
          <strong>{job.resolution} / {job.aspectRatio}</strong>
        </div>
        <div>
          <span className="metric-label">Publish Slot</span>
          <strong>{formatDate(job.scheduledFor)}</strong>
        </div>
      </div>

      <section className="stack">
        <div>
          <h4>Retention Insights</h4>
          <ul className="plain-list">
            {job.insights.map((insight) => (
              <li key={`${job.id}-${insight.start}`}>
                <strong>{insight.topicCluster}</strong>: {insight.reason} ({insight.engagementScore}% engagement,{" "}
                {insight.retentionForecast}% retention)
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Publish Package</h4>
          <ul className="plain-list">
            <li><strong>Provider:</strong> {job.provider} / {job.providerModel}</li>
            <li><strong>SEO title:</strong> {job.seoTitle}</li>
            <li><strong>Tags:</strong> {job.seoTags.join(", ")}</li>
            {job.assets.map((asset) => (
              <li key={asset.id}>
                <strong>{asset.label}:</strong> {asset.notes ?? asset.url}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Timeline</h4>
          <ul className="plain-list">
            {job.timeline.map((event) => (
              <li key={event.id}>
                <strong>{event.type}</strong>: {event.message}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="button-row">
        <form action={executeJobAction}>
          <input type="hidden" name="jobId" value={job.id} />
          <button type="submit">Run Provider Job</button>
        </form>
        <form action={approveJobAction}>
          <input type="hidden" name="jobId" value={job.id} />
          <button type="submit" className="primary">Approve & Schedule</button>
        </form>
        <form action={publishJobAction}>
          <input type="hidden" name="jobId" value={job.id} />
          <button type="submit">Publish to YouTube</button>
        </form>
        <form action={rejectJobAction}>
          <input type="hidden" name="jobId" value={job.id} />
          <button type="submit">Send Back</button>
        </form>
        <form action={markPublishedAction}>
          <input type="hidden" name="jobId" value={job.id} />
          <button type="submit">Mark Published</button>
        </form>
      </div>
    </article>
  );
}
