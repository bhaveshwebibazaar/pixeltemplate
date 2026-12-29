# Pixel Template website (Next.js)

The Pixel Template site, built with Next.js (App Router) as a static export: the build writes ready HTML pages
that any web host can serve. No database and no CMS, all content is in JSON files.

## Run locally

Needs Node.js 20.9 or newer. The site opens at http://localhost:3000.

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

The finished site is in the `out` folder: upload everything inside it to the host.
`npm run preview` shows it on this computer at http://localhost:4173. Stop it before the next build.
Set the host's "not found" page to `404.html` if it does not use it by itself.

## Admin panel

`/admin` adds, changes and deletes, with photos. It has no database, it saves to files:

| Part | Saves to |
|---|---|
| Showcase stores | `showcase.json`, `public/images/showcase` |
| Themes: details, presets, order, and each theme's page | `themes.json`, `theme-details.json`, `public/images/themes` |
| Blog articles, with a text editor | `blog-posts.json`, `blog-content.json`, `public/images/blog` |
| Reviews: home page reviews, theme ratings, video testimonials, case studies | `testimonials.json`, `theme-reviews.json`, `video-testimonials.json`, `case-studies.json`, `public/images/reviews` |
| Pages: texts of Home, About us, Affiliate, Buy More Pay Less, Free Perks, Theme Setup and the two policies | `site.json`, `sales-features.json`, `about.json`, `pages.json`, `policies.json` |
| Settings: contact details, announcement bar, popup, menu, footer | `settings.json`, `menu.json`, `public/images/nav` |

**Update from Shopify** (button on the Themes page) reads your themes' public pages on the Shopify Theme Store and shows what is different:
price, ratings, new reviews, features and version. You choose what is saved. It asks for one page every 2 seconds, because Shopify blocks
faster visitors. Shopify has no API for this, so if Shopify changes its page design the button says so and changes nothing; the part to
repair is `parsePage` in `src/admin/shopify.js`.

Not in the panel: the “Walk through the homepage” tour of a theme page (`map` in `theme-details.json`), the News page, and some small headings and pictures that are part of the design.
A new video file goes into `public/videos` by hand, then build again; a YouTube link needs no build.

The search in the bar at the top (`TopBar.jsx`) opens any page of the panel; the dashboard counts what is in the files, nothing is tracked.
Each part has its own colour: `data-part` in `src/admin/admin.css`. All colours are named at the top of that file, once for light and once for dark mode.

The forms of Reviews, Pages and Settings are described in `src/admin/docs.js`: add a field there and it shows in the panel.

1. Set a password once, in the project folder: `npm run admin:password` (also changes it later and signs everyone out).
2. Open http://localhost:3000/admin while `npm run dev` runs.

There are two ways to use it:

- **On your computer:** change things in the panel, then `npm run build` and upload `out`. The uploaded site has no admin panel.
- **On the live site:** needs hosting with Node.js that keeps files (a VPS, or cPanel with Node.js; not Vercel or Netlify).
  Upload the project, then run `npm ci`, `npm run admin:password`, `npm run build:server` and `npm start`.
  A panel that runs `node app.js` instead of `npm start` (FASTPANEL) can use `app.js`: it starts the built site on port 3010, and Nginx passes visitors on to it.
  Changes show on the site at once, no build needed. Use HTTPS. Before you upload the project again, copy
  `public/data` and `public/images` from the server first, or changes made there are lost.

The `.admin` folder holds the password hash and the last 100 backups of each part (the History page). Keep it private: do not upload it to a public folder.

## Main folders

- `src/app`: one folder per page address, with its title and description; `layout.jsx` holds the parts every page shares
- `src/app/styles.js`: order of the site-wide CSS files
- `src/admin`: the admin panel; its pages are `src/app/admin` and `src/app/api/admin`, in files named `*.admin.jsx` / `*.admin.js`
- `src/components`: shared site components (header, footer, page banner, etc.)
- `src/sections`: reusable homepage sections
- `src/views`: what each page shows
- `public/data`: site content as JSON files (see below)
- `src/server`: reads showcase, themes and blog when a page is made, so the admin panel can change them without a build
- `src/data`: code that reads the other files
- `src/hooks`: reusable React hooks, including a GSAP ScrollTrigger starter
- `public/images`: add your website images here

## Changing the site content

Content is in `public/data/*.json`. While `npm run dev` runs, a saved change shows at once
(after a refresh).
For the live site, run `npm run build` and upload `out` again: the content is part of the finished pages,
so editing a JSON file on the server does not change them. (With the admin panel on the server, changes made in the panel need no build.)

An article in `blog-posts.json` gets its page address by itself, and a theme does once it is in `theme-details.json`.

| File | What it holds |
|---|---|
| `site.json` | Home page headings and texts, mission numbers |
| `settings.json` | Phone, email, address, WhatsApp message, announcement bar, popup, footer and social links |
| `menu.json` | Header menu |
| `themes.json` | Themes: name, price, badge, description, features, presets, documentation link |
| `theme-details.json` | Theme details pages (a theme gets its own page once it has an entry here) |
| `theme-reviews.json` | Shopify Theme Store reviews per theme |
| `theme-releases.json` | News page: theme versions |
| `testimonials.json`, `video-testimonials.json` | Reviews and videos on the home page |
| `sales-features.json` | "Sales Features" cards |
| `showcase.json`, `case-studies.json` | Live stores and case studies |
| `about.json`, `policies.json` | About us page; Support Policy and Refund Policy |
| `pages.json` | Affiliate, Buy More Pay Less, Free Perks and Theme Setup: steps, rates, FAQ |
| `blog-posts.json`, `blog-content.json` | Blog list and article text |

- Keep the quotes, commas and brackets as they are, and do not rename the keys on the left.
- `{days}` and `{commission}` in `pages.json` are filled in from `claimDays` and `commission`.
- If a file is not valid JSON, the build stops and names the file.

## Notes

- Replace sample text, theme names, links, and placeholder visual blocks with your own content and assets.
- The contact form and newsletter form are frontend-only examples. Connect them to a backend or email service before production.
- GSAP, Swiper, and Lucide React are installed for future animations, sliders, and icons.
