---
applyTo: "_scripts/**/*.js,assets/js/**/*.js"
---

# JavaScript Scripts Instructions

## Overview

The `_scripts/` directory contains JavaScript files that provide frontend functionality for the al-folio website. These scripts handle:

- **Search functionality** – Ninja-keys integration for search bar
- **Liquid template processing** – Files with `.liquid.js` extension process Jekyll Liquid syntax

## Key Script Files

### `search.liquid.js`

- **Purpose:** Generates searchable navigation data for the Ninja-keys search component
- **Type:** Liquid + JavaScript hybrid (Jekyll processes `.liquid.js` files)
- **Output:** Compiled to `/assets/js/search-data.js` via permalink frontmatter
- **Content:** Builds `ninja.data` array from site pages, posts, and navigation structure
- **Usage:** Included in `_includes/scripts.liquid` and loaded in layouts

## File Structure & Frontmatter

All scripts in `_scripts/` may include Jekyll frontmatter:

```javascript
---
permalink: /assets/js/filename.js
---
// JavaScript code here
```

**Key frontmatter fields:**

- `permalink:` – Specifies output path in compiled site (e.g., `/assets/js/search-data.js`)
- Comments/empty – Files with only JavaScript and no frontmatter are processed as-is

**Processing:**

- `.liquid.js` files – Processed by Jekyll's Liquid engine before JavaScript compilation
- `.js` files – Processed normally, passed through to assets directory
- **Note:** Files in `_scripts/` are ignored by Prettier (see `.prettierignore`) because `.liquid.js` files mix Liquid template syntax with JavaScript, which Prettier doesn't support

## JavaScript Patterns in al-folio

### Liquid + JavaScript Mixing (in `.liquid.js` files)

Example from `search.liquid.js`:

```javascript
---
permalink: /assets/js/search-data.js
---
// Regular JavaScript
const ninja = document.querySelector('ninja-keys');

// Liquid processing - Jekyll loops and variables
ninja.data = [
  {%- for page in site.pages -%}
    {
      id: {{ page.url | prepend: "nav-" | jsonify }},
      title: {{ page.title | jsonify }},
      handler: () => {
        window.location.href = {{ page.url | relative_url | jsonify }};
      },
    },
  {%- endfor -%}
];
```

**Important:**

- Use `jsonify` for values inserted into JavaScript and `relative_url` for local URL paths
- Curly braces `{{ }}` output variables
- Use `{%- -%}` (with hyphens) to control whitespace in generated output
- Keep JSON structures valid after Liquid processing

### ES6 Modules & Imports

The search component imports modules under `assets/js/search/`. Trace imports recursively before removing a module, since a file can be needed by another dependency even when no page references it directly.

Use `_includes/scripts.liquid` for script inclusion. The `_config.yml` library entries provide configured external resources.

### DOM Manipulation & Event Handlers

Scripts attach to specific DOM elements:

```javascript
const element = document.querySelector(".selector");
if (element) {
  element.addEventListener("click", (event) => {
    // Handle event
  });
}
```

## Common Modification Patterns

### Modifying Search Data Structure

In `search.liquid.js`:

1. Identify the Liquid loop building `ninja.data` array
2. Add new properties to each object:

```javascript
{
  id: {{ page.url | prepend: "nav-" | jsonify }},
  title: {{ title | jsonify }},
  newField: {{ page.new_property | jsonify }},  // Add new field
  handler: () => { ... }
}
```

3. Rebuild with `bundle exec jekyll build` to regenerate `/assets/js/search-data.js`

## Code Style Notes

**Prettier and \_scripts/:**

Files in `_scripts/` are **excluded from Prettier formatting** (defined in `.prettierignore`) because:

- `.liquid.js` files contain mixed Liquid template syntax and JavaScript
- Prettier doesn't understand or support this hybrid format
- Manual formatting consistency is required for these files

**When modifying \_scripts/ files:**

- Follow existing code style in the file (indentation, spacing, quotes)
- Maintain readability for Liquid + JavaScript mixed code
- Do NOT run Prettier on the `_scripts/` directory
- **DO run Prettier on the rest of the project** when making other changes: `npx prettier . --write`

## Validation & Testing

### Local Build Test

```bash
JEKYLL_ENV=production bundle exec jekyll build
bundle exec jekyll serve
# Visit http://localhost:4000 and verify functionality
```

### Checking Generated Output

After the build, verify the generated scripts exist and contain valid JavaScript.

```bash
# Check if script files exist in _site/assets/js/
ls _site/assets/js/

# Verify no Liquid syntax in generated output (should be pure JavaScript)
cat _site/assets/js/search-data.js | head -20
```

### Debugging Script Issues

**Script not loading:**

- Check browser DevTools Console for HTTP 404 errors
- Verify `permalink:` frontmatter matches script inclusion paths
- Check that script is actually in `_site/assets/js/` after build

**Liquid syntax errors:**

- Jekyll build will fail with "Liquid Exception" messages
- Check file for unclosed `{% %}` or `{{ }}` tags
- Ensure Liquid filters exist (`| relative_url`, `| slugify`, etc.)

**JavaScript errors:**

- Check browser console for runtime errors
- Verify all imported libraries are defined in `site.third_party_libraries` in `_config.yml`
- Test in both Chrome and Firefox for compatibility

The search data includes navigation, posts, news, and project entries. The reserved Projects index follows its `nav` flag. Test search results containing apostrophes, quotation marks, and non-ASCII text when changing serialization. Check script requests and browser errors in both light and dark mode.

Use the shared validation commands in [AGENTS.md](../../AGENTS.md).
