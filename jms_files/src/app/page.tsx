import {
  createClipAction,
  createPromptVideoAction,
  saveSettingsAction
} from "@/app/actions";
import { JobCard } from "@/components/job-card";
import { seedState } from "@/lib/storage";

export default async function Home() {
  const state = await seedState();
  const awaitingReview = state.jobs.filter((job) => job.status === "awaiting-review");
  const scheduled = state.jobs.filter((job) => job.status === "scheduled");
  const published = state.jobs.filter((job) => job.status === "published");

  return (
    <main className="page-shell">
      <section className="hero panel">
        <div>
          <p className="eyebrow">3D AI Video Automation</p>
          <h1>YouTube AI Studio</h1>
          <p className="lead">
            Generate 90+ second vertical videos from prompts, cut 30-minute source videos into
            highlight clips, route every asset through user approval, and keep a precise 18-hour
            publishing rhythm.
          </p>
        </div>
        <div className="hero-stats">
          <div className="stat">
            <span>Resolution</span>
            <strong>{state.settings.targetResolution}</strong>
          </div>
          <div className="stat">
            <span>Aspect Ratio</span>
            <strong>{state.settings.verticalFormat}</strong>
          </div>
          <div className="stat">
            <span>Posting Cadence</span>
            <strong>{state.settings.postingIntervalHours}h</strong>
          </div>
          <div className="stat">
            <span>Min Duration</span>
            <strong>{state.settings.defaultDurationSeconds}s</strong>
          </div>
        </div>
      </section>

      <section className="grid-two">
        <form action={createPromptVideoAction} className="panel stack">
          <div>
            <p className="eyebrow">Prompt-to-Video</p>
            <h2>Create a 3D vertical video</h2>
          </div>
          <label className="stack">
            <span>Prompt</span>
            <textarea
              name="prompt"
              minLength={10}
              required
              rows={6}
              placeholder="Example: Create a cinematic 3D story of a cyberpunk courier racing through a neon city at night, realistic lighting, smooth camera motion, and a shocking twist."
            />
          </label>
          <button type="submit" className="primary">Generate review-ready video job</button>
        </form>

        <form action={createClipAction} className="panel stack">
          <div>
            <p className="eyebrow">Long-Video Clipping</p>
            <h2>Extract highlight clips</h2>
          </div>
          <label className="stack">
            <span>Source video URL</span>
            <input
              name="sourceVideoUrl"
              type="url"
              required
              placeholder="https://example.com/30-minute-video.mp4"
            />
          </label>
          <label className="stack">
            <span>Clipping brief</span>
            <textarea
              name="prompt"
              rows={4}
              placeholder="Example: Find the most emotional or controversial 90-100 second moment and reframe for Shorts."
            />
          </label>
          <button type="submit" className="primary">Analyze and draft clip job</button>
        </form>
      </section>

      <section className="grid-two">
        <form action={saveSettingsAction} className="panel stack">
          <div>
            <p className="eyebrow">Channel Settings</p>
            <h2>Automation rules</h2>
          </div>
          <label className="stack">
            <span>Channel niche</span>
            <input name="niche" defaultValue={state.settings.niche} />
          </label>
          <label className="stack">
            <span>Posting interval in hours</span>
            <input
              name="postingIntervalHours"
              type="number"
              min={18}
              defaultValue={state.settings.postingIntervalHours}
            />
          </label>
          <label className="stack">
            <span>Target resolution</span>
            <select name="targetResolution" defaultValue={state.settings.targetResolution}>
              <option value="1080p">1080p</option>
              <option value="4k">4k</option>
            </select>
          </label>
          <label className="stack">
            <span>Minimum duration in seconds</span>
            <input
              name="defaultDurationSeconds"
              type="number"
              min={90}
              defaultValue={state.settings.defaultDurationSeconds}
            />
          </label>
          <button type="submit">Save automation settings</button>
        </form>

        <aside className="panel stack">
          <div>
            <p className="eyebrow">Pipeline Design</p>
            <h2>Provider-ready architecture</h2>
          </div>
          <ul className="plain-list">
            <li>Prompt videos can be routed to Runway, Veo, Kling, or Pika through provider adapters.</li>
            <li>Long videos can be clipped with ASR, semantic scene detection, and viral scoring.</li>
            <li>Every asset waits for human confirmation before publishing.</li>
            <li>The scheduling model reserves the next slot exactly 18 hours after the last queued post.</li>
            <li>SEO, captions, and thumbnails are bundled into the review package.</li>
          </ul>
        </aside>
      </section>

      <section className="grid-three">
        <div className="panel">
          <p className="eyebrow">Awaiting Review</p>
          <h2>{awaitingReview.length}</h2>
        </div>
        <div className="panel">
          <p className="eyebrow">Scheduled</p>
          <h2>{scheduled.length}</h2>
        </div>
        <div className="panel">
          <p className="eyebrow">Published</p>
          <h2>{published.length}</h2>
        </div>
      </section>

      <section className="stack">
        <div>
          <p className="eyebrow">Review Queue</p>
          <h2>Jobs</h2>
        </div>
        {state.jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </section>
    </main>
  );
}
