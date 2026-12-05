# Kenneth Johnson Portfolio

Static personal portfolio site for GitHub Pages.

Live site: [kennethjohnsontech.github.io](https://kennethjohnsontech.github.io/)

## Structure

- `index.html` - home page: a pixel "ken-os" desktop with draggable icons and windows
- `desktop.js` - window manager, pixel icons, start menu and terminal for the home page (every icon is also a plain link, so pages work without it)
- `images/wallpaper.svg` - the meadow wallpaper used on every page
- `work.html` - selected work index
- `work/` - project detail pages
- `writing.html` - writing index
- `styles.css` - shared window chrome, desktop layout, and the inner-page reskin
- `signature.png` - signature image used on the home page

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
