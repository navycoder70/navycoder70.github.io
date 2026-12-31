# Mehmet Özlü · Applied AI & Data Systems

[English](https://navycoder70.github.io/en/) · [Türkçe](https://navycoder70.github.io/tr/) · [Engineering notes](https://navycoder70.github.io/en/blog/)

Static HTML with progressive enhancement. The 26 entries in catalog.json are a curated allowlist. New repositories are never listed automatically. The root defaults to English without JavaScript. With scripts enabled it honors legacy ?lang=tr and ?lang=en links and fragment anchors.

## Build and verify

Use Node 20 or later and Edge, or set BROWSER=chrome for Chrome.

```sh
node build.cjs
npm install --no-save --no-package-lock playwright-core@1.56.1
node verify.cjs
node verify.cjs https://navycoder70.github.io
```

Edit the catalog and build script, then regenerate and commit index.html, en/, tr/ and sitemap.xml. GitHub Pages serves the static tree. A scheduled workflow checks rendering, compares evidence with successful CI revisions and probes the live routes. It never commits on behalf of the owner. Original project screenshots and the generated Bosphorus cover are retained. Font licensing is in inter-LICENSE.txt.

## Evidence

- Atlas · ai/retrieval-results.json, retrieval benchmark only
- Mercek · ai/sql-results.json, SQLite template checks
- Pusula · timeline.json, deterministic local graph execution
- Öngörü · metrics.json, trees.json, lags.bin and the JavaScript reader from predict.mjs. Inference is local to the browser.
- lessons.json counts the complete Learning AI catalog including catalog.js extensions. Years include Sporzy and LC Waikiki and exclude the interval between roles.

Run `node refresh.cjs` to verify the pinned evidence against successful GitHub Actions builds. Changed results require reviewing the numbers and accompanying prose before committing regenerated pages. Timings are from recorded runs and do not represent service guarantees. No private CV fields or API keys are needed.

Portfolio search returns source-linked excerpts from public cards and work experience. It does not send questions to a remote model. Browser demonstrations are separate from the full Python and .NET applications.

## Writing and demo updates

Fiş Defteri has a private backend. The public exercise in receipt.cjs and receipt.js uses fictional data only. The screenshot shows a local test account.

The bilingual notes live in writing/*.md. The static build supports a title, section headings, paragraphs and fenced code blocks. Demo pages under yanki, kitapeka, mola, pulse and motionlab are release copies of the corresponding web/ directories. Each original repository includes local setup, tests and an engineering review. Keep restricted API credentials in the local backend. All five public demos can run without keys. The café data are fictional and speech support depends on the browser.
## Selected engineering work

The homepage highlights four projects. Share /en/?focus=atlas, /en/?focus=kovan-agents, /en/?focus=orderflow or /en/?focus=git-master. The same parameters work under /tr/. The language switch preserves the selected project. Data and bilingual copy live in selection.cjs.

After editing the selection, run `node sheets.cjs` with playwright-core installed. This rebuilds the static pages and checks that both A4 project summaries fit on one page. Commit the two Mehmet-Ozlu-Projects PDFs with the generated pages. These summaries complement the full résumés.
