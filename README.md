# Liora

Digital invitations, RSVPs and shared memories for weddings, engagements, birthdays and other celebrations.

**Live site:** [liora.melisauyar.com](https://liora.melisauyar.com) · **API:** [liora-backend-repo](https://github.com/melisau/liora-backend-repo)

[![CI](https://github.com/melisau/liora-frontend-repo/actions/workflows/ci.yml/badge.svg)](https://github.com/melisau/liora-frontend-repo/actions/workflows/ci.yml)

![Liora landing page](docs/images/landing.webp)

## What it does

A host designs an invitation, shares it with their guests, and keeps every reply, photo and message in one place.

- **Invitation editor with a live mobile preview.** Ready-made looks per occasion, colour controls for each section, fonts, cover image, background music, stickers, paper cuts and a photo exhibition. Changes show in a phone-sized preview before anything is saved.
- **Two-stage opening animation.** A sealed envelope, then a ribbon-tied gatefold that gloved hands untie. Built with GSAP and ScrollTrigger, and reduced to simple fades for visitors who prefer reduced motion.
- **RSVP and guest list.** Personal links per guest, party size, dietary needs and notes, CSV export, and reminders for guests who have not replied.
- **Photos and messages from the event.** A QR code on the tables lets guests upload photos and leave messages without an account. The host approves what appears.
- **After the event.** A slideshow for the night, a memory book, and a ZIP download of the album.
- **Privacy built in.** Optional access code, private album switch, opt-in automatic deletion of memories, and Turkish privacy (KVKK) pages.

![The invitation opening: sealed envelope, ribbon cover, and the invitation itself](docs/images/opening.webp)

![The invitation editor with its live mobile preview (Turkish interface)](docs/images/editor.webp)

## Tech stack

| Area | Choice |
|------|--------|
| Frontend | Vanilla JavaScript, HTML and CSS, with no framework and no build step |
| Animation | GSAP and ScrollTrigger, served from the repository |
| Backend | FastAPI, SQLAlchemy, Alembic, PostgreSQL, S3-compatible private storage ([liora-backend-repo](https://github.com/melisau/liora-backend-repo)) |
| Hosting | One server with Docker Compose: Caddy for HTTPS, the API (which also serves this frontend), PostgreSQL 16 and SeaweedFS for photos |
| Operations | Nightly database backups with an off-site copy, Sentry error tracking, and an uptime check every five minutes |
| Quality | 170+ tests with Node's built-in test runner, run in GitHub Actions on every push and pull request |

Security and performance choices on the frontend side:

- A strict Content Security Policy (`script-src 'self'`), so the pages load no third-party scripts.
- Self-hosted fonts and WebP images.
- Invitation and editor pages are kept out of search engines with `noindex` and private cache headers.
- Photos are never public URLs: every request goes through the API, which checks the guest's access first.

## How it fits together

```text
Browser ──HTTPS──> Caddy ──> FastAPI ──> PostgreSQL
                               │   └───> SeaweedFS (private photo bucket)
                               └── also serves this static frontend
```

| Route | Page |
|-------|------|
| `/` | Landing page (Turkish and English) |
| `/app.html` | Invitation editor and host dashboard (Turkish and English) |
| `/e/{token}` | A guest's invitation |
| `/e/{token}/upload` | Photo upload page that the table QR code opens |
| `/e/{token}/slayt` | Slideshow |

## Run it locally

The frontend needs the [backend](https://github.com/melisau/liora-backend-repo) running. The simplest setup clones both repositories side by side and serves them from one port:

```bash
git clone https://github.com/melisau/liora-backend-repo luma-backend
git clone https://github.com/melisau/liora-frontend-repo luma-frontend
cd luma-backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload --port 5500
```

Keep the `luma-backend` and `luma-frontend` folder names at the end of the clone commands: the backend looks for the frontend in a sibling folder called `luma-frontend`.

Then open http://localhost:5500 for the landing page or http://localhost:5500/app.html for the editor. Other setups, such as a separate static server, are in the [developer guide](docs/DEVELOPMENT.md#local-development).

## Tests

```bash
npm test
```

Requires Node 22 or newer, with no dependencies to install. Browser checks for the opening animation and visual layers are in `scripts/verify-opening.cjs` and `scripts/verify-visual-layers.cjs` and need Playwright.

## Project structure

```text
index.html        Landing page
app.html          Editor, host dashboard and guest invitation
slideshow.html    Slideshow
css/              Styles, one file per area
js/               One script per feature (opening, gallery, upload, RSVP access and more)
js/app/           Editor, host dashboard and invitation logic, split by area and loaded in file order
assets/           Fonts and images
tests/            Node tests
scripts/          Deployment config and browser verification scripts
docs/             Developer guide and README images
```

## More documentation

- [Developer guide](docs/DEVELOPMENT.md): configuration, deployment, admin panel, troubleshooting and detailed feature notes
- [Backend README](https://github.com/melisau/liora-backend-repo#readme): API, database, storage and production setup

## Name

Liora was called Luma during development. The repositories now carry the new name, but the local folder names and some code identifiers still use the old one.

## Author

Built by [Melisa Uyar](https://melisauyar.com) ([GitHub](https://github.com/melisau)).

## License

Not specified by the project owner.
