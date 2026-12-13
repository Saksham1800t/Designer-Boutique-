# Designer Boutique

A catalogue website for a designer boutique, plus a simple **Admin** so the owner can change
photos, products and shop details from her phone. Hosted free on **GitHub Pages**, built by
**GitHub Actions** — nothing to install on any computer.

- **Website:** `https://<your-github-name>.github.io/<repo-name>/`
- **Admin:** the same address with `#/admin` on the end (also linked as “Owner login” in the footer)

See [`PLAN.md`](PLAN.md) for the design direction, architecture and roadmap.

---

## One-time setup (≈10 minutes, all in the browser)

### 1. Turn on GitHub Pages
Repo → **Settings → Pages → Build and deployment → Source: _GitHub Actions_**.

After that, every push to `main` builds and publishes the site automatically
(Repo → **Actions** tab shows progress; first deploy takes ~1–2 minutes).

### 2. Create the Admin key (fine-grained token)
This key is what lets Mom's phone save changes to *this repository only*.

1. GitHub → profile picture → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
   (direct link: <https://github.com/settings/personal-access-tokens/new>)
2. **Token name:** `boutique-admin` · **Expiration:** the longest allowed (set a calendar reminder to renew).
3. **Repository access:** *Only select repositories* → choose this repo.
4. **Permissions → Repository permissions:**
   - **Contents:** Read and write
   - **Actions:** Read-only
   - (Metadata: Read-only is added automatically)
5. **Generate token** and copy it (starts with `github_pat_…`). You only see it once.

### 3. Connect Mom's phone
1. On her phone open `…/#/admin`.
2. Paste the key → **Check key** → choose a **4-digit PIN** (twice).
3. Browser menu → **Add to Home screen**, so it opens like an app.

From then on she only types her PIN. The key is stored on her phone **encrypted with her PIN**
and never appears in the repo.

> If the phone is lost: GitHub → Settings → Developer settings → Fine-grained tokens → **Delete** the
> token. Create a new one and repeat step 3 on the new phone.
> If the `main` branch is protected (requires pull requests), the Admin cannot publish — keep it unprotected.

---

## How Mom uses the Admin

| I want to… | Tap |
|---|---|
| Change the big photos on the website | **Photos** → *Change photo* → pick from gallery/camera → drag to position → *Use this photo* |
| Add a new dress | **Products** → *+ Add a piece* → photo, name, price, type → **Save** |
| Mark something sold / hide it / delete it | **Products** → tap the piece → switches at the bottom (delete has *Undo*) |
| Change phone number, address, timings, story | **Details** |
| Put my changes on the website | Yellow bar at the bottom → **Publish** (live in about a minute) |
| Check before publishing | Home → **Preview my changes** |

Changes are kept on the phone as a draft until she taps **Publish**, so nothing half-finished
ever goes live. **Undo all changes** returns to what is currently on the website.
Hindi / English toggle is in the Admin menu.

---

## How it works (for the curious)

```
Phone (Admin) ──one commit──► repo: public/data/site.json + public/uploads/*.webp
                                  │
                       GitHub Actions: npm ci && npm run build
                                  │
                                  ▼
                            GitHub Pages (live site)
```

- All content is in `public/data/site.json` and `public/uploads/`. You can also edit these on github.com directly.
- Photos are resized on the phone (max 1400 px, WebP) before upload. Photos no longer used are deleted in the same commit.
- Code: Vite + React + TypeScript, hand-written CSS, no UI framework.
  - `src/site/` storefront · `src/admin/` admin · `src/data/` data model, storage adapters, sample swatches
  - `src/data/adapters/github.ts` publishes via the Git Data API; `local.ts` is the demo mode used when no repo is configured.

### Optional: run on your own computer
Not required. If you ever want to: install Node 20+, then `npm install` and `npm run dev`.
In that mode the Admin runs in **demo mode** (changes stay in your browser).
