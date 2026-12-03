# Agent instructions for Cenwei Zhang's website

This is Cenwei Zhang's personal academic website, built with Jekyll and al-folio. The main navigation contains About, Blog, Publications, and CV. Projects has a prepared page and collection for future use.

Use [README.md](README.md) for the content map and local preview commands. Use [.github/copilot-instructions.md](.github/copilot-instructions.md) for shared implementation guidance and [.github/GIT_WORKFLOW.md](.github/GIT_WORKFLOW.md) for Git conventions.

| Work                             | Instructions                                                                                                         |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Pages, posts, news, and projects | [.github/instructions/markdown-content.instructions.md](.github/instructions/markdown-content.instructions.md)       |
| Site settings and data           | [.github/instructions/yaml-configuration.instructions.md](.github/instructions/yaml-configuration.instructions.md)   |
| Publications                     | [.github/instructions/bibtex-bibliography.instructions.md](.github/instructions/bibtex-bibliography.instructions.md) |
| Templates                        | [.github/instructions/liquid-templates.instructions.md](.github/instructions/liquid-templates.instructions.md)       |
| JavaScript                       | [.github/instructions/javascript-scripts.instructions.md](.github/instructions/javascript-scripts.instructions.md)   |
| Site customization               | [.github/agents/customize.agent.md](.github/agents/customize.agent.md)                                               |
| Documentation                    | [.github/agents/docs.agent.md](.github/agents/docs.agent.md)                                                         |

Preserve the author's wording, publication metadata, and personal files when editing layout or infrastructure. Keep changes within the requested scope and check references before removing resources. The reserved Projects page starts with `nav` and `sitemap` set to `false`.

Use the locked dependencies and validate the resulting site.

```bash
npm ci
bundle install
npx --no-install prettier . --check
JEKYLL_ENV=production bundle exec jekyll build
npx --no-install purgecss -c purgecss.config.js
```

Format changed files with Prettier when needed. Review the generated pages affected by the change, including navigation, local links, images, search, and light/dark mode. Report checks that could not run and their concrete blockers.
