# Reusable Certificate & Testimonial Generator — Implementation Plan

- **Project:** `J:\Documents\LSC\Certificate`
- **Target files:** `index.html`, `styles.css`, `app.js`, `assets/`
- **Plan date:** 2026-12-02
- **Status:** Implemented; spreadsheet import supports Excel and CSV with field mapping and preview.
- **Mode:** Separate offline HTML/CSS/JS files, no build step; SheetJS is bundled locally for spreadsheets.

---

## 1. Goal

Convert the existing single-purpose “প্রত্যয়ন পত্র” app into a reusable certificate and testimonial generator where:

- Any certificate type can be created from a template.
- Every visible text is editable.
- The background is changeable (uploaded image, built-in pattern, or solid color).
- Different certificate types can define different data fields.
- The current certificate remains the default and looks unchanged.
- Existing saved data continues to work.
- PDF and print output still work offline.
- Student records can be imported from Excel/CSV with explicit column mapping.

---

## 2. Confirmed Decisions

| Decision | Choice |
|---|---|
| Flexibility | Presets + full editor |
| Page layout | A4 landscape only |
| Backgrounds | Uploaded image + built-in patterns + solid colors |
| Data fields | Custom fields per template; current fields are the default |
| File structure | Separate offline `index.html`, `styles.css`, `app.js` |
| Dependencies | No build step; locally bundled SheetJS 0.20.3 is used only for offline spreadsheet import (optional Google Fonts link degrades to system Bengali fonts offline) |
| Existing data | Migrate safely; never auto-delete |

---

## 3. Current State

The app is implemented as a reusable generator. The following are all template-controlled:

- Government header lines, school name, address, and school meta text
- Certificate title, academic year, date, class, and exam name
- Intro line, field labels, closing paragraph, and bold tokens
- “সিরিয়াল নং” and “তারিখ” labels
- Grade table, signatures, and footer
- Gold-dot pattern, uploaded image, solid color, and no-background modes
- Border colors, thicknesses, styles, inner fill, and opacity
- Left/right logos with show/remove controls, plus optional school logo beside the school name
- Watermark (text or logo/image) with opacity, size, rotation, and color
- Logos and fonts, including custom font upload
- Custom Bengali calendar picker for date fields (no native date picker)
- Excel/CSV record import with worksheet selection, column-to-field mapping, preview, and additive import
- A4 landscape layout

The offline PDF renderer now supports the same backgrounds, overlays, borders, and text as the preview. The built-in pattern uses `assets/pattern-gold.png` so preview, print, and PDF use the same print-safe tile.

### Storage keys in use
- `pp_settings_v2` — legacy settings; read-only migration source
- `pp_students_v1` — student records
- `pp_templates_v1` — template library
- `pp_active_template_v1` — active template ID
- `pp_record_defaults_v1` — default village/post/upazila/district
- `pp_draft_v1` — unsaved record draft

---

## 4. Architecture

The certificate renders from a saved **template object** instead of hardcoded HTML.

### 4.1 Template model

