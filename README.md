# Jonathan Pauluze — Portfolio

Personal developer portfolio built with Next.js 16, React 19, TypeScript and next-intl.

## Development

Requires Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open <http://localhost:3000>.

```sh
npm run lint
npm run typecheck
npm run build
npm run start
```

## Structure

- `app/[locale]/`: shared localized page and layout.
- `i18n/` and `messages/`: locale routing and translation dictionaries.
- `components/` contains the page composition (`LocalizedPage.tsx`), interactive shell (`Portfolio.tsx`) and command palette (`CommandPalette.tsx`).
  - `sections/` contains `BeyondTheCode.tsx` and `ProjectPreview.tsx`.
  - `artwork/` contains the hero canvas (`GenerativeArt.tsx`) and animated pad scenes (`PadScene.tsx`).
  - `easter-eggs/` contains the playable Otamatone and spinning cat. `SpinningCat.tsx` loads the Three.js scene in `oiiaScene.ts` on demand.
  - `ui/` contains the credits dialog, social icons and the legacy `Button/` component.
- `lib/profile.ts`: professional experience, education and external links.
- `lib/artwork.ts`: seeded Canvas artwork renderer.
- `styles/globals.css`: responsive editorial layout, light/dark theme and motion.
- `public/`: portrait, résumé, fonts, project previews, sprites, audio, 3D model and licenses.

The Otamaroll preview uses the real silent GIF recording from [its repository](https://github.com/jonathanpauluze/otamaroll) (`docs/otamaroll.gif`, commit `423d79a`), with a still frame extracted from the same recording. The recording plays only when requested and stops when it leaves the viewport. The artwork is rendered locally using Canvas; the hidden instrument synthesizes individual notes locally using Web Audio, without autoplay.

## Internationalization

Portuguese (Brazil) is served at `/`; English is served at `/en`. Both routes render the same page through next-intl. Translations live in `messages/pt-BR.json` and `messages/en.json`.

## Interaction

The portfolio respects system color and reduced-motion preferences. A manually selected theme is retained across visits. Each page load picks a different artwork pattern when session storage is available; all patterns and variations remain accessible in the command palette. Open the command palette with `Cmd+K` on macOS or `Ctrl+K` elsewhere.

## Contributions

Use English [Conventional Commits](https://www.conventionalcommits.org/), for example `feat: add a project` or `fix: improve keyboard navigation`.
