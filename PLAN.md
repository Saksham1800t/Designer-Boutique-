# Designer Boutique — Website + Admin Plan

> One repo, zero installs. Everything lives in GitHub: the code, the photos,
> the products, the build and the hosting.

## 1. What we are making

| Part | Who uses it | What it is |
|---|---|---|
| **Storefront** | Customers (mostly on phones) | A catalogue / lookbook of the boutique's pieces. Customers browse, tap a piece, and enquire on WhatsApp. No cart, no checkout. |
| **Admin** (`/#/admin`) | Mom | A phone-first screen to change photos, add or hide products, and edit contact details. Nothing technical. |

## 2. "No installs" — how it works with only GitHub

You (and Mom) never install Node, Git, or anything else.

```
Mom's phone ──(Admin)──► GitHub repo ──(GitHub Actions builds)──► GitHub Pages ──► customers
   photo + details        data/site.json                          live website
                          public/uploads/*.webp
```

- **Code is built by GitHub Actions** (`.github/workflows/deploy.yml`). Node runs
  on GitHub's servers, not yours. Every push to `main` rebuilds and redeploys.
- **Hosting is GitHub Pages** — free, HTTPS, URL `https://saksham1800t.github.io/Designer-Boutique-/`
  (a custom domain such as `boutiquename.in` can be added later in Settings → Pages).
- **Content is just files in the repo:** `public/data/site.json` (text, products, which
  photo goes where) and `public/uploads/*.webp` (photos). The Admin edits these through
  the GitHub API.
- **Photos are shrunk on the phone** before upload (max 1400 px, WebP, ≈150 KB),
  so the repo stays small and the site stays fast.
- **Publishing = one commit.** Mom taps *Publish*; the Admin sends photos + JSON
  as a single commit; GitHub Actions redeploys in ~1 minute; the Admin shows
  "Updating… → Live ✓" by watching the workflow run.

### One-time setup (done once, by you, in the browser — ~10 minutes)
1. Code is pushed to `main` (done by Claude).
2. Repo → **Settings → Pages → Source: GitHub Actions**.
3. Create a **fine-grained token** (GitHub → Settings → Developer settings →
   Fine-grained tokens): *only this repository*, permissions **Contents: Read & write**
   and **Actions: Read**. Set expiry to the maximum (1 year) and put a reminder to renew.
4. Open `…/#/admin` on Mom's phone, paste the token once, set a 4-digit PIN.
   The phone remembers it. Add the page to her home screen (one tap) so it
   opens like an app.

> **Security note.** The token can only edit this one repo's files and nothing
> else on your GitHub account. It is stored only on Mom's phone, never in the
> repo. If the phone is lost, revoke the token in one click and make a new one.
> **Upgrade path** if you later want instant edits and proper email login: swap
> the storage adapter to Supabase (free). The Admin and site code do not change —
> only one file (`src/data/adapters/`).

## 3. Design direction — "The Atelier Ledger"

The brief: *unique, not AI-slop*. So we start from the physical boutique, not
from a template.

**Concept.** A boutique is cloth, hangers, hang-tags, tailor's chalk and
stitching. The site borrows that language:

- **Arch frames** — photos sit inside *jharokha*-style arches instead of boxes.
  This is the signature shape (hero, story, favicon, loader).
- **Hang-tag product cards** — each piece has a paper tag with a punched hole,
  a catalogue number (`No. 014`) and the price, swinging gently on hover.
- **Running-stitch dividers** — dashed, round-capped lines instead of hairline `<hr>`s.
- **Hanger rail** for "New arrivals" — a horizontal scroll rail where cards hang from a rod.
- **Rotating stamp** — circular text badge ("hand-picked · made with love ·").
- **Bilingual touches** — a line of Hindi in Devanagari next to the English headline.

**Palette** (inspired by natural Indian dyes — no purple-gradient anything):

