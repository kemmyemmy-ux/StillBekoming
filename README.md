# StillBekoming

A living, evidence-informed guide for growing up together. It tracks topics, milestones and activities for each child, keeps ratings so you can see what works, has a play mode for the kids (computer, tablet or TV), and prints binder pages for the physical binder at home.

It needs no AI, no account other than your own GitHub and Google, and no installation. It is plain HTML, CSS and JavaScript, so it should keep working in web browsers for many years.

## How it's put together

The app is a small website. GitHub Pages hosts it for free, at an address like `https://<your-github-username>.github.io/StillBekoming/`. Open that address on any phone, tablet, computer or smart TV browser. On a phone or tablet, use "Add to Home Screen" (Safari share menu, or Chrome's ⋮ menu) and it behaves like an app and opens even without internet.

Your data lives in two places. Each device keeps its own copy, which is why it works offline. If you set up sync, a Google Sheet in your Drive becomes the shared copy that every device reads from and writes to. Each kind of record has its own tab in the sheet (kids, activities, logs, milestones and so on). The readable columns are for you, and the `json` column is what the app reads.

To cast to the TV, open the site in Chrome on your laptop and use ⋮ → Cast → Cast tab. You can also mirror your phone or tablet screen, or open the address in the TV's own browser. Then tap ▶ Play mode, pick who's playing, and tap ⛶ Full screen.

## Setting up sync with Google Sheets (once, about 5 minutes)

1. Open the Google Sheet called **StillBekoming Data** in your Google Drive. If it isn't there, make a blank sheet with that name.
2. In the sheet, go to **Extensions → Apps Script**.
3. Delete what's in the editor, then paste in everything from `sync/Code.gs` in this folder.
4. Near the top, change `change-me-to-your-own-passphrase` to a passphrase of your own. Pick something long, not a password you use anywhere else. Click the save icon.
5. Click **Deploy → New deployment**. Click the gear next to "Select type" and choose **Web app**. Set *Execute as* to **Me** and *Who has access* to **Anyone**, then click **Deploy**.
6. Google will ask you to authorize. Choose your account. If it shows "Google hasn't verified this app," click **Advanced → Go to (project name)**. This is your own script, so it's safe. Then click **Allow**.
7. Copy the **Web app URL** (it ends in `/exec`).
8. In StillBekoming, go to **Settings → Sync across devices**, paste the URL and your passphrase, and click **Save & sync now**. Do the same on each device.

"Anyone" access means anyone with the exact URL *and* the passphrase can sync. The URL is long and random, and the passphrase is checked on every request. Keep both private.

If you ever change `Code.gs`, use **Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy** so the same URL keeps working.

## Keeping it going for years

- **Backups.** Settings → Download backup gives you a `.json` file holding everything. It's plain text and readable by any future tool. Save one to Drive every few months. The Google Sheet is a second copy, and the binder is a third.
- **Changing content.** Topics, activities, milestones, formats and ages are all data, not code. Add, rename or retire them from inside the app.
- **Yearly review.** Around each birthday, open Review. It shows the year's favorites, what flopped, quiet topics and milestones reached, and has space for "keep / drop / try next" notes.
- **Updating the app.** If you or anyone (a person or a future tool) edits the code, upload the changed files to the GitHub repository. Bump `VERSION` in `sw.js` (for example `sb-v1` to `sb-v2`) so devices pick up the new version.
- **Leaving GitHub or Google.** The app is just files, so any static host works (Netlify, Cloudflare Pages, a USB stick opened in a browser). The data downloads from the sheet as Excel or CSV, or from Settings as JSON.

## Files

| File | What it does |
|---|---|
| `index.html` | The page that loads everything |
| `css/app.css` | All the styling, including play mode and print |
| `js/curriculum.js` | The starter topics, milestones and activities, with sources |
| `js/store.js` | Saving on the device, sync, backups |
| `js/app.js` | The grown-up screens |
| `js/play.js` | The kids' games (letters, counting, colors, feelings, breathing, cleanup) |
| `sw.js` | Offline support |
| `sync/Code.gs` | The Google Sheets sync script (pasted into Apps Script, not hosted) |

## Data format (for future tools)

Each list is an array of records. Every record has `id` (text), `updatedAt` (milliseconds since 1970) and, when removed, `deleted: true`.

- **kids**: `name`, `birthdate` (YYYY-MM-DD), `emoji`, `color`
- **topics**: `name`, `label`, `icon`, `color`, `archived`
- **activities**: `topicId`, `title`, `ages` [from, to], `format`, `waysIn` [..], `description`, `why`, `source`, `link`, `binder`, `play` (built-in game key), `kidsee` (show in play mode)
- **milestones**: `topicId`, `band` (2-3, 4-5, 6-8, 9-12, 13-18), `text`, `source`
- **logs**: `activityId`, `kidIds` [..], `date`, `rating` (1–5, parent), `kidRating` (1 not really, 2 ok, 3 loved it), `note`
- **mstatus**: `kidId`, `milestoneId`, `status` (not-yet, emerging, yes), `date`
- **plans**: `activityId`, `kidIds`, `date`, `done`
- **reviews**: `kidId`, `year`, `keep`, `drop`, `tryNext`

## A note on "learning styles"

The app tracks which formats and "ways in" (seeing, hearing, moving, building and so on) each child enjoys, because engagement matters. Research does not support matching teaching to one fixed learning style (Pashler et al., 2008). Mixing several ways in works better for everyone, so the insights are there to show what engages each child, not to box them in.

Milestones come from public frameworks (CDC Learn the Signs. Act Early., AAP, Head Start ELOF, CASEL, WHO and others). They are guides, not tests. If something worries you, talk to your pediatrician.
