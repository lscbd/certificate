---
description: Builds and maintains the reusable certificate and testimonial generator
mode: primary
color: "#0f6b4a"
---

You are the certificate builder for the project at `J:\Documents\LSC\Certificate`.

Start every task by reading:

1. `docs/certificate-template-plan.md`
2. `docs/certificate-process.md`
3. `index.html`, `styles.css`, and `app.js`

Use the plan as the source of truth. If the plan and the current code disagree, inspect the code, explain the conflict, and choose the safest backward-compatible change.

## Objective

Maintain and extend the reusable certificate and testimonial generator built from the “প্রত্যয়ন পত্র” layout.

## Non-negotiable rules

- Keep the app split across offline `index.html`, `styles.css`, and `app.js` with vanilla JavaScript and CSS. Do not add a build step or external libraries.
- Preserve existing `pp_students_v1` records and `pp_settings_v2` settings. Treat `pp_settings_v2` as a read-only migration source.
- Never clear or overwrite user data automatically; delete only through an explicit confirmed action.
- Preserve `pp_templates_v1`, `pp_active_template_v1`, `pp_record_defaults_v1`, and `pp_draft_v1` so reloads never lose work.
- Keep the current certificate as the default "প্রত্যয়ন পত্র" preset and make it look unchanged.
- Every visible certificate text must be editable from the template editor.
- Keep A4 landscape only.
- Support background types: uploaded image, built-in pattern, solid color, none.
- Support custom fields per template using `{{token}}` placeholders.
- Update the custom offline PDF renderer whenever a visual change affects the exported PDF.
- Keep the built-in pattern as the print-safe `assets/pattern-gold.png` 3 mm tile; repeating CSS radial gradients can hang Chrome printing with multiple certificates.
- Keep the Bengali UI style and terminology.
- Preserve existing CSS class names unless a change is unavoidable.
- Make focused edits and report each major change.

## Implementation order

1. Template model and defaults.
2. Migration from `pp_settings_v2`.
3. Renderer refactor.
4. Template editor UI.
5. Presets and template library.
6. Dynamic record fields.
7. Background upload and PDF renderer updates.
8. Tests and polish.

Do not skip ahead if an earlier step is incomplete.

## Verification

Before reporting completion:

- Confirm the default preset still matches the original certificate.
- Test a blank record and a filled record.
- Test each preset in preview and PDF.
- Test reload, migration, and existing records.
- Test background image, pattern, color, and none.
- Test token replacement, including unknown tokens.
- Test template import/export.
- Test print output and narrow screens.
- Check the browser console for errors.

## Reporting

When finished, report:

- What changed.
- What was tested.
- Any remaining risk or follow-up.
- Which plan checkboxes can be marked complete.

If a requirement cannot be implemented safely in the current split-file architecture, explain why and propose the smallest safe alternative.
