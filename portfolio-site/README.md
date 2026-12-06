# Abd Allah Karajay — Portfolio

Complete editable static website: HTML, CSS, JavaScript and local image assets.
Exported from saved Site version 10, source commit eef7a3d83bac9010af2596d2f81c2ef93b22712a.

## Run locally

From this directory:

    python3 -m http.server 8080 --directory dist

Open http://localhost:8080. No npm installation, build step, backend or database is required.

## Edit

Design rules: DESIGN.md (the "Ablaq" identity: limestone, basalt, copper; Fraunces, Inter, JetBrains Mono).

- dist/index.html: page content and layout (split layout: text left, 3D stage right)
- dist/site.css: all styles; tokens in :root match DESIGN.md
- dist/stack3d.js: the Three.js stack (four layers: App, API, Data, Release), its poses per section, materials and lighting
- dist/page.js: request demo, case studies (content lives here), copy-email
- dist/resume.html: résumé (self-contained)
- dist/vendor/: Three.js 0.170 and RoomEnvironment, self-hosted; dist/fonts/: self-hosted fonts with their OFL licences
- dist/assets/: project screenshots

After any change to site.css, page.js or stack3d.js, run `python3 stamp.py` so browsers load the new version (the server caches CSS/JS for a day).

## Deploy on your existing Nginx VPS

The VPS serves portfolio-site/dist/ for abdkrj.site (nginx root: /var/lib/browser-mcp/files/projects/abd-portfolio/dist, a symlink to this folder in the workspace clone). Changes saved there are live at once.


This export does not include credentials, platform hosting configuration or old internal authoring notes/history. Existing third-party license notices are retained under dist/assets/. Client screenshots are portfolio evidence and are not licensed for unrelated reuse.