| Token | Hex | Use |
|---|---|---|
| Ivory / paper | `#F4ECDD` / `#FBF7EE` | Backgrounds |
| Ink | `#1F1712` | Text |
| Madder red | `#8E2B26` | Primary accent, SOLD stamp |
| Turmeric | `#E4A11B` | CTAs, highlights |
| Indigo | `#222F63` | The "Story" section, contrast blocks |

**Type.** *Fraunces* (variable serif with a soft, slightly wonky character) for
headlines; *Hanken Grotesk* for body; *Tiro Devanagari Hindi* for Hindi lines.
All self-hosted via npm packages — no Google Fonts requests, fast and private.

**Anti-slop checklist** (from the `anti-slop` / `frontend-design` skill ideas, applied by hand):
- ❌ No purple/blue gradients, ❌ no glassmorphism, ❌ no "three feature cards with icons",
  ❌ no Inter/Roboto/system-ui look, ❌ no stock hero-with-centered-text, ❌ no generic emoji icons.
- ✅ Asymmetric layouts, ✅ one memorable shape (arch), ✅ real hierarchy with oversized type,
  ✅ meaningful motion only (swing, marquee, reveal), ✅ copy written for this shop, not lorem ipsum.

## 4. Storefront — sections

1. **Header** — wordmark, links (Collection · Story · Visit), WhatsApp button. Collapses to a clean menu on phones.
2. **Hero** — giant wordmark + tagline (EN + Hindi), three overlapping arch photos, rotating stamp, "Browse the collection" + "Chat on WhatsApp".
3. **Category marquee** — scrolling list of categories (Sarees · Suits · Lehengas…).
4. **New arrivals rail** — featured pieces hanging from a rod (drag/scroll).
5. **Collection** — filter chips with counts, responsive grid of hang-tag cards (2 columns on phones, up to 4 on wide screens), sold-out stamp.
6. **Piece detail** — native `<dialog>` (focus-trapped, Esc to close): large photo, price, description, *Ask on WhatsApp* (pre-filled with the piece name and number), previous / next.
7. **Story** — indigo section, arch portrait, Mom's words, pull quote.
8. **Visit** — address, hours, map link, WhatsApp, Instagram.
9. **Footer** — stitch divider, small "Owner login" link.

**Responsive strategy.** Mobile-first CSS (no framework), fluid type with
`clamp()`, container-based grids (`auto-fill, minmax`), `100svh` safe heights,
44 px minimum tap targets, safe-area insets, `prefers-reduced-motion` respected,
images with fixed aspect ratios (no layout shift), lazy loading. Tested at
360 / 390 / 768 / 1024 / 1440 px.

## 5. Admin — built for Mom

Principles: **big buttons, few words, Hindi + English toggle, can't break anything, everything undoable.**

- **Home** — greeting, one big **Publish** button (shows how many changes are waiting), and four large tiles:
  📷 *Website photos* · 👗 *My products* · ✏️ *Shop details* · 👁 *See my website*.
- **Website photos** — each slot is a card with the *current photo*, a plain-language label
  ("Main photo at the top"), and one button: **Change photo**. Opens the phone camera/gallery →
  photo is auto-sized → shown in the exact frame it will appear in → drag to choose which part
  shows → **Use this photo**.
- **My products** — photo grid. **+ Add a piece**: Photo → Name → Price (optional) →
  Category (tap a chip) → Details (optional) → toggles *Show on website* / *Sold out* / *New arrival* → **Save**.
  Long-press or ⋯ menu: Edit · Hide · Mark sold · Delete (with **Undo**, never a scary "Are you sure?").
