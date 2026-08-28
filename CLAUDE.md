# Birthday Website — Build & Deploy Instructions

## Context
This is a single-page birthday site for my sister Sam. It has two parts:
1. A hero section with an embedded YouTube video (already handled, video ID goes directly into `index.html`)
2. A scrolly section below that reveals photos one at a time as the user scrolls

All photos already live locally in this project folder, organized into subfolders (e.g. `photos/baby/`, `photos/family/`, `photos/highschool/`, etc). We are NOT uploading these to an external host (no Cloudinary, no Supabase). They'll be committed straight into this repo and served by GitHub Pages alongside the HTML, referenced by relative path.

## What to do

### 1. Scan the photos
Look inside the `photos/` folder (and all its subfolders) and build a full list of every image file found (jpg, jpeg, png, heic if present — flag any HEIC files, since browsers don't render those natively and they may need converting to jpg).

### 2. Generate the photo-block markup
For every photo found, add a block like this into the `<section class="photo-section" id="photos">` in `index.html`:

```html
<figure class="photo-block">
  <img src="photos/RELATIVE/PATH/TO/FILE.jpg" alt="" loading="lazy">
</figure>
```

- Use the relative path from the project root exactly as it sits on disk, so the subfolder structure is preserved.
- Add `loading="lazy"` to every single image tag without exception. This is important: it prevents the browser from trying to load all photos at once on page load, since the folder is large (~800MB uncompressed).
- Captions are optional, only add a `<figcaption>` if there's an obvious one to write from the folder name (e.g. photos in a `baby/` folder could get a generic caption like "The early days"), otherwise leave captions off rather than inventing generic ones for every photo.
- Do not include every single photo if the folder has a huge number in one subfolder, use judgment: prioritize a well-paced, curated scroll over dumping the entire library in. Ask me before pruning any given folder down if it's ambiguous.

### 3. Test locally
Do NOT just double-click `index.html` to open it in a browser, relative image paths and some browser security rules behave inconsistently with the `file://` protocol. Instead, serve it locally:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000` in a browser. Check:
- Video loads and plays
- Photos load progressively as you scroll (not all at once)
- Layout looks right on a narrow/mobile viewport (use browser devtools device toolbar to check)

### 4. Prep for deploy
- Confirm `.gitignore` isn't accidentally excluding the `photos/` folder or any image extensions
- Confirm the repo's total size is reasonable (should be well under GitHub's 1GB soft limit even with all photos included)
- Commit everything: `index.html`, the `photos/` folder, and any other assets

### 5. Deploy via GitHub Pages
1. Push the repo to GitHub if not already done
2. In the repo on GitHub: Settings → Pages
3. Under "Build and deployment," set Source to "Deploy from a branch," pick `main` and `/ (root)`
4. Save, wait a minute or two, GitHub will give you a live URL (`https://username.github.io/reponame/`)
5. Open that URL and re-check the same things from step 3 (video, lazy-loaded photos, mobile layout) on the live version, not just localhost

### 6. Final check before sharing
- Open the live link on an actual phone, not just resized desktop browser
- Confirm the YouTube video ID is correctly filled in (not still `VIDEO_ID_HERE`)
- Scroll all the way through once, start to finish, to catch any broken image paths

## Notes
- Video stays on YouTube (Unlisted), embedded via iframe, not stored in this repo.
- No backend, no database, no build tooling. This stays a static site on purpose.
- If HEIC files are found among the photos, convert them to JPG before referencing them (e.g. via `sips -s format jpeg input.heic --out output.jpg` on Mac), since they won't display in most browsers otherwise.
- Disregard the videos and greetings files in this same folder as they take up too much space and a video has already been created with them, we just need a way to prototype a scrolyl website, working on phone or websitefor the photos in the photos folder