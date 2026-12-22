# Kenneth Johnson Portfolio

Static personal portfolio site for GitHub Pages.

Live site: [kennethjohnsontech.github.io](https://kennethjohnsontech.github.io/)

## Structure

- `index.html` - home page: a pixel "ken-os" desktop with draggable icons and windows
- `desktop.js` - window manager, pixel icons, start menu and terminal for the home page (every icon is also a plain link, so pages work without it)
- `scene.js` - the 3D version of the desktop: meadow, clouds and icon models drawn behind the real links and windows. If 3D can't run, the flat desktop shows instead
- `vendor/three.min.js` - the parts of Three.js r188 that `scene.js` uses, bundled with esbuild. Using another Three.js class in `scene.js` means rebuilding this file with it included
- `images/wallpaper.svg` - the meadow wallpaper used on every page, and the home page's fallback when 3D is off
- `work.html` - selected work index
- `work/` - project detail pages
- `writing.html` - writing index
- `styles.css` - shared window chrome, desktop layout, and the inner-page reskin
- `signature.png` - signature image used on the home page

## Files for AI agents

- `llms.txt` - short, hand-written index of the site for LLMs
- `llms-full.txt` - the full text of every page in one file (generated)
- `*.md` next to each page - a Markdown copy of that page, linked from its `<head>` (generated)
- `desktop.js` also registers read-only WebMCP tools (`list_case_studies`, `get_case_study`, `list_writing`, `get_contact_info`) for browsers that support them

After changing any page, regenerate the Markdown files and commit them:

```bash
python3 scripts/build-agent-files.py
```

## Local Preview

Run a static server from the repo root:

```bash
python3 -m http.server 8080
```

Then open:

```text
http://localhost:8080/
```

## Deployment

This repository is configured as a GitHub Pages user site:

```text
KennethJohnsonTech/kennethjohnsontech.github.io
```

GitHub Pages publishes from the `main` branch at the repository root. There is no build step.
