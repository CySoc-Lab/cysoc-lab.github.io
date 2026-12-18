# CySoc Lab website

Static website for **CySoc Lab** (Cybersecurity and Social Systems Lab), Deakin University GIFT City, India.

## Stack

- [Astro](https://astro.build/) (static output)
- Three.js hero lattice (single client island)
- Self-hosted type (Schibsted Grotesk + IBM Plex Mono)

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

The production site is generated into `dist/`.

## Content

Editable content lives in `src/data/site.ts`:

- `publications` / `preprints`
- `funding`
- `tools`
- `news`
- `people` (profile copy + links; photos in `public/images/people/`)

## Notes

- The old source site showed `lab.cysoc@gmail.com` as text but used a `lab.cysoc@protonmail.com` mailto link. This rebuild displays both addresses.
- The source site had a leftover `CNAME` pointing to `kordinglab.com`; it is intentionally not included.
- Two publication links in the old site need verification: "Implementation of Privacy-Preserving Identifiers..." pointed to the KBS ScienceDirect URL, and "Rethinking Targeted Data Poisoning..." had no public link.
