# goateddev.com

Source of [goateddev.com](https://goateddev.com): the portfolio of Alexis Bermúdez and the website of
[Centrex](https://goateddev.com/centrex/), an MCP server for Genesys Cloud™.

Built with [Astro](https://astro.build) as a static site and deployed to GitHub Pages by
[.github/workflows/deploy.yml](.github/workflows/deploy.yml) on every push to `main`.

## Addresses

English lives at the root, Spanish under `/es/`, with the same path after the prefix.

| Address | Page |
|---|---|
| `/`, `/es/` | Portfolio home |
| `/centrex/`, `/es/centrex/` | Centrex landing page |
| `/centrex/mcp-server/`, `/es/centrex/mcp-server/` | MCP server for Genesys Cloud |
| `/centrex/safe-writes/`, `/es/centrex/safe-writes/` | Safe writes: plan, approve, apply |
| `/centrex/compare/`, `/es/centrex/compare/` | Genesys Cloud MCP servers compared (facts about other products come from their public pages; read them again when editing) |
| `/centrex/claude/`, `/es/centrex/claude/` | Use Claude with Genesys Cloud (guide) |
| `/centrex/github-copilot/`, `/es/centrex/github-copilot/` | Use GitHub Copilot with Genesys Cloud (guide) |
| `/centrex/docs/`, `/es/centrex/docs/` | Centrex documentation (one page per file of the public docs repository) |
| `/centrex/blog/`, `/es/centrex/blog/` | Centrex articles: the list, and one page per article at `<slug>/` |
| `/privacy/`, `/es/privacy/` | Privacy and cookies: what the site stores and what Google Analytics collects |

Centrex pages keep these addresses when the portfolio grows. Every Centrex page exists in both languages, with
the same slug.

## Work on it

Needs Node.js 24.

```sh
npm install
npm run dev        # local server with live reload
npm test           # tests of the build checks
npm run typecheck
npm run build      # builds dist/ and runs the build checks
npm run dates      # records the dates of the pages after a change of content
```

## Documentation pages

The Centrex documentation lives in [src/content/docs/](src/content/docs/), one Markdown file per page:
`en/<slug>.md` and `es/<slug>.md`, with the same slug. The English pages are copies of the public docs
repository ([KamiSama-97/centrex-genesys-cloud-mcp-server](https://github.com/KamiSama-97/centrex-genesys-cloud-mcp-server)); each page's `source` names
the file it copies. When that repository changes, update the English page and its Spanish translation together.
Copies differ from the source only where the source points at itself: links lead to pages of this site, and
sentences about "this repository" name the public docs repository. The Spanish licence page keeps the English
text, which is the only one that applies, with a note saying so.

## Articles

The Centrex articles live in [src/content/blog/](src/content/blog/), one Markdown file per article:
`en/<slug>.md` and `es/<slug>.md`, with the same slug. Each file gives its `title`, a `description` of at most
160 characters and its `date`; the list at `/centrex/blog/` shows them newest first. An article is written in
both languages: the build fails when one is missing. Before publishing, run every command an article shows and
check each fact against the Centrex documentation.

## Build checks

`npm run build` fails, locally and in the deploy workflow, when the built site has:

- a page without a `<title>` or a meta description, or two pages with the same title;
- a broken internal link (a page or file of this site that does not exist, or an `#anchor` the page does not
  have);
- structured data (a JSON-LD block) that is not valid JSON;
- a Centrex page in one language without its counterpart in the other;
- a page whose text changed while its date stayed the same (see [Dates of the pages](#dates-of-the-pages)).

The checks are in [scripts/site-checks.ts](scripts/site-checks.ts) and
[scripts/content-dates.ts](scripts/content-dates.ts).

## Dates of the pages

Most pages show the day they last changed and state it in their structured data. Nobody has to remember to
change it: [content-dates.json](content-dates.json) records, for every dated page, its date and a fingerprint of
the text a visitor reads, and `npm run build` fails when the text of a page no longer matches its fingerprint
while its date is the same. A change of look, of markup or of a menu does not count.

When the build says the content of a page changed:

1. Set the day it changed. The message says where: `centrex.landingUpdated` or `centrex.docsDates` in
   [src/config.ts](src/config.ts), `centrexPageDates` in [src/centrex-pages.ts](src/centrex-pages.ts), or
   `updated` in the front matter of an article.
2. Run `npm run dates`. It builds the site and records the new dates and fingerprints; it refuses a page whose
   text changed and whose date did not.
3. Commit `content-dates.json` with the change.

A new page with a date needs only step 2 and 3.

## Change common facts

Shared addresses, the install commands and the demo video id are in [src/config.ts](src/config.ts). The title,
meta description and target search query of each Centrex page built around a query are in
[src/centrex-pages.ts](src/centrex-pages.ts); `npm test` checks that the title and description contain the query
and fit in a search result. Set `demoVideoId` to the YouTube
id of the demo video to embed it on both landing pages.

The Centrex landing page tells search and answer engines what Centrex is with structured data (JSON-LD), built
in [src/centrex-schema.ts](src/centrex-schema.ts) together with the questions and answers the page shows. Its
title and meta description are `centrexLanding` in [src/centrex-pages.ts](src/centrex-pages.ts). When the
content of the landing page changes, set `centrex.landingUpdated` in [src/config.ts](src/config.ts) to that
day: the page shows the date and the structured data carries it. The MCP server, Claude and GitHub Copilot pages
do the same: their questions are `centrexPageFaq` in that file, and their dates are `centrexPageDates` in
[src/centrex-pages.ts](src/centrex-pages.ts), where `updated` is set again with every change to the content of
the page. Documentation pages, articles, the safe writes page and the
portfolio home carry structured data from the same file and the same byline
([src/components/Byline.astro](src/components/Byline.astro)); the documentation takes its dates from
`centrex.docsDates` in [src/config.ts](src/config.ts) and an article from its `date`. `/ai/summary.json` and `/ai/faq.json` are
built from the same facts; [public/.well-known/ai.txt](public/.well-known/ai.txt) is written by hand.

## Google Analytics

Set `site.analyticsId` in [src/config.ts](src/config.ts) to the measurement ID of the Google Analytics 4
property (`G-XXXXXXXXXX`). While it is empty, the site loads nothing from Google and shows no cookie banner.

With an ID, every page shows a cookie banner ([src/components/CookieConsent.astro](src/components/CookieConsent.astro)).
Analytics loads only after the visitor accepts, with its advertising features off; the "Cookie settings" button
in the footer shows the banner again, and rejecting there deletes the Analytics cookies. The privacy page
([src/components/PrivacyPage.astro](src/components/PrivacyPage.astro)) says what is collected: keep it true
when the setup changes.

## Hosting: GitHub Pages with the custom domain

One-time setup, done by the owner.

1. **GitHub Pages source.** In the repository, Settings → Pages → Build and deployment → Source: **GitHub
   Actions**.
2. **DNS records** at the registrar of `goateddev.com`. Remove any other `A`, `AAAA` or `CNAME` record for the
   apex and `www` first.

   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | AAAA | `@` | `2606:50c0:8000::153` |
   | AAAA | `@` | `2606:50c0:8001::153` |
   | AAAA | `@` | `2606:50c0:8002::153` |
   | AAAA | `@` | `2606:50c0:8003::153` |
   | CNAME | `www` | `kamisama-97.github.io` |

3. **Custom domain.** Settings → Pages → Custom domain: `goateddev.com`, Save. Wait until the DNS check is
   green (minutes to a few hours).
4. **HTTPS.** Once the certificate is issued, tick **Enforce HTTPS**.
5. **Verify the domain** (recommended, stops anyone else from claiming it on GitHub): your account Settings →
   Pages → Add a domain → `goateddev.com`, then add the `TXT` record GitHub shows and click Verify.

Check from a terminal: `nslookup goateddev.com` returns the four `185.199.*` addresses; then
https://goateddev.com, https://goateddev.com/centrex/ and https://goateddev.com/es/centrex/ load over HTTPS.

Centrex is not affiliated with, endorsed by or sponsored by Genesys. Genesys and Genesys Cloud are trademarks of
Genesys Cloud Services, Inc.
