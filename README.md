# Cenwei Zhang's website

Personal academic website built with Jekyll and [al-folio](https://github.com/alshedivat/al-folio).

| Content         | Source                            |
| --------------- | --------------------------------- |
| About           | `_pages/about.md`                 |
| Blog            | `_posts/YYYY-MM-DD-title.md`      |
| Publications    | `_bibliography/papers.bib`        |
| CV              | `_data/cv.yml` and `_pages/cv.md` |
| News            | `_news/`                          |
| Contact links   | `_data/socials.yml`               |
| Images and PDFs | `assets/img/` and `assets/pdf/`   |
| Site settings   | `_config.yml`                     |

The four main pages are `/`, `/blog/`, `/publications/`, and `/cv/`. To publish projects, add Markdown files to `_projects/` and set `nav` and `sitemap` to `true` in `_pages/projects.md`.

The blog lists English posts at `/blog/` and Chinese posts at `/blog/zh/`. For a bilingual post, give the two Markdown files distinct slugs (for example, `about-this-blog` and `about-this-blog-zh`) and the same unique `translation_id`. Set `lang: en` on the English post and `lang: zh-CN` on the Chinese post. The language switch appears when both versions are published. Posts without a language appear in the English list.

For a local preview, install Ruby 3.3, Bundler, Node.js 22, and ImageMagick, then run the following commands.

```bash
bundle install
npm ci
bundle exec jekyll serve
```

Open `http://localhost:4000`. The production build and formatting check run through GitHub Actions. The deployment workflow publishes the generated site to `gh-pages` after a successful build on `main`.

AI contributors should start with [AGENTS.md](AGENTS.md).

## Audience map

The production site counts page views on the configured origin using the public `goatcounter_code` in `_config.yml`. Only the homepage displays the map. Store `GOATCOUNTER_TOKEN` in GitHub Actions repository secrets with **Read statistics** permission. Keep the token out of the site configuration.

[Audience statistics](.github/workflows/audience.yml) runs hourly, when the sync code or configuration changes on `main`, or manually from Actions on `main`. It publishes a timestamp, page views and country or region totals for 7 days, 30 days and all time to `visits.json` on the `audience-data` branch. The map loads this public file from GitHub with a jsDelivr fallback.

If GoatCounter returns HTTP 404, 408, 429 or a server error, or a request times out, the sync retries that request after 5, 20 and 60 seconds. If a request still fails, Actions reports the failure and skips publication. The last successful counts and timestamp stay available until the next successful sync. The map stays hidden until the first snapshot is available.
