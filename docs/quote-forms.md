# Vendor Quote Forms

Custom "Request a Quote" forms for each manufacturer on the Line Card, with emails routed to the office and the customer's regional sales rep. Built from the client's Round 2 scope (forms for H-P, Sepro, Shibaura, Advantage, Xaloy) and the requirements decided with the client.

## What the customer sees

| Vendor page | Request a Quote opens… | Required fields |
| --- | --- | --- |
| H-P Products | Vacuum conveying tubing order builder | Contact, tubing size + material |
| Sepro Group | Robot sizing form (+ 3 file uploads) | Contact + machine make/model and tonnage |
| Shibaura Machine | Machine sizing form | Contact only |
| Advantage Engineering | Product chooser → TCU sizing form, or default form for chillers / cooling towers / central chilling | Contact only |
| Xaloy | Fillable Injection / Extrusion Design Data Sheet PDFs + default form (attach the completed sheet) | Contact only |
| Novatec | Default quote / site visit form | Contact only |

Graham, DynaCon, Rapid, Bay Plastics and Nordson are unchanged (they still link to `/request-quote`). The homepage "Request a Quote" still goes to the generic `/request-quote` page.

- **Modal, not a page.** Each vendor page's "Request a Quote" opens the form in a dialog. Loading a vendor page with `#quote` (for example `/line-card/novatec#quote`) opens it automatically.
- **Guidelines pages** each have a Request a Quote bar linking to the related vendor's form: Drying & Conveying → Novatec, Screw & Barrel → Xaloy, Water Sizing → Advantage.
- **Xaloy DDS PDFs** are also listed on the Xaloy page itself so a rep can pull them up in front of a customer.

## Requirements decided with the client

These are the requirements that aren't obvious from the code alone:

- **Required fields are deliberately minimal.** Customers abandon forms with many required fields, and a one-line request ("quote a 500-ton machine") is enough to start a conversation. Contact info is always required (company, first & last name, email, phone, state). Sepro also requires machine make/model and tonnage, since the rep can look up machine drawings from those; the rest of the IMM data block is optional. Everything else is optional.
- **Contact info goes first** on every form, for consistency. `definitions.ts` throws at load time if a form's first section isn't `contactSection`.
- **TCU sizing uses °F**, and the temperature dropdown implies water vs. oil, so there's no separate type field: 250°F (water), 300°F (water), 500°F (oil). Pump options include 7.5 HP.
- **Advantage only has a sizing form for TCUs.** They're the high-volume product. Chillers, towers and central systems need an engineering conversation, so they get the default form with the product preselected.
- **Xaloy DDS sheets stay PDFs, not web forms.** They're too detailed for customers to fill in on screen; they print them and gather the data.
- **H-P is the priority form.** The office should receive part numbers and quantities so they can generate the quote directly. Customers only ever see descriptions.
  - Tubing is ordered as a total length, sold in 20 ft lengths. Input rounds up (150 → 160 ft = 8 lengths) so nobody is surprised.
  - "Add Additional Size or Material" adds another empty block below. There's one submit button for the whole order, so the customer reviews everything before sending.
  - Fittings are not filtered by tubing material: aluminum material lines commonly use stainless elbows.
  - Step 3 accepts up to 3 hand sketches / layout photos or PDFs (field `sketch`), attached to the office email. Photos are resized in the browser (`components/quote-forms/compress-image.ts`, max 2000 px JPEG) so phone pictures fit the 4 MB limit.
- **Routing:** every submission goes to the office inbox plus all reps covering the customer's state (Georgia → three reps, North Carolina → two). States with no rep go to the office only. The general `/request-quote` page and the Contact page form also ask for State and route the same way, through `/api/send-email`: quotes go to the office inbox, and contact messages go to `CONTACT_EMAIL` (default `info@pm-llc.net`), plus reps in both cases. Shared helper: `recipientsForState()` in `lib/sales-reps.ts`.
- **Novatec** has no sizing form: the product line is too broad for one form to be useful.
- "Downstream extrusion products" was removed from the Novatec page; Novatec no longer sells them.

## Code map

```
lib/
  sales-reps.ts              Rep list by state + getRepsForState(). Also used by the Contact page.
  us-states.ts               State dropdown options
  quote-forms/
    types.ts                 Field/section/form types, shared contactSection, MAX_UPLOAD_BYTES
    definitions.ts           Schema definitions: Sepro, Shibaura, Advantage TCU, default forms
    hp-parts.ts              H-P catalog (sizes 2.0/2.5/3.0/4.0), categories, helpers
    email.ts                 HTML email rendering (escaped), H-P part resolution
components/quote-forms/
  quote-modal.tsx            Dialog + #quote auto-open
  schema-form.tsx            Renders any QuoteFormDefinition, posts to /api/quote-form
  hp-tubing-form.tsx         Custom H-P order builder
  advantage-quote.tsx        Product chooser → TCU or default form
  xaloy-quote.tsx            DDS download links + default form
  guideline-quote-cta.tsx    Request a Quote bar for Guidelines pages
  form-controls.tsx          Shared inputs, headings, status banners
app/api/quote-form/route.ts  Validates, routes, sends via Resend
public/forms/                Xaloy fillable DDS PDFs
scripts/generate-xaloy-dds.py  Regenerates those PDFs (reportlab)
```

### Adding or changing a form

