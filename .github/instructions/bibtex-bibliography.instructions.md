---
applyTo: "**/*.bib,_bibliography/**"
excludeAgent: "code-review"
---

# BibTeX Bibliography Instructions

## BibTeX Format Basics

The website repository uses BibTeX for managing publications. All entries are stored in `_bibliography/papers.bib`.

### Standard BibTeX Entry Types

```bibtex
@article{key,
  title={Title},
  author={Author, A. and Author, B.},
  journal={Journal Name},
  volume={10},
  pages={1--20},
  year={2023},
  publisher={Publisher Name}
}

@inproceedings{key,
  title={Title},
  author={Author, A.},
  booktitle={Proceedings of Conference},
  year={2023}
}

@book{key,
  title={Book Title},
  author={Author, A.},
  publisher={Publisher Name},
  year={2023}
}
```

## al-folio Custom BibTeX Keywords

The publication template supports custom fields for links, previews, and abstracts.

### Available Custom Keywords

- **abstract:** Full abstract text (multi-line text in curly braces)
- **award:** Award or distinction (`award: Best Paper Award`)
- **code:** URL to source code repository (`code: https://github.com/user/repo`)
- **google_scholar_id:** Article identifier used with stored citation counts
- **doi:** Digital Object Identifier (`doi: 10.1234/example`)
- **html:** URL to full text or project page (`html: https://example.com`)
- **pdf:** URL or path to PDF file (`pdf={2023-paper.pdf}`)
- **poster:** URL to conference poster (`poster: /assets/posters/poster.pdf`)
- **preview:** URL to preview image (`preview={paper-preview.jpg}`)
- **selected:** Boolean to feature on the homepage (`selected: true`)
- **slides:** URL to presentation slides (`slides: /assets/slides/2023.pdf`)

### Example Entry with Custom Keywords

```bibtex
@article{smith2023important,
  title={Important Research},
  author={Smith, John and Doe, Jane},
  journal={Nature},
  volume={100},
  pages={1--10},
  year={2023},
  publisher={Nature Publishing Group},
  abstract={This is the full abstract text. It can span multiple lines.},
  pdf={smith2023.pdf},
  code={https://github.com/example/repo},
  preview={smith2023.jpg},
  doi={10.1234/nature.12345},
  selected={true}
}
```

## Formatting Rules

### Key Considerations

1. **Unique keys:** Each entry must have a unique key (first parameter)
2. **Author names:** Separate multiple authors with `and`
3. **Curly braces:** Protect capitalized words in titles with `{Curly Braces}` to preserve capitalization
4. **Special characters:** Use LaTeX escape sequences (`{\`e}`for é,`{\~n}` for ñ)
5. **URLs:** Place URLs in `{curly braces}` to prevent issues
6. **Ordering:** Follow the existing entry order and the bibliography sorting settings in `_config.yml`

### Common Mistakes to Avoid

- ❌ `author=Smith, John` → ✅ `author={Smith, John}`
- ❌ `journal=Science` → ✅ `journal={Science}` or `journal = "Science"`
- ❌ `title=Deep Learning` (loses capitalization) → ✅ `title={Deep Learning}` or `title={{D}eep {L}earning}`
- ❌ `pdf=http://...` → ✅ `pdf={http://...}`

## Jekyll-Scholar Integration

The `jekyll-scholar` plugin processes BibTeX and generates bibliography pages.

### How it Works

1. Entries in `_bibliography/papers.bib` are read
2. `_pages/publications.md` renders the bibliography using `_layouts/bib.liquid`
3. Posts/pages can reference entries using `{% cite key %}`
4. Custom keywords control what displays on publication entries

### Displaying Publications

In pages/posts, use:

- `{% cite key %}` – Cite an entry inline
- `{% bibliography %}` – Display full bibliography

## File Paths in BibTeX

The template resolves publication asset fields as follows.

- **PDF files:** Use just the filename (automatically resolved to `assets/pdf/`)
  - Example: `pdf={smith2023.pdf}` → resolves to `assets/pdf/smith2023.pdf`
- **Preview images:** Use just the filename (automatically resolved to `assets/img/publication_preview/`)
  - Example: `preview={smith2023.jpg}` → resolves to `assets/img/publication_preview/smith2023.jpg`
- **Absolute URLs:** Include full URL for external resources
  - Example: `code={https://github.com/user/repo}`
  - Example: `html={https://example.com/paper}`

## Validation

### Before Committing BibTeX Changes

1. **Syntax check:** Verify no unclosed braces or quotes
2. **Build test:**
   ```bash
   JEKYLL_ENV=production bundle exec jekyll build
   bundle exec jekyll serve
   # Open http://localhost:4000/publications/
   ```
3. **Publication page:** Open publications page and verify entries display correctly

### Common BibTeX Build Errors

- `Invalid bibtex reference 'key'` – Key doesn't exist in papers.bib
- `Unmatched braces` – Missing closing brace in entry
- `Unknown entry type` – Entry type (after @) is misspelled
- `PDF not found` – Path in pdf field is incorrect

## Editing and Maintenance

### Adding New Entries

1. Add entry to `_bibliography/papers.bib`
2. Use consistent key naming (e.g., `LastnameYear` or `Lastname2023details`)
3. Ensure all required fields are present
4. Build with `bundle exec jekyll build` and inspect the resulting entries

### Modifying Existing Entries

- Preserve author order, contribution markers, titles, abstracts, and identifiers unless the user requests a change
- Adding custom keywords (pdf, code, etc.) enriches display
- Test build after modifications to verify display

### Removing Entries

- Delete or comment out (prefix with `%`) the entire entry
- Search for uses of the citation key and check linked assets before removing an entry

Preserve the existing author metadata and use the shared checks in [AGENTS.md](../../AGENTS.md).
