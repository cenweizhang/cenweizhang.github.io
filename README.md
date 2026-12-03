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

For a local preview, install Ruby 3.3, Bundler, Node.js 22, and ImageMagick, then run the following commands.

```bash
bundle install
npm ci
bundle exec jekyll serve
```

Open `http://localhost:4000`. The production build and formatting check run through GitHub Actions. The deployment workflow publishes the generated site to `gh-pages` after a successful build on `main`.

AI contributors should start with [AGENTS.md](AGENTS.md).