```js
{
  id: "tpl_...",
  name: "প্রত্যয়ন পত্র",

  background: {
    type: "pattern",        // pattern | image | color | none
    pattern: "goldDots",    // goldDots | none
    image: "",              // uploaded data URL
    fit: "cover",           // cover | contain
    opacity: 1,
    color: "#fffdf6",       // solid color mode
    overlay: "",            // optional overlay color
    overlayOpacity: 0.25
  },

  frame: {
    outer: { show: true, color: "#b8902f", width: 1.1, style: "solid" },
    inner: { show: true, color: "#b8902f", width: 0.5, style: "solid" },
    innerFill: "#fffdf6",
    innerOpacity: 1          // lower this to let an image show through
  },

  header: {
    logoL: "",               // empty = assets/logo-left.png
    logoR: "",               // empty = assets/logo-right.png
    showLogoL: true,
    showLogoR: true,
    schoolLogo: "",          // optional logo beside school name
    showSchoolLogo: false,
    schoolLogoSize: 9,       // mm
    lines: [
      "গণপ্রজাতন্ত্রী বাংলাদেশ সরকার",
      "প্রাথমিক ও গণশিক্ষা মন্ত্রণালয়",
      "প্রাথমিক শিক্ষা অধিদপ্তর"
    ],
    school: "লিডারশিপ স্কুল এন্ড কলেজ",
    address: "গ্রাম: লোহাগাড়া, ডাকঘর: লোহাগাড়া সদর, উপজেলা: লোহাগাড়া, জেলা: চট্টগ্রাম।",
    meta: "বিদ্যালয় প্রতিষ্ঠার সন: ২০২১ খ্রি., IPEMIS নং: ৯১৪০৮০৪১৬০৪"
  },

  meta: {
    showSerial: true,
    serialLabel: "সিরিয়াল নং",
    showDate: true,
    dateLabel: "তারিখ"
  },

  title: "প্রত্যয়ন পত্র",

  doc: {
    year: "২০২৬",
    date: "০২/১২/২০২৬",
    cls: "৫ম",
    exam: "তৃতীয় প্রান্তিক মূল্যায়নে"
  },

  body: {
    intro: "এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,",
    fields: [
      { key: "father", label: "পিতা", row: 1, width: 1 },
      { key: "mother", label: "মাতা", row: 1, width: 1 },
      { key: "vil", label: "গ্রাম", row: 2, width: 1 },
      { key: "po", label: "ডাকঘর", row: 2, width: 1 },
      { key: "up", label: "উপজেলা", row: 3, width: 1 },
      { key: "di", label: "জেলা", row: 3, width: 1 },
      { key: "dob", label: "জন্ম তারিখ", row: 4, width: 3 },
      { key: "roll", label: "রোল নং", row: 4, width: 1 }
    ],
    paragraph: "এই বিদ্যালয়ে {{year}} শিক্ষাবর্ষে {{class}} শ্রেণিতে অধ্যয়ন শেষে {{exam}} অংশগ্রহণ করে সাফল্যের সাথে উত্তীর্ণ হয়েছে। তার অর্জিত ফলাফল **{{result}}**। সে পরবর্তী শ্রেণিতে উন্নীত হওয়ার যোগ্য। আমি তার সর্বাঙ্গীন সাফল্য কামনা করি।",
    boldTokens: ["result"]
  },

  table: {
    show: true,
    position: "top-right",   // top-right | top-left
    rows: [
      ["নম্বর", "গ্রেড ও অবস্থান"],
      ["৮০-১০০", "ক-অতি উত্তম"],
      ["৬০-৭৯", "খ-উত্তম"],
      ["৪০-৫৯", "গ-সন্তোষজনক"],
      ["০০-৩৯", "ঘ-সহায়তা প্রয়োজন"]
    ]
  },

  signatures: {
    left: ["স্বাক্ষর", "শ্রেণি শিক্ষক"],
    right: {
      designation: "প্রধান শিক্ষক",
      school: "লিডারশিপ স্কুল এন্ড কলেজ",
      place: "লোহাগাড়া, চট্টগ্রাম"
    }
  },

  footer: "",

  textColors: {
    header: "#111111",
    school: "#111111",
    address: "#111111",
    meta: "#111111",
    serialDate: "#111111",
    title: "#111111",
    body: "#111111",
    table: "#111111",
    signatures: "#111111",
    footer: "#111111"
  },

  watermark: {
    show: false,
    type: "text",            // text | image
    text: "{{school}}",
    image: "",
    opacity: 0.12,
    size: 48,
    rotation: 0,
    color: "#b8902f"
  },

  fonts: {
    body: "Noto Sans Bengali",
    heading: "Noto Serif Bengali",
    custom: ""               // uploaded font data URL
  }
}
```

### 4.2 Token system

Body text and table cells support placeholders:

