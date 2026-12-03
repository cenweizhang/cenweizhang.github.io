---
applyTo: "_config.yml,_data/**/*.yml"
---

# YAML Configuration Instructions

## Site configuration

Read `_config.yml` and the consuming template before changing a key. Keep `url` and `baseurl` consistent with this personal website.

```yaml
url: https://cenweizhang.github.io
baseurl: ""
```

`title`, `first_name`, `last_name`, and `description` control the site header and metadata. Quote strings containing YAML punctuation. Use two spaces for each indentation level and preserve the data type expected by the template.

```yaml
description: "Research in AI: models and systems"
announcements:
  enabled: true
  limit: 5
```

Use `>` for a multi-line string whose line breaks should become spaces. Use `|` when line breaks are part of the value. Validate configuration changes with the production Jekyll build.

## Feature settings

The current site supports search, bibliography search, responsive images, math typesetting, image zoom, and dark mode. Read the existing flags and their template conditions before changing them. Page navigation uses `nav` and `nav_order` in frontmatter.

The reserved Projects page has `nav` and `sitemap` set to `false`. Set both to `true` when project content is ready. Its collection is declared in `_config.yml`.

Keep the plugin list consistent with `Gemfile`. Keep configured third-party libraries consistent with `_includes/head.liquid` and `_includes/scripts.liquid`. Keep development files and AI instructions excluded from generated site content.

## Data files

| File                  | Purpose                                         |
| --------------------- | ----------------------------------------------- |
| `_data/cv.yml`        | CV webpage content under the top-level `cv` key |
| `_data/socials.yml`   | Contact and social profile links                |
| `_data/coauthors.yml` | Coauthor name matching and profile URLs         |
| `_data/venues.yml`    | Publication venue names, links, and colors      |
| `_data/citations.yml` | Stored publication citation counts              |

### Social links

Socials appear in the order defined in `_data/socials.yml`. Standard keys take the email address, username, or identifier expected by the Jekyll Socials plugin.

```yaml
email: name@example.com
github_username: username
scholar_userid: SCHOLAR_ID
```

Custom social entries can use a title, logo, and URL. Confirm the selected icon or image exists and open each changed profile link in the generated site.

```yaml
custom_social:
  logo: https://example.com/logo.png
  title: Research profile
  url: https://example.com/
```

### CV data

The CV layout reads `_data/cv.yml`. Preserve the current structure and personal information. The top-level `cv` object contains identity fields and named sections.

```yaml
cv:
  name: Name
  email: name@example.com
  sections:
    Education:
      - institution: University
        area: Field of study
        studyType: Degree
        start_date: 2026
        end_date: Present
```

Use current entries as examples when adding experience, education, skills, or languages. The downloadable PDF is selected with `cv_pdf` in `_pages/cv.md` and stored under `assets/pdf/`.

### Publication metadata

Coauthor matching uses surname keys and a list of accepted first-name forms. Follow the existing mapping when adding collaborators.

```yaml
surname:
  - firstname: ["Given", "Given Name"]
    url: https://example.com/
```

Venue keys match the BibTeX `abbr` field. Each venue can supply a URL and color.

```yaml
Conference:
  url: https://example.com/conference/
  color: "#68438C"
```

Citation counts are stored in `_data/citations.yml` and maintained by the citation-update workflow. Read the existing structure before editing this generated data.

## Validation and common issues

Run the formatting and production build commands in [AGENTS.md](../../AGENTS.md). Inspect any page that consumes modified data.

For YAML parse errors, check indentation, quoted values, and closing delimiters. For a setting that appears ineffective, locate its exact name in the consuming Liquid template. For missing social links, verify the plugin key and value. For incorrect local URLs, inspect the generated link and its `relative_url` filter.