- **Shop details** — name, tagline, story, WhatsApp number, Instagram, address, hours.
- **Safety nets** — changes are drafted on the phone first and shown instantly in a live
  preview; nothing goes public until **Publish**. *Discard changes* restores the live version.
  Works offline for drafting. Clear, kind error messages ("No internet — your changes are saved
  on this phone").
- **Access** — first-time setup by you (token, see §2), then a 4-digit PIN on Mom's phone.

## 6. Technical architecture

- **Stack:** Vite + React + TypeScript, plain hand-written CSS (design tokens as CSS variables). Hash routing (`/#/admin`) so it works on GitHub Pages with no server rules.
- **Storage adapters** (`src/data/adapters/`):
  - `github` — production. Reads `public/data/site.json` from the deployed site; writes via the Git Data API (blobs → tree → commit → ref) as one atomic commit; polls the Actions run for "Live ✓". Repo name is injected at build time from GitHub's own context, so nothing is hard-coded.
  - `local` — IndexedDB demo mode, used when previewing without a token. Lets you try the whole Admin right now.
  - *(later, optional)* `supabase`.
- **Sample content:** until real photos are uploaded, products show procedurally drawn textile swatches (bandhani dots, block-print motifs, ikat stripes) in the brand palette, so the site looks intentional from day one.
- **Performance targets:** Lighthouse ≥ 95 mobile (Performance / Accessibility / Best Practices / SEO); first photo < 100 KB; no layout shift; JS < 150 KB gz.
- **SEO & sharing:** proper `<title>`/description, Open Graph image (updates from hero photo at publish), `LocalBusiness` JSON-LD.
- **Accessibility:** semantic landmarks, WCAG AA contrast, visible focus, keyboard navigation, alt text from product names, Hindi `lang` attributes.

## 7. Skills & references used

Found in the Claude plugin directory (not installed in this session, so their principles are applied manually; you can add them to Claude Code later for further iteration):
- **`frontend-design`** (Anthropic) — bold, intentional, non-generic UI implementation.
- **VectorLab UI/UX Skills** (`anti-slop`, `typography`, `colour-palette`, `spacing`, `motion`, `reduced-motion`, `viewports`, `forms`, `empty-states`) — direct source of the anti-slop checklist and spacing/motion rules.
- **`audit-suite`** (`web-design-guidelines`, `audit-as-a11y-eng`, `audit-as-perf-eng`) — used as the final review checklist before launch.

## 8. Milestones

| # | Milestone | Status |
|---|---|---|
| 0 | Repo cloned, plan agreed | ✅ |
| 1 | Project scaffold, tokens, fonts, sample data, storage adapters | ✅ |
| 2 | Storefront (all sections, responsive, animated) | ✅ |
| 3 | Admin (photos, products, details, publish) | ✅ tested in browser, GitHub API mocked |
| 4 | GitHub Actions → Pages deploy workflow | ✅ written, first run happens after Pages is switched on |
| 5 | QA: screenshots at 5 widths, keyboard + a11y pass, Lighthouse, fix list | ⏳ partly done (390 / 1440 checked) |
| 6 | **You:** one-time setup (§2); swap in Mom's real photos & name | — |
| 7 | Optional: custom domain, Instagram feed, Hindi storefront toggle, Supabase upgrade | — |

## 9. Open questions (defaults used until answered)

1. **Boutique's real name & tagline?** → placeholder "Designer Boutique", editable in Admin.
2. **What does it sell?** (sarees, suits, lehengas, western…) → seeded with Sarees · Suits · Lehengas · Kurtis · Gowns; Mom can rename/add.
3. **WhatsApp number & Instagram handle?** → placeholders, editable in Admin.
4. **Custom domain wanted?** → starts on the free `github.io` address.
5. **Should Mom use Admin in Hindi by default?** → English default with one-tap Hindi toggle.

## Design decision (chosen by the owner)
The storefront uses the **Haveli Morning** direction: maroon, gold and marigold; a jharokha-arch hero with a 3D window that leans toward the cursor, parallax palace skyline, falling marigold petals, arch-shaped category tiles, hang-tag product cards on a brass rail, and a rotating rangoli behind the story. All photos still come from the admin (`hero1-3`, `story`, product photos). Motion lives in `src/site/motion.ts` (springs, parallax, scroll progress, tilt) and respects `prefers-reduced-motion`. Styles: `src/styles/haveli.css`.