```text
{{name}} {{father}} {{mother}} {{vil}} {{po}} {{up}} {{di}}
{{dob}} {{roll}} {{result}} {{year}} {{date}} {{class}}
{{exam}} {{school}} {{serial}} {{address}}
```

Rules:

- Unknown tokens are left visible so mistakes are easy to spot.
- Custom fields use their key as the token name.
- `**text**` renders as bold, or tokens listed in `boldTokens` render bold automatically.
- Multi-line body text keeps line breaks.

### 4.3 Presets

- প্রত্যয়ন পত্র (current layout, default)
- চারিত্রিক সনদ
- ছাড়পত্র
- অভিজ্ঞতা সনদ
- প্রশংসাপত্র
- খালি টেমপ্লেট (blank)

Each preset is a complete template object. Presets are starting points; editing one does not change the others until saved.

### 4.4 Template library

- Create, duplicate, rename, delete
- Save active template
- Import/export template JSON
- Reset current template to its preset
- Persist in `localStorage`

### 4.6 Spreadsheet record import

- Accepts `.xlsx`, `.xls`, and `.csv` files using the locally bundled SheetJS 0.20.3 browser script at `assets/xlsx.full.min.js` (Apache 2.0; see `assets/LICENSE-SHEETJS.txt`).
- Works offline and adds no build step or remote runtime request.
- Lets the user choose a worksheet, whether the first row contains headers, and which spreadsheet column maps to each active template record field.
- Shows a preview before import, auto-maps common Bengali/English headings, skips rows without a student name, and asks for confirmation before appending records.
- Never replaces or clears existing records; imports are capped at 10,000 rows and files at 25 MB.

### 4.5 Dynamic record fields

The student/record form renders from `template.body.fields`:

- Core keys keep working: `name`, `father`, `mother`, `vil`, `po`, `up`, `di`, `dob`, `roll`, `gpa`, `serial`.
- Custom fields are additional keys on the record object.
- A record stores a flat map, so switching templates never crashes; missing values render blank.
- Editing a record updates the active template’s fields only in the form; stored values remain.

---

## 5. UI Changes

The left sidebar becomes a **Template editor** with collapsible sections:

1. **Template**
   - Select active template
   - New / Duplicate / Rename / Delete
   - Import JSON / Export JSON
   - Reset to preset

2. **Background**
   - Type: pattern / image / color / none
   - Image upload with preview and remove
   - Fit: cover / contain
   - Opacity slider
   - Overlay color
   - Pattern selector

3. **Frame**
   - Outer border show/hide, color, width, style
   - Inner border show/hide, color, width, style

4. **Header**
   - Left/right logo upload, show/hide, remove, and default restore
   - Optional school logo beside the school name, with size and remove
   - Government lines 1–3
   - School name
   - Address
   - Meta line

5. **Title & meta**
   - Title
   - Serial show/hide and label
   - Date show/hide and label
   - Custom Bengali calendar picker for the certificate date

6. **Body**
   - Intro text
   - Field rows: add / remove / reorder / label / token key / width
   - Paragraph template
   - Bold-token list
   - Token insert helper

7. **Table**
   - Show/hide
   - Position
   - Editable rows

8. **Signatures & footer**
   - Left signature lines
   - Right designation / school / place
   - Footer text

9. **Watermark**
   - Show/hide
   - Text or logo/image
   - Opacity, size, rotation, and color
   - Upload/remove image

10. **Per-section text colors**
    - Government header, school name, address, extra info
    - Serial/date, title, body, table, signatures, footer
    - Each section has its own color picker

11. **Fonts**
   - Existing font selectors
   - Custom font upload

The record form, list, preview, PDF buttons, bulk paste, spreadsheet import, and clear-all behavior stay in place.

---

## 6. Rendering Changes

Refactor `certHTML(s, idx)` to read the active template `T`:

- `T.header` → header block
- `T.meta` → serial/date row
- `T.title` → title
- `T.body.intro` → intro line
- `T.body.fields` → field rows
- `T.body.paragraph` → resolved token paragraph
- `T.table` → optional table
- `T.signatures` → signature block
- `T.footer` → optional footer

