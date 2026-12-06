# Abd Allah Karajay — Portfolio

Complete editable static website: HTML, CSS, JavaScript and local image assets.
Exported from saved Site version 10, source commit eef7a3d83bac9010af2596d2f81c2ef93b22712a.

## Run locally

From this directory:

    python3 -m http.server 8080 --directory dist

Open http://localhost:8080. No npm installation, build step, backend or database is required.

## Edit

- dist/index.html: main page content and layout
- dist/resume.html: résumé
- dist/app.js: interactions and case-study content
- dist/style.css: base styles
- dist/visual-refinement.css: device mockups and project layouts
- dist/spatial-art.css: CSS 3D hero and illustration materials
- dist/blueprint-scenes.js and .css: scroll illustrations
- dist/assets/: project screenshots and local runtime assets

CSS files load in the order declared in index.html; later files override earlier styles. The hero uses CSS 3D geometry. The request demo is browser-local and clears on reload.

## Deploy on your existing Nginx VPS

The VPS serves portfolio-site/dist/ for abdkrj.site (nginx root: /var/lib/browser-mcp/files/projects/abd-portfolio/dist, a symlink to this folder in the workspace clone). Changes saved there are live at once.


This export does not include credentials, platform hosting configuration or old internal authoring notes/history. Existing third-party license notices are retained under dist/assets/. Client screenshots are portfolio evidence and are not licensed for unrelated reuse.
