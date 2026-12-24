# Progress

Last updated: 2026-12-24. Update this file at the end of each work session.

## Status

| Where | What it shows |
|---|---|
| Live site (`main`) | Finished design on every page since 2026-12-23, plus the changes of 2026-12-24 below. |
| Branch `redesign-editorial` | Same content as the live site. |

## Done

- [x] Switch Transformers (#06) completed: 6 of 6 papers
- [x] New Home: name, one sentence, links, colour photo, projects, short About
- [x] Removed the span corruption effect and the MF logo
- [x] Olive palette and new fonts on all 10 pages and the 404 page, light and dark
- [x] Hill logo in the header, tab icon, phone icon and social preview
- [x] Calmer copy: social preview, search text, Projects, Paper-Reimplementations, three Experience lines
- [x] Photo in a circle again
- [x] Faster menu clicks: pages load in advance and the fades are gone
- [x] Deleted four unused font families, `scroll-effects.ts` and the old logo drafts
- [x] Checks in Chrome: accessibility, layout from 320 to 1920 px, links between pages, keyboard. Lighthouse 95 or more on mobile, 100 on desktop
- [x] Merged into `main`; all 10 live pages checked
- [x] 2026-12-24: clean thesis and TRACE PDFs at the same URLs, with the page counts, the Table 2 page and the 99.20% figure corrected
- [x] 2026-12-24: Home reads About, Experience and education, Projects, GitHub on every screen size (author request)
- [x] 2026-12-24: GitHub section on Home (contribution calendar and latest repositories), read from the GitHub API at build time and refreshed daily by the workflow
- [x] 2026-12-24: the calendar uses GitHub-style greens, and choosing a day shows the public repositories worked on (private work is only a number)

## Next

- [ ] Check that the first daily run (04:23 UTC) refreshed the "Updated" date in the GitHub section
- [ ] Look at the site in Safari, in Firefox and on a real phone

## Decisions for the author

- [ ] The clean thesis PDF still says in both abstracts (pages iii and iv) that DeepSurv is best (about 0.82) and the only significant model. Table 2 and the site say Cox-nnet (0.8750) and four significant models. Correct the abstract and export again?
- [ ] The CV PDF still uses the stronger wording that the site dropped. Update it too?
- [ ] Update `CLAUDE.md`, which still says Home has no projects section and that all facts come from `data.json` (the GitHub section is now an exception)?
- [ ] `twinsforchange.com` did not answer on 2026-12-23. Is it up?
- [ ] Confirm the Hack4Edu wording, dates and role (NR-26)
- [ ] Confirm the reuse rights of the paper figures (NR-24)

Details: `docs/build-summary.md`, "Redesign (2026-12-23)" and "Update 2026-12-24".