New helpers:

- `resolveTokens(text, record)`
- `renderFieldRows(record)`
- `renderTable()`
- `applyTemplateStyles(T)`
- `templateToJSON()` / `templateFromJSON()`

Keep the existing CSS class names where possible (`.cert`, `.o`, `.b`, `.i`, `.c`, `.hd`, etc.) to reduce risk.

---

## 7. Background Handling

- `.b` becomes the dynamic background layer.
- Pattern mode uses the print-safe `assets/pattern-gold.png` 3 mm tile; more patterns can be added later.
- Image mode uses `background-image: url(dataURL)` with `cover` or `contain`.
- Color mode uses a solid background.
- Overlay is a separate layer above the image and below the content.
- Inner panel `.i` can become transparent when the background should show through.
- Upload handler:
  - Reads the file.
  - Draws it to a canvas.
  - Resizes to a maximum of about 2000 px on the long side.
  - Exports JPEG at about 0.85 quality.
  - Saves the data URL in the template.
  - Warns if `localStorage` quota is exceeded.

---

## 8. PDF and Print

The custom PDF engine currently draws the DOM to a canvas. It must be extended to:

- Draw the background image with `cover` or `contain`.
- Draw the overlay color.
- Draw the dot pattern when selected.
- Draw dynamic border colors, widths, styles, and visibility.
- Draw text using the per-section template colors.
- Draw the watermark as text or image with opacity and rotation.
- Wait for background and logo images to load before rendering.
- Keep A4 landscape at `841.89 × 595.28 pt`.
- Keep the existing offline PDF assembly.

Print CSS stays A4 landscape. Printing should match the preview.

---

## 9. Storage and Migration

Storage keys:

- `pp_templates_v1` — template library (new)
- `pp_active_template_v1` — active template ID (new)
- `pp_record_defaults_v1` — default village/post/upazila/district for new records (new)
- `pp_draft_v1` — unsaved form draft, restored after reload (new)
- `pp_students_v1` — records (existing; read and written in place)
- `pp_settings_v2` — legacy settings (existing; **read-only** migration source)

Migration and persistence:

1. On first load, if `pp_templates_v1` is missing or empty:
   - Read `pp_settings_v2`.
   - Build the default “প্রত্যয়ন পত্র” template from those values.
   - Keep `pp_students_v1` records unchanged.
   - Save the template library.
2. `pp_settings_v2` is never written or cleared.
3. Records are saved immediately on add/edit/delete; templates, defaults, and drafts save on change.
4. Deletion only happens through the confirmed delete/clear buttons — never on reload.
5. If a saved template is invalid, normalize it and fall back to defaults for missing properties.
6. If `localStorage` quota is exceeded, keep the in-memory change and notify the user.

---

## 10. Implementation Steps

- [x] **Step 1 — Backup and baseline**
  - Copy `index.html` to a backup before edits.
  - Confirm the current preview and PDF output work.

- [x] **Step 2 — Template model**
  - Add default template object.
  - Add preset templates.
  - Add `resolveTokens` and template helpers.
  - Add migration from `pp_settings_v2`.

- [x] **Step 3 — Renderer refactor**
  - Replace hardcoded header, title, meta, body, table, and signature strings.
  - Keep the default output visually identical.
  - Verify blank record and filled record renders.

- [x] **Step 4 — Editor UI**
  - Build the template editor sections.
  - Wire inputs to the active template.
  - Add field-row add/remove with row-number and width controls (row number groups fields on one line).
  - Add a visible token reference under the body editor.

- [x] **Step 5 — Presets and library**
  - Add template selector and library actions (new/copy/delete/save).
  - Add import/export JSON.
  - Presets are added as new templates rather than resetting an existing one.

- [x] **Step 6 — Dynamic record form**
  - Render form fields from the active template.
  - Preserve core fields and existing records.
  - Save custom fields on records.

