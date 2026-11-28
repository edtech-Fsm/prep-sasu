# FSMVU Prep SASU website

A standalone copy of https://sites.google.com/fsm.edu.tr/sasu, ready to host on your own domain.
It was copied from the live Google Site on 28 November 2026.

## What's inside

| Path | What it is |
| --- | --- |
| `index.html` and the other `*.html` files | One file per page (19 pages). File names match the Google Sites page addresses. |
| `embed/` | Your original custom page code, unchanged except that links point to the new pages and the two SASU Together posters load from `assets/img`. To change one of these pages, edit its file here. |
| `assets/sasu-nav.js` | The purple top bar: page links, "More" menu, search, and the phone menu. Add or rename pages in the `PAGES` list at the top of this file. |
| `assets/sites.css`, `assets/carousel.js` | The Google Sites look (banners, buttons, photo carousels) for the pages built with standard Google Sites blocks. |
| `assets/img/` | All photos, posters and the header image. |
| `manifest.webmanifest`, `assets/icon*` | App name and icons, used when the site becomes an installable app. |
| `redirects.json` | Old Google Sites address → new file, for setting up redirects. |

## Pages that still run on Google

- **Appointments** and **Weekly Self-Evaluation** embed the same Google Apps Script apps as the Google Site, so bookings and answers keep going to the same place.
- Buttons on **How to Study** and **2025-26 Workshops** open the same Google Drive files. They keep their current sharing settings.

## Putting it online

Upload the whole folder (not the folder above it) to any static host: GitHub Pages, Netlify, Cloudflare Pages, or the university web server.
Then add your domain in the host's settings and create the DNS record the host gives you at your domain seller.
