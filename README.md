# Resumade: privacy-first resume builder

React + Vite, frontend only. No backend, no database, no accounts, no AI. Resume data stays in the browser (localStorage).

## Run locally
    npm install
    npm run dev

## Deploy on Render (Static Site)
1. Push this folder to a GitHub/GitLab repo.
2. In Render: New > Static Site > select the repo.
3. Build Command: `npm install && npm run build`
4. Publish Directory: `dist`
(`render.yaml` in this folder holds the same settings if you prefer a Blueprint.)

## SEO and tips
- Ko-fi: put your username in `src/site.js`. The buttons are plain links, so no Ko-fi script runs on the site.
- Canonical links, social preview tags and `sitemap.xml` use `RENDER_EXTERNAL_URL` automatically on Render. With a custom domain, add the environment variable `SITE_URL` (for example `https://yourdomain.com`) and redeploy.
- After deploying, add the site in Google Search Console and submit `/sitemap.xml`.

## Structure
- `src/schema.js` the single resume data structure, validation, ordering
- `src/components/` editor forms, live preview, template selector, download controls
- `src/templates/` TraditionalTemplate (two-column), ATSTemplate (single column) and OJTTemplate (internship); `ojtModel.js` builds the OJT content once for the preview, PDF and DOCX
- `src/utils/` storage.js, pdfGenerator.js (jsPDF), docxGenerator.js (docx)
- `src/components/PhotoControl/` optional profile photo (upload, preview, replace, remove, circle or square)
- `src/utils/photo.js` validates and shrinks photos in the browser, and prepares the square crop used in exports

## Profile photo
Optional, Traditional and OJT only. Files are checked (JPG, JPEG, PNG, WEBP, up to 5 MB, real image data), shrunk on a canvas and stored as a small data URL in the resume data. Nothing is uploaded. The ATS-friendly preview, PDF and DOCX never include it; switching back restores it unless it was removed. In PDF and DOCX it is embedded as a separate image (not a page screenshot).

## OJT / Internship template
Its own section order and visibility (`d.ojt`), so reordering never affects the other templates. Name, contact details, education, skills, projects, certifications, experience and awards are shared with the other templates, so switching loses nothing. The OJT-only data (academic heading fields, soft skills, organizations, additional information, internship requirements, project type and role) is kept when you switch away.