- [x] **Step 7 — Background and PDF**
  - Implement pattern/image/color modes.
  - Add image resize/compress.
  - Use a print-safe 3 mm PNG tile for the built-in pattern.
  - Update `drawCertCanvas` for backgrounds, overlays, borders, and the pattern tile.
  - Wait for images before PDF generation.

- [x] **Step 8 — Testing and polish**
  - [x] Run the automated browser checks (74 passing).
  - [x] Check print output (3 records = 3 A4 landscape pages).
  - [x] Check mobile/narrow layout at 420 px wide.
  - [x] Add short inline help text in Bengali.

---

## 11. Test Checklist

- [x] Default certificate matches the current design (layout delta 0.00 px vs the backup).
- [x] Every hardcoded text is editable.
- [x] Each preset previews correctly (automated check).
- [x] Each preset exports a valid one-page PDF (automated check).
- [x] Uploaded background survives reload.
- [x] Uploaded background appears in the PDF (page JPEG decodes with rendered content).
- [x] Pattern, color, and no-background modes work.
- [x] Border controls work.
- [x] Custom field appears in the form, preview, and PDF.
- [x] Token replacement works, including unknown-token visibility.
- [x] Template import/export round-trips.
- [x] Existing `pp_students_v1` records still load.
- [x] Existing `pp_settings_v2` migrates correctly.
- [x] Large background image is resized, saved, survives reload, and clears safely.
- [x] Print matches preview (3 records → 3 A4 landscape pages).
- [x] No console errors.
- [x] Narrow-screen layout remains usable (single column, no horizontal overflow).

---

## 12. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| `localStorage` quota exceeded by images | Resize/compress backgrounds; warn user; keep in-memory |
| PDF renderer misses background image | Add explicit image drawing and image-load wait |
| Migration loses old settings | Read-only migration; keep old keys untouched |
| Custom fields break old records | Flat record map; blank rendering for missing keys |
| Template changes damage default design | Keep current design as default preset; test before/after |
| Token typos | Leave unknown tokens visible; provide token insert helper |
| Very long text overflows | Keep existing overflow rules; add editor hint; test with long values |
| Different templates show wrong fields | Record form is driven by active template; values remain stored |

---

## 13. Definition of Done

- The app is a reusable certificate/testimonial generator.
- The current certificate is the default template and looks unchanged.
- All visible texts are editable.
- Backgrounds can be uploaded, patterned, or colored.
- Certificate types can define their own fields.
- Templates can be saved, switched, imported, and exported.
- PDF and print work offline for every preset.
- Existing user data is preserved.

---

# Part 2 — Future Agent and Process

> **Important:** This section documents the agent and command files to install after switching from **Plan** to **Build** mode. Plan mode cannot create files outside the plan directory.

## 14. Future Agent

### 14.1 Agent file

Install at:

```text
J:\Documents\LSC\Certificate\.opencode\agents\certificate-builder.md
```

Or globally at:

```text
C:\Users\Naimullah_Md_Jakaria\.config\opencode\agents\certificate-builder.md
```

Contents:

```md
---
description: Builds and maintains the reusable certificate and testimonial generator
mode: primary
color: "#0f6b4a"
---

You are the certificate builder for the project at `J:\Documents\LSC\Certificate`.

Before changing anything, read:

1. `docs/certificate-template-plan.md`
2. `J:\Documents\LSC\Certificate\index.html`

Follow the plan, and keep the app as a single offline `index.html` using vanilla JavaScript and CSS. Do not add a build step or external libraries.

## Non-negotiable rules

- Preserve the existing `pp_students_v1` records and `pp_settings_v2` settings.
- Never delete user data automatically.
- Keep the current certificate as the default “প্রত্যয়ন পত্র” preset and make it look identical.
- Every visible certificate text must be editable from the template editor.
- Keep A4 landscape only.
- Support background types: image, pattern, color, none.
- Support custom fields per template with token placeholders.
- Update the custom offline PDF renderer when adding background images or layout changes.
- Keep the existing Bengali UI style and terminology.
- Do not rename or remove existing CSS classes unless necessary.
- Make focused edits and explain each major change.

## Workflow

1. Read the plan and inspect `index.html`.
2. Back up `index.html` before major edits.
3. Implement the plan in the order given: template model, renderer, editor, presets, dynamic fields, background/PDF, tests.
4. After each phase, re-read the changed sections and check for syntax errors.
5. Run the test checklist from the plan.
6. Report what changed, what was tested, and any remaining risks.

## Quality checks

- Preview renders for a blank record and a filled record.
- Every preset renders and exports.
- Background image survives reload and appears in the PDF.
- Existing saved records still load.
- No console errors.
- Print output matches the preview.

If a requirement conflicts with the current data model, explain the conflict and choose the safest backward-compatible option.
```

