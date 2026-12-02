# Media with Cloudinary (or any image CDN)

## The model (explain it this way to the user)

- Cloudinary is the cloud storage **and** an image kitchen: the site stores only each file's
  name (public ID); the URL carries the instructions (`c_limit,w_640/q_auto/f_auto`), and
  Cloudinary returns the photo resized and compressed (AVIF/WebP) for that screen, cached.
  Measured example: a 292 KB original reached a phone as ~100 KB.
- Originals only need to be reasonable (~2000px long side, under ~1.5 MB); delivery is optimized
  automatically. Storage still counts against the plan.
- Free plan: 25 credits/month; 1 credit ≈ 1 GB storage, 1 GB bandwidth or 1000 transformations.

## Project setup (MAY: the reference site's setup, except where marked)

- `src/content/photos.ts`: `photoLibrary = { key: { id: 'project/neutral-name', focus: '50% 30%' } }`.
  Alt texts per key in the dictionaries.
- Custom `next/image` loader (`templates/scripts/cloudinary-loader.ts`): files under `/` served
  as is; local mode reads `/_media/<id>.jpg`; otherwise builds the Cloudinary URL.
- Env: `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (public), `NEXT_PUBLIC_MEDIA_SOURCE=local` only on the
  dev machine; production builds leave it unset → Cloudinary URLs. **MUST** `CLOUDINARY_API_KEY` /
  `CLOUDINARY_API_SECRET` only in `.env.local`, for scripts.
- `public/_media/` (git-ignored) mirrors Cloudinary exactly: `public/_media/<public ID>.jpg`
  (photos) or `.mp4` (videos). It is the working copy; it never reaches git or the host.
- Videos served as files (`/video/upload/<id>.mp4`); upload only the mp4, Cloudinary derives the
  webm on first request (one transformation, cached).

## Scripts (`templates/scripts/media-sync.mjs` + `cloudinary-api.mjs`)

**MAY** The code is the source of truth: every `'project/...'` string in `src/content/*.ts` is used media.

- `npm run media:check`: compares code vs Cloudinary, changes nothing. Lists missing, changed
  (local size ≠ stored bytes), unused, too heavy, and used-but-missing-locally.
- `npm run media:sync`: uploads missing/changed. `-- --delete-unused` also deletes leftovers
  under the project prefix.
- Deleting anything outside that flow: first list exactly what will be deleted (read-only), show
  it, then delete that explicit list.

## Rules

- **MUST** Never health or other sensitive data in public IDs (URLs are public). **SHOULD**
  Neutral, lowercase, hyphenated IDs. Keep existing IDs: renaming in the CDN + code is optional churn.
- **MAY** Every photo gets a focal point (where the faces are) so any frame shape crops well.
- **MAY** One photo, one place: never twice on a page, at most two pages (test enforces it).
- A new Cloudinary account comes with ~64 sample assets (~170 MB): delete them (with the user's
  OK); `main-sample` gets recreated by the onboarding, harmless.
- **MUST** Account ownership: if the account is the developer's, plan to add the client as a user or
  transfer it at handoff.
