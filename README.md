# FSMVU Prep SASU website

The website of the Preparatory Student Academic Support Unit (Prep SASU), Fatih Sultan Mehmet Vakıf University.

- Live site: https://edtech-fsm.github.io/prep-sasu/
- Built with [Eleventy](https://www.11ty.dev/) and published by GitHub Actions on every change to `main`.
- Installable as an app (Progressive Web App) and works offline for pages a student has opened before.

## Changing content (no coding needed)

Most content lives in simple lists in `src/_data/`. Open a file on GitHub, click the pencil icon, edit, and commit. The site rebuilds itself in about a minute.

| What you want to change | File |
| --- | --- |
| Page names, descriptions, menu order | `src/_data/site.json` |
| Office, e-mail, Instagram, mission and activity texts (EN/TR), appointment rules, booking/self-evaluation/AI Coach links | `src/_data/unit.yml` |
| How to Study slides (Turkish + English per skill and level) | `src/_data/studyGuides.yml` |
| Useful Links | `src/_data/usefulLinks.yml` |
| FSMEPT practice sets and files | `src/_data/fsmept.yml` |
| Workshop materials | `src/_data/workshops.yml` |
| AI writing bots, steps and FAQ | `src/_data/writingBots.yml` |
| Team (About us), SASU Together documents and forms | `src/_data/people.yml` |
| Summer Toolkit plans, strategies, resources and feedback messages | `src/_data/toolkit.json` |
| Photo albums and captions | `src/_data/media.yml` (images in `src/assets/img/photos/`) |

Page layouts are in `src/*.njk`, shared parts (header, footer, search) in `src/_includes/`, styles in `src/assets/css/main.css`, scripts in `src/assets/js/`.

## Running it on your computer

```
npm install
npm start
```

Then open http://localhost:8080.

## Google tools used by the site

- **Appointments** and **Weekly Self-Evaluation** embed Google Apps Script web apps. Their links are in `src/_data/unit.yml`.
- Study guides, exam files and workshop materials open in Google Drive with their own sharing settings (FSM login).

## History

The original Google Sites version (copied on 28 November 2026) is kept in the root of this repository (`index.html`, `embed/`, `assets/`) and in the first commit on `main`.