### 14.2 Agent behavior summary

- **Mode:** primary
- **Model:** inherits the current session model
- **Access:** normal build access
- **Purpose:** implement and maintain the certificate generator
- **Scope:** `J:\Documents\LSC\Certificate`

---

## 15. Future Command

### 15.1 Command file

Install at:

```text
J:\Documents\LSC\Certificate\.opencode\commands\certificate-build.md
```

Contents:

```md
---
description: Implement the reusable certificate generator plan
agent: certificate-builder
---

Read the plan at `docs/certificate-template-plan.md` and implement it in `J:\Documents\LSC\Certificate\index.html`.

Work in the plan’s order:

1. Back up the current file.
2. Add the template model and migrate existing settings.
3. Refactor the certificate renderer.
4. Build the template editor.
5. Add presets and the template library.
6. Make record fields dynamic.
7. Add background upload and update the PDF renderer.
8. Run the test checklist.

Keep it a single offline HTML file with vanilla JS/CSS. Preserve existing data. Report all changes and test results when finished.
```

### 15.2 Usage

```text
/certificate-build
```

Or select the `certificate-builder` agent directly and describe the task.

---

## 16. Standard Implementation Process (for future changes)

Use this process for every future certificate feature or new certificate type.

### Phase A — Understand
1. Read the plan.
2. Inspect the current `index.html`.
3. Identify which template fields are affected.
4. Check whether the change affects preview, PDF, print, or storage.

### Phase B — Design
1. Decide whether the change belongs in the template model, editor, renderer, or PDF engine.
2. Keep backward compatibility with existing records.
3. Prefer extending the template model over adding new hardcoded strings.

### Phase C — Implement
1. Back up `index.html`.
2. Make the smallest coherent change.
3. Update the template model first.
4. Update the renderer next.
5. Update the editor controls.
6. Update the PDF engine if visuals changed.

### Phase D — Verify
1. Test the default preset.
2. Test each affected preset.
3. Test blank and filled records.
4. Test reload and migration.
5. Test PDF and print.
6. Test narrow screens.
7. Check the console for errors.

### Phase E — Record
1. Update this plan if the architecture changes.
2. Note any new storage keys or migration steps.
3. Report what changed and what remains.

---

## 17. How to Add a New Certificate Type in the Future

No code changes should be required.

1. Open the app.
2. Select a similar preset and click **Duplicate**.
3. Rename the template.
4. Set the title.
5. Set the background.
6. Edit the header.
7. Edit the intro and paragraph.
8. Add or remove fields.
9. Edit the table.
10. Edit the signature block.
11. Export the template JSON as a backup.
12. Save and test preview + PDF.

If the new type needs a layout the template model cannot express, extend the model, not the hardcoded renderer.

---

## 18. Installation Checklist

- [x] Create `.opencode/agents/certificate-builder.md`
- [x] Create `.opencode/commands/certificate-build.md`
- [x] Confirm OpenCode discovers the agent and command
- [x] Run `/certificate-build`
- [x] Verify the plan file is readable by the agent
- [x] Keep `index.html` backed up before the first run (`backup/index.original.html`)