Most forms are data, not code. Edit or add a `QuoteFormDefinition` in `lib/quote-forms/definitions.ts` and register it in the `quoteForms` map at the bottom of that file. Then render it on a vendor page:

```tsx
<QuoteModal title="Robot Sizing" vendor="Sepro Group" buttonClassName="…">
  <SchemaForm definition={seproRobotSizing} />
</QuoteModal>
```

The API validates against the same definition: required fields, and that select/radio values are one of the listed options. The email renders sections in definition order and omits empty fields.

### H-P catalog

`lib/quote-forms/hp-parts.ts` was transcribed from the client's "PM-LLC HP form prototype" Google Sheet (tabs 2.0 / 2.5 / 3.0 / 4.0). Part numbers are kept exactly as given; descriptions were lightly cleaned (spelling, units). Each part has a category matching the sheet's form layout:

- **Tubing & Bends:** tubing bends & elbows (one dropdown, grouped as Material Elbows / Tubing Bends (Rabend) / Vacuum Elbows via each part's `subgroup`), laterals & tees
- **Methods of Joining:** couplings, vacuum plugs, male/female cam locks, dust caps
- **Auxiliary Pieces:** flex hose, wands, hose clamps, Unistrut clamps

The server re-resolves every part number against this catalog, so unknown parts are dropped and duplicates are summed.

## Email & environment

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Already set in Vercel (shared with the existing contact form) |
| `CONTACT_EMAIL` | Contact page inbox, defaults to `info@pm-llc.net` |
| `RESEND_FROM_EMAIL` | Sender, defaults to `noreply@pm-llc.net` |
| `QUOTE_FORM_EMAIL` | Office inbox, defaults to `office@pm-llc.net` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile keys; bot challenge is off until both are set (see Spam & bot protection) |
| `QUOTE_FORM_DRY_RUN` | `1` = log emails to the server console instead of sending. **Local only — never set in Vercel.** |

Each submission sends one notification to the office plus the matched reps (reply-to = customer) and a best-effort confirmation to the customer. File uploads, used by Sepro, Xaloy and the H-P sketch upload, are capped at 4 MB total because Vercel serverless request bodies max out around 4.5 MB.

## Spam & bot protection

Every form (vendor quote forms, the H-P form, `/request-quote`, the Contact page) goes through the same checks: `lib/bot-protection.ts` on the server and `components/bot-guard.tsx` in the browser.

1. **Honeypot.** There's a hidden `website` field people never see. If it's filled in, the request is dropped silently: the bot gets a normal "success" and no email is sent.
2. **Timing.** A submission sent less than 3 seconds after the form rendered is rejected with "please wait a moment". Requests with no timestamp at all (scripted POSTs that didn't load the form) are dropped silently.
3. **Cloudflare Turnstile.** This is a free CAPTCHA alternative, and it's off until keys are set. It runs in *interaction-only* mode, so it's invisible for most visitors and shows a "Verify you are human" checkbox only when Cloudflare is unsure. The server verifies the token before sending. If Cloudflare itself is unreachable, submissions are let through so real leads aren't lost; the honeypot and timing checks still apply.

Blocked attempts are logged as `[quote-form] blocked …` or `[send-email] blocked …` in the Vercel function logs.

**Turning on Turnstile:**
1. Cloudflare dashboard → Turnstile → Add widget. Use the production domain(s), plus `*.vercel.app` if previews should use it. Widget mode: *Managed*.
2. In Vercel → Project → Settings → Environment Variables, add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (site key) and `TURNSTILE_SECRET_KEY` (secret key), then redeploy. The site key is built into the page, so a redeploy is required.

For local testing, Cloudflare publishes test keys: site key `1x00000000000000000000AA` (always passes) or `3x00000000000000000000FF` (always shows the challenge), with secret `1x0000000000000000000000000000000AA` (always passes).

## Running locally

```bash
pnpm install
QUOTE_FORM_DRY_RUN=1 RESEND_API_KEY=re_dummy pnpm dev
```

Open any vendor page with `#quote`, submit, and the routed recipients and email HTML print in the terminal. `pnpm build` no longer needs `RESEND_API_KEY`.

To regenerate the Xaloy PDFs after editing the script:

```bash
uv run --with reportlab python scripts/generate-xaloy-dds.py public/forms
```

## Open items

- [ ] **Sepro robot sizing PDF:** the client will provide their fillable robot sizing sheet; add a download link on the Sepro page.
- [ ] **Confirm H-P part numbers with the client.** These look like typos in the source sheet:
  - `16LAT2501S` listed under 2.0" (2.5" pattern; maybe `16LAT2001S`)
  - `16-3000242-S` and `16-4000242-S` have an extra zero
  - The 2.0" flex hose (`WE200-50`) is described as 2-1/2"
  - The 4.0" tab uses the 3.0" hose clamp `WGSS300`
- [ ] **End-to-end email test on the Vercel preview** (only dry-run tested so far): submit with a Georgia address and confirm the office and all three reps receive it.
- [ ] **Guidelines content on vendor pages:** the scope doc asks to show the guideline tables underneath the related vendor pages (Novatec / Xaloy / Advantage) as well as on the Guidelines pages. Not started; extracting the tables into shared components would avoid duplication.
- [ ] **Water sizing form:** the client is holding off on this for now.
- [ ] **Possible design pass:** the client's colors (yellow/blue) must stay, but slightly darker shades are acceptable.
