# Project Guide — Certificate & Testimonial Generator

## What This Is

A reusable, template-driven Bengali certificate and testimonial generator. It runs offline with plain HTML, CSS, and JavaScript; no build step is required.

## Key Files

- `index.html` — page shell and editor/preview markup
- `styles.css` — app and A4 landscape certificate styles
- `app.js` — templates, records, persistence, rendering, PDF, print
- `assets/logo-left.png`, `assets/logo-right.png` — default logos
- `assets/pattern-gold.png` — print-safe 3 mm gold-dot pattern tile
- `backup/index.original.html` — untouched pre-refactor backup
- `docs/certificate-template-plan.md` — architecture, plan, and implementation record
- `docs/certificate-process.md` — maintenance and extension process
- `.opencode/agents/certificate-builder.md` — project agent
- `.opencode/commands/certificate-build.md` — `/certificate-build` command

## Rules

- Keep the app as separate offline `index.html`, `styles.css`, and `app.js` files with vanilla JavaScript and CSS.
- Do not add a build step or external libraries, except the locally vendored SheetJS browser script required for offline spreadsheet import.
- Open `index.html` directly; no server is required.
- Preserve existing `pp_students_v1` records and `pp_settings_v2` settings. `pp_settings_v2` is read-only for migration.
- Never clear or overwrite user data automatically; delete only on an explicit confirmed delete action.
- Persist records, templates, defaults, and drafts in `localStorage` so a reload never loses them.
- Keep the current certificate as the default “প্রত্যয়ন পত্র” preset and make it look unchanged.
- Every visible certificate text must be editable from the template editor.
- Keep A4 landscape only.
- Support background types: uploaded image, built-in pattern, solid color, none.
- Support custom fields per template using `{{token}}` placeholders.
- Update the custom offline PDF renderer whenever a visual change affects the PDF.
- Keep the built-in pattern as the print-safe `assets/pattern-gold.png` 3 mm tile; avoid returning to repeating CSS radial gradients, which can hang Chrome printing with multiple certificates.
- Keep the Bengali UI style and terminology.
- Preserve existing CSS class names unless a change is unavoidable.

## Workflow

1. Read `docs/certificate-template-plan.md` and `docs/certificate-process.md`.
2. Inspect `index.html`, `styles.css`, and `app.js`.
3. Back up the files you are about to change before major edits.
4. Implement in the plan’s order.
5. Test preview, PDF, print, reload, and existing records.
6. Report changes and test results.

## Agent / Command

Use the `certificate-builder` agent or run:

```text
/certificate-build
```
