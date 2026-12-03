# Copilot Coding Agent Instructions

Read [AGENTS.md](../AGENTS.md) and [README.md](../README.md) first. They define the current website structure, source locations, and validation commands.

## Repository and stack

This is Cenwei Zhang's personal academic website using Jekyll and al-folio. The main navigation contains About, Blog, Publications, and CV. A project index and collection are prepared for future use.

The site uses Jekyll 4, Ruby 3.3, Liquid templates, Markdown, YAML, SCSS, and JavaScript. The Node.js tools use Node 22. Bundler and npm lockfiles define the installed dependencies.

ImageMagick generates responsive image variants. Jekyll Scholar renders publications. The site also uses archive generation, RSS, sitemap generation, social links, math typesetting, search, and dark mode.

## Working with content

Use the source map in `README.md` to find the content file. Read existing data shapes before adding fields and preserve the author's wording during presentation changes.

- `_pages/about.md` contains the biography and homepage configuration.
- `_posts/` contains dated articles displayed in reverse chronological order.
- `_bibliography/papers.bib` supplies the publications page and selected homepage papers.
- `_data/cv.yml` supplies the CV webpage, and `_pages/cv.md` selects its downloadable PDF.
- `_news/` contains announcements.
- `_projects/` supplies the reserved Projects page, which uses `nav` and `sitemap` flags for activation.

The Blog and Projects pages handle empty collections. Keep that behavior when changing their templates.

## Configuration and templates

Keep `url` set to `https://cenweizhang.github.io` and `baseurl` empty for this personal site. Generate local URLs with `relative_url`. Quote YAML values when punctuation could change their meaning.

Shared templates in `_includes/` and `_layouts/` serve several pages. Inspect their callers before removing includes, scripts, styles, or assets. Trace imports in `assets/js/search/` because search dependencies also reference one another.

Keep plugin declarations in `_config.yml` consistent with `Gemfile`. Inspect the corresponding loading condition when removing a third-party library. Read the matching instruction file under `.github/instructions/` for detailed syntax and examples.

## Local development

Install Ruby 3.3, Bundler, Node.js 22, and ImageMagick. Use `bundle install` and `npm ci` to install the declared dependencies. Preview the site with `bundle exec jekyll serve` at `http://localhost:4000`.

Use the commands in `AGENTS.md` for the production build, PurgeCSS, and formatting checks. Follow `.prettierignore` for generated, vendored, and mixed Liquid/JavaScript files.

## GitHub workflows

| Workflow                  | Purpose                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| `deploy.yml`              | Build and optimize the site, upload PR preview artifacts, and publish `main` to `gh-pages` |
| `prettier.yml`            | Check formatting with locked npm dependencies                                              |
| `codeql.yml`              | Analyze JavaScript                                                                         |
| `copilot-setup-steps.yml` | Prepare the agent's development environment                                                |
| `update-citations.yml`    | Refresh stored publication citation counts                                                 |

Pull requests run the site build and produce a `site-preview` artifact. Successful builds on `main` publish to the generated `gh-pages` branch. Check the workflow logs when a build or deployment fails.

## Validation

Check the complete diff and run the shared commands in `AGENTS.md`. Inspect the affected pages, their local links, and their images or downloads. For shared template changes, also inspect all four primary pages, responsive navigation, search, and both themes.

Report the results of executed checks and any concrete environment blocker. Use `.github/GIT_WORKFLOW.md` for staging, commit messages, and review conventions.

## Common issues

For YAML parse errors, inspect indentation and quoted values. For unknown Liquid tags, verify the plugin is installed and declared. For missing styles or scripts, inspect generated URLs and the corresponding files under `_site/`.

For a missing post, check its filename format, frontmatter, and date. For publication errors, inspect BibTeX braces, commas, citation keys, and local PDF paths. For malformed search data, verify generated JavaScript and use `jsonify` when interpolating Liquid strings.

Keep instructions accurate as source files change. Use current repository behavior to resolve obsolete upstream guidance.