---

## 19. Next Steps

The build phase is complete. Remaining optional work:

1. Decide whether to bundle the Google Fonts locally for a fully network-free install.
2. If the built-in pattern is redesigned, keep it as a tiled bitmap and recheck print with several records.
3. If the template model gains new visual layers, mirror them in `drawCertCanvas()` and add a PDF check.

---

## 20. Implementation Record (2026-12-02)

### Files

| File | Role |
|---|---|
| `index.html` | Page shell, editor panels, record form container, preview, PDF/print buttons |
| `styles.css` | App UI, dynamic background/frame layers, record form, A4 landscape certificate, print rules |
| `app.js` | Defaults, presets, normalization, storage/migration, editor bindings, renderer, PDF engine, events |
| `assets/logo-left.png`, `assets/logo-right.png` | Default logos extracted from the original base64 data |
| `assets/pattern-gold.png` | Print-safe 3 mm gold-dot pattern tile used by preview and print |
| `backup/index.original.html` | Original 912 KB single-file app, untouched |

### Verified with automated headless-Chrome checks (74 passing)

- First boot renders templates, presets, form, and preview without console errors.
- Legacy `pp_settings_v2` values migrate into the default template; `pp_settings_v2` is not overwritten.
- Existing `pp_students_v1` records load and keep their fields.
- New records save all fields, survive reload, and can be selected/edited with immediate auto-save.
- An unsaved form draft survives reload.
- Deleting one record removes exactly one stored record; deletion persists across reload.
- All six presets preview correctly; the active template survives reload.
- Template export/import round-trips and keeps the imported name.
- Uploaded background image renders, saves, and survives reload.
- A 3000 × 2000 background image is resized, saved, survives reload, and clears safely.
- Solid color, pattern, and no-background modes work; the outer border can be hidden.
- The pattern background uses the print-safe PNG tile.
- Custom field keys are sanitized (`my field"x` → `my_field_x`) and appear in the form and preview.
- Known tokens resolve and unknown tokens stay visible.
- Bulk paste adds records.
- Blank PDF: valid `%PDF-1.4`, one page, embedded JPEG, decoded page has text/ink pixels.
- All-records PDF: three pages and larger than the single-page file.
- Every preset exports a valid one-page PDF.
- Print button fills `#printArea`; print layout is exactly three A4 landscape pages.
- Narrow layout (420 px) uses one column, has no horizontal overflow, and keeps a usable preview.
- Default certificate text now matches the backup exactly, including Bengali nukta normalization.
- Default certificate layout matches the backup at **0.00 px** maximum delta across all major elements.
- Border styles, logo show/remove/restore, school logo, watermark, calendar, and PDF work together (16/16 smoke checks).
- Calendar can select a previous date through year input, month select, then day grid; DOB calendar also works (8/8 smoke checks).
- Every certificate section keeps its own text color through preview, reload, and the offline PDF canvas (30/30 smoke checks).
- Watermark stays behind certificate text in the PDF, matching the preview stacking (7/7 smoke checks).
- Isolated Chrome printing still produces exactly three A4 landscape pages.

### Print-safe pattern note

The original two-layer repeating CSS radial gradient could make Chrome's `Page.printToPDF` hang when three full certificates with logos were printed. Replacing it with `assets/pattern-gold.png` (a 72 × 72 px, 3 mm tile) fixed printing while staying visually equivalent: against the gradient version, the mean pixel difference was 0.19/255, with only 0.15% of sampled pixels differing by more than 20/255. The offline PDF renderer now paints the same tile through `createPattern()`.

### Known limitations

- The Google Fonts `<link>` in `index.html` is optional; offline it falls back to system Bengali fonts.
- Long field values are still clipped with ellipsis in the preview but may draw past the dotted line in the PDF canvas text layer.
- The inner white panel (`.i`) is opaque by default; to let an uploaded background show fully, lower “ভেতরের অস্পষ্টতা” (inner fill opacity).
