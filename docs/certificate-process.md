# Certificate & Testimonial Generator — Future Process

This document is the operating process for maintaining and extending the certificate app at `J:\Documents\LSC\Certificate`.

---

## 1. File Map

| File | Purpose |
|---|---|
| `index.html` | Page shell and editor/preview markup |
| `styles.css` | App UI, certificate, and print styles |
| `app.js` | Templates, records, storage, renderer, PDF, print |
| `assets/` | Default logos and the print-safe gold pattern tile |
| `backup/index.original.html` | Original single-file app before the refactor |
| `docs/certificate-template-plan.md` | Full implementation plan, architecture, and test record |
| `docs/certificate-process.md` | This process guide |
| `.opencode/agents/certificate-builder.md` | Dedicated OpenCode agent |
| `.opencode/commands/certificate-build.md` | `/certificate-build` command |
| `AGENTS.md` | Project instructions for all agents |

---

## 2. Agent

- **ID:** `certificate-builder`
- **Mode:** primary
- **Use for:** implementing the plan, fixing the certificate app, adding presets, and extending the template model.
- **Reads first:** the plan, this process, and `index.html`, `styles.css`, and `app.js`.

### How to use

```text
/certificate-build
```

Or select the `certificate-builder` agent and describe the task.

Examples:

```text
Continue the certificate plan from Step 4.
Add a new preset for অভিজ্ঞতা সনদ.
Fix the background image so it appears in the PDF.
Add a custom field for পূর্ববর্তী বিদ্যালয়.
```

---

## 3. Standard Process

### Phase 0 — Load context

1. Read `docs/certificate-template-plan.md`.
2. Read `docs/certificate-process.md`.
3. Inspect `index.html`, `styles.css`, and `app.js`.
4. Identify which template, renderer, or storage section is affected.
5. Check whether the task affects preview, PDF, print, or storage.

### Phase 1 — Protect data

1. Back up the files you are about to change (at minimum `app.js` and `styles.css`).
2. Do not clear `localStorage` or add any automatic reset.
3. Keep `pp_students_v1` compatible and treat `pp_settings_v2` as a read-only migration source.
4. Preserve the newer keys: `pp_templates_v1`, `pp_active_template_v1`, `pp_record_defaults_v1`, `pp_draft_v1`.
5. If a storage format must change, write a migration and keep the old keys until migration succeeds.

### Phase 2 — Design

1. Change the template model first.
2. Update the renderer second.
3. Update the editor controls third.
4. Update the PDF engine if visuals changed.
5. Keep the built-in gold pattern as the `assets/pattern-gold.png` tile; do not return to repeating CSS radial gradients, which can hang Chrome print with several certificates.
6. Never add a new hardcoded string when a template value can be used.

### Phase 3 — Implement

1. Make the smallest coherent change.
2. Keep the app split across offline `index.html`, `styles.css`, and `app.js` with vanilla JS/CSS.
3. Keep SheetJS at `assets/xlsx.full.min.js` as the sole bundled-library exception, retain `assets/LICENSE-SHEETJS.txt`, and never load it remotely at runtime.
4. Keep the Bengali UI style and terminology.
5. Preserve existing CSS class names where possible.
6. Keep the default “প্রত্যয়ন পত্র” preset visually identical to the original certificate.
7. Check that delete actions still require confirmation and never run on load.

### Phase 4 — Verify

Run the checklist in Section 6. Test both preview and PDF.

### Phase 5 — Record

1. Mark completed steps in the plan.
2. Note any new storage keys or migration steps.
3. Report what changed, what was tested, and any remaining risk.

---

## 4. Adding a New Certificate Type (No Code)

Once the template editor exists, adding a certificate type should not require code changes.

1. Open the app.
2. Select a similar preset.
3. Click **Duplicate**.
4. Rename the template.
5. Set the title.
6. Choose the background.
7. Edit the header text.
8. Edit the intro and paragraph.
9. Add or remove fields.
10. Edit the table.
11. Edit the signature block.
12. Export the template JSON as a backup.
13. Test preview, PDF, and print.

If the new type needs a layout the template model cannot express, extend the model instead of adding a one-off hardcoded layout.

---

## 5. Extending the Template Model (Code)

Use this process when a new certificate layout feature is required.

1. Add the field to the template model and the default preset.
2. Add it to the migration/default merge so old saved templates still load.
3. Add an editor control in the correct section.
4. Render it in `certHTML()`.
5. Update `drawCertCanvas()` if the feature affects the exported PDF.
6. Add the relevant checks to the test checklist.
7. Test the default preset and at least one other preset.

---

## 6. Test Checklist

- [x] Default certificate matches the current design (0.00 px layout delta).
- [x] Every visible text is editable.
- [x] Each preset previews correctly.
- [x] Each preset exports a valid one-page PDF.
- [x] Uploaded background survives reload.
- [x] Uploaded background appears in the PDF.
- [x] Pattern, color, and no-background modes work.
- [x] Border controls work, including outer/inner styles.
- [x] Left/right logo show, remove, and default restore work.
- [x] Optional school logo beside the school name works.
- [x] Watermark text/image, opacity, size, rotation, and color work.
- [x] Custom calendar selects previous dates and DOB.
- [x] Every certificate section keeps its own text color in preview, reload, and PDF.
- [x] Custom field appears in the form, preview, and PDF.
- [x] Token replacement works, including unknown tokens.
- [x] Template import/export round-trips.
- [x] Existing `pp_students_v1` records still load.
- [x] Existing `pp_settings_v2` migrates correctly.
- [x] Large background image is resized, saved, survives reload, and clears safely.
- [x] Print matches preview (3 records → 3 pages).
- [x] Excel/CSV import previews data, maps fields, skips blank names, and appends without replacing existing records.
- [x] Spreadsheet import works offline with multiple worksheets and header/no-header modes.
- [x] No console errors.
- [x] Narrow-screen layout remains usable (420 px, one column, no overflow).

---

## 7. Definition of Done

- The app is a reusable certificate/testimonial generator.
- The current certificate is the default template and looks unchanged.
- All visible texts are editable.
- Backgrounds can be uploaded, patterned, or colored.
- Certificate types can define their own fields.
- Templates can be saved, switched, imported, and exported.
- PDF and print work offline for every preset.
- Existing user data is preserved.
- The plan and process are updated when the architecture changes.

---

## 8. Quick Reference

```text
Project:  J:\Documents\LSC\Certificate
App:      index.html + styles.css + app.js
Assets:   assets/logo-left.png, assets/logo-right.png, assets/pattern-gold.png
Backup:   backup/index.original.html
Plan:     docs/certificate-template-plan.md
Process:  docs/certificate-process.md
Agent:    certificate-builder
Command:  /certificate-build
Test:     temporary headless-Chrome scripts (74 core checks + feature smoke checks)
```
