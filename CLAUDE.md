# AMI Lab homepage (The Yunseok Kim Group, SKKU) — notes for Claude

Live site: https://yunseokafm.github.io/yunseokkim/ (GitHub Pages, Jekyll, built from `main`). Reply to the user in Korean.

## Before and after every edit
1. `git pull` first — lab members also edit through Pages CMS (app.pagescms.org), which commits to GitHub.
2. Edit, then preview: `pip install python-liquid pyyaml beautifulsoup4` (once), then
   `python cms-tools/build_local.py .` → open `_site/index.html` (or screenshot it). Delete `_site/` afterwards.
3. Show the user what changed and get an OK before `git commit` + `git push`. The site updates 1–2 minutes after the push.

## Where things are
* News, gallery and publications are **Jekyll collections** (one `.md` file with front matter only per entry):
  * `_news/*.md`: `date` (real date YYYY-MM-DD; the site shows only "Nov. 2026", months Jan. Feb. Mar. Apr. May June July
    Aug. Sep. Oct. Nov. Dec.), `text` (HTML `<p>…</p>`), optional `images` [{src, alt}], `short` (home-page text),
    `home_highlight` (blue on home), `home_pin` / `home_html` (pinned home items). Same-month order = the day.
    The home page lists news from 2025 on, plus pinned items.
  * `_gallery/*.md`: `date` (sorting only), `title` (shown, e.g. "May 2026 Spring Picnic"), `photos` [paths], `alt`, `muted`.
  * `_publications/*.md`: `num` (number; shown zero-padded below 10, "—" when empty), `year` (string, e.g. "2026",
    "2004 - 2008"), `text` (HTML citation; "Yunseok Kim" is bolded automatically), optional `note`, `highlight` (top of
    its year), `order_key` (num×10 for unnumbered entries). Never name a field `no` (YAML reads it as false) or `sort` /
    `size` / `first` (Jekyll's Liquid treats them as methods: `sort` crashed the GitHub build with "stack level too deep").
  * New entry = new file (any name, e.g. `_news/2026-12-05-award.md`). The templates sort by date / year / number.
* **Colour / bold / underline inside an entry** (`_includes/fmt.html`): `[파랑]글자[/]`, also 주황, 녹색, 금색 (the site's own text colours),
  굵게, 밑줄. Works in news `text` / `short` and publications `text`. The Pages CMS editor has no colour button, so `write.html` (글 꾸미기,
  not in the nav, linked under those boxes) is a Word-like editor with colour buttons whose [복사] gives text with these marks. Keep the
  colour list the same in `fmt.html`, `write.html` and `history.html`. News `text` must keep `options: format: html` in `.pages.yml`
  (the default saves Markdown, which the site prints as is).
* `_data/*.yml` — the other lists: `students.yml` (`group`: "Ph.D. students" / "M.S. students"), `faculty.yml`, `staff.yml`
  (page order); `alumni.yml`, `visitors.yml`, `urp.yml` (newest first; sorted by year / term anyway).
* `.pages.yml` — the Pages CMS forms; keep field names in sync with the files above.
* `_layouts/default.html` — head, header/nav and footer shared by every page; each page sets `title`, `description`, `nav`
  in its front matter.
* `index.html`, `news.html`, `gallery.html`, `publications.html`, `members.html` — Liquid templates over `_data`.
  `professor.html`, `research.html`, `facilities.html`, `contact.html` — plain HTML content (edit directly).
* `assets/css/style.css` — design tokens at the top (`--brand` deep green, `--accent` gold). Uploaded pictures go to
  `assets/img/uploads/`; research figures in `assets/img/research/` are generated on the lab PC (not editable here).
* Content source of truth used to be Google Sites (sites.google.com/view/yunseokkim); spm.skku.edu only redirects.

## Change history and undo
* `history.html` (not in the nav, noindex) — 수정 기록: lists recent commits via the public GitHub API, with a Korean
  summary of Pages CMS edits (message "Create|Update|Delete <path> (via Pages CMS)"; previews read from
  raw.githubusercontent.com). Its [되돌리기] button opens a pre-filled issue "되돌리기 <sha7>";
  `.github/workflows/revert.yml` reverts that commit on main when the issue author is OWNER/COLLABORATOR/MEMBER, requests a
  Pages build, comments and closes the issue. Undo buttons are shown only for CMS edits and earlier reverts.

## Layout and behaviour rules (agreed with the user; keep them when editing)
* **Page tabs** (Research: All / 01-04; Members: All / Faculty & Post-doc / Ph.D. / M.S.): `<nav class="ptabs" data-jump>`.
  Nothing is hidden: a click (never hover) jumps at once, without smooth scrolling, to the section right under the tab bar;
  the page scrolls freely and the tab of the section in view lights up. The header dropdowns do the same. Code: "page tabs"
  in `assets/js/main.js`. `research-src/rv15_site.py` (lab PC) would regenerate research.html without the tabs: do not run it
  over the current page.
  On narrow screens (900 px and below) every tab must be visible on one row without sideways scrolling: each tab has a long
  name (`.pt-l`) and a short one (`.pt-s`).
* **Home slides**: small photo slides (`.slides` in index.html) beside the About text: Science 2022 paper and 이달의 과학기술인상.
  A new slide = one more `<li>`; dots are made by main.js. Keep it small (the user did not want large cards).
* **Home**: small hero, then a ticker with the latest 5 news items (automatic, by date).
* **Members, students** (`students.yml`): `group` decides the section; inside it, file order. Role wording: "MS course",
  "PhD course", "Combined MS-PhD course", "Combined BS-MS course", "Combined BS-MS-PhD course". Education: "B.S. 2024 Ajou University".
* **Graduation**: in `students.yml` set `graduated: true` on the student (Pages CMS: "졸업 처리"), plus `grad_degree` ("MS" / "PhD";
  empty = by group), `grad_year` ("2027"; empty = the build year) and `now` "Company (한글명)" (leave out when unknown). members.html
  then drops the card from the student sections and lists the person under Alumni as "Name (한글) / MS, 2027 / now", newest year
  first, ahead of `alumni.yml` entries of the same year. Nothing is moved between files. `alumni.yml` (`name` "Junseong Seo (서준성)",
  `degree` "MS, 2027" with the year last, `now`) is still used for everyone already there. Ask for the graduation year and the
  position if they were not given.
* **Alumni / Visitors style**: name, degree, position each on its own line; degree (green) and position (black) 13.8px, 1px
  under the name (14.8px). The bracketed part of `now` stays together (`.a-par`) and moves to the next line as a whole when it does not fit.
* Lab name: "AI-Integrated Materials Imaging Laboratory (AMI Lab)", capital I; in running text the adjective stays lower case ("AI-driven").
* Same company = same spelling (e.g. "Korea Aerospace Industries, LTD. (KAI, 한국항공우주산업)").

## House rules (from the user)
* Section headings are one enlarged orange heading (`<h2 class="eyebrow eyebrow-lg">`), no small label + black title pair.
* Member photos are never cropped (natural aspect). No "lab manager" marker.
* Never fill, blur or copy pixels inside measured data (e.g. to remove panel letters printed on maps) — that
  invents data. Remove letters only where they sit on white page background; otherwise keep the original.
* Research figures only from papers with Yunseok Kim as last (corresponding) author; reviews excluded. Say
  "switching spectroscopy", not "BEPS".
* Keep the professor's colour emphasis classes `.hl-b` (blue) / `.hl-o` (orange) where he used them.
