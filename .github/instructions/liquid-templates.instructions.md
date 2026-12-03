---
applyTo: "**/*.liquid"
---

# Liquid Templates Instructions

## Liquid Template Basics

This al-folio repository uses Liquid templating extensively. When modifying `.liquid` files:

### Key Directories

- `_includes/` – Reusable template components (imported with `{% include %}`)
- `_layouts/` – Page layout templates (specified in frontmatter with `layout: name`)

### Common Liquid Tags in al-folio

- `{% include filename.liquid %}` – Includes template component
- `{% for item in collection %}...{% endfor %}` – Loops
- `{% if condition %}...{% endif %}` – Conditionals
- `{{ variable }}` – Output variable
- `{% assign var = value %}` – Assign variable
- `{% capture %}...{% endcapture %}` – Capture output to variable
- `| date: format` – Date filtering
- `| where: "key", "value"` – Collection filtering

### Important al-folio Liquid Components

- `_includes/citation.liquid` – Post citation block
- `_layouts/bib.liquid` – Publication entry rendering
- `_includes/footer.liquid` – Site footer
- `_includes/head.liquid` – Page <head> section
- `_includes/header.liquid` – Site header/navigation
- `_includes/projects.liquid` – Project display
- `_includes/scripts.liquid` – Global scripts
- `_includes/selected_papers.liquid` – Featured publications display

### Prettier Formatting for Liquid

Prettier with `@shopify/prettier-plugin-liquid` enforces formatting:

- Single quotes around strings in Liquid tags
- Consistent spacing
- Indentation with 2 spaces
- Run `npx prettier . --write` before committing

## Common Modification Patterns

### Modifying Site Header/Navigation

- Edit `_includes/header.liquid`
- Control page links with `nav` and `nav_order` in page frontmatter
- Preview with `bundle exec jekyll serve` at http://localhost:4000

### Adding a New Component Include

1. Create new file in `_includes/mycomponent.liquid`
2. Use Liquid syntax for conditionals, loops, and variable output
3. Call it from templates: `{% include mycomponent.liquid %}`
4. Build with `bundle exec jekyll build` and inspect the generated markup

### Adjusting Styling with Liquid

- Some SCSS variables can be controlled via Liquid logic
- Avoid mixing complex Liquid with CSS; keep templates focused

## Validation Before Committing

**Always run these checks:**

1. **Prettier format check:**

   ```bash
   npx prettier _includes/ _layouts/ --check
   npx prettier . --write  # Fix formatting
   ```

2. **Build test:**

   ```bash
   JEKYLL_ENV=production bundle exec jekyll build
   bundle exec jekyll serve
   ```

3. **Visual verification:**
   - Open http://localhost:4000
   - Check that your changes rendered correctly
   - Verify no broken layout or missing content

Preserve valid output when blog and project collections are empty. Use `relative_url` for local links and escape text in attributes. Confirm includes, configured libraries, and asset paths exist after removing a feature.

For shared template changes, inspect the four main pages at desktop and mobile widths. Verify navigation, search, light/dark mode, images, and CV sections. Follow [AGENTS.md](../../AGENTS.md) for the shared validation commands.
