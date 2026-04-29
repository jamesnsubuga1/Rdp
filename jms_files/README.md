# YouTube AI Studio

A starter app for automating a YouTube Shorts workflow around:

- 3D prompt-to-video generation in `9:16`
- clipping 30-minute source videos into `90+ second` highlight shorts
- user confirmation before publishing
- 18-hour scheduling cadence
- SEO, captions, thumbnails, and virality scoring

## What this MVP includes

- A Next.js dashboard for creating prompt-video and highlight-clip jobs
- Local JSON storage so the project works without a database
- Review queue with approve, send-back, and mark-published actions
- Execution actions and API routes for running provider jobs and publishing jobs
- Auto-scheduling logic that reserves the next publish slot every 18 hours
- Provider-ready integration points for video generation and clipping vendors

## What still needs real provider wiring

This scaffold is designed to plug into actual APIs, but those integrations are not yet implemented:

- prompt-to-video provider such as Runway, Veo, Kling, or Pika
- speech-to-text and semantic scene detection
- caption rendering and thumbnail generation
- YouTube OAuth2 callback handling and upload endpoint
- trend lookup and ad-safety/copyright checks

## API endpoints

- `POST /api/jobs/run` with `{ "jobId": "..." }`
- `POST /api/jobs/publish` with `{ "jobId": "..." }`
- `GET /api/auth/youtube/callback` for the OAuth redirect target

These routes currently return mock/provider-stub results so you can build the rest of the workflow before connecting real vendors.

## Run locally

Install Node.js with `npm` available in your shell, then:

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Suggested next build steps

1. Add real provider adapters under `src/lib/providers/`
2. Add background job processing with BullMQ, Trigger.dev, or Temporal
3. Store assets and renders in S3, Cloudinary, or Supabase Storage
4. Add YouTube OAuth2 login and upload flows
5. Add waveform-based review, thumbnail previews, and generated caption editing
