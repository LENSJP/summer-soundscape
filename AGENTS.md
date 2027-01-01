# 夏の存在証明 (Summer Existence Proof)

An interactive web artwork: visitors mix summer sounds to reconstruct their own memory of summer.
It is also a prototype for later HCI research. One person uses it alone, for a few minutes.

## Priorities

- The visitor's experience comes before technical experiments. Keep the feature set small, and propose
  new features instead of adding them.
- Keep the visuals quiet: no audio-reactive effects or visualizers.
- It must work on desktop, tablet and phone.
- UI text is Japanese.

## Commands

Use pnpm. The toolchain is Vite+ (`vp`), configured in `vite.config.ts`; call it through the scripts.

- `pnpm dev`: dev server on port 3000
- `pnpm check && pnpm test && pnpm test:e2e`: run all three before calling a change done; CI runs the same.
  `check` covers formatting (Oxfmt), lint (Oxlint) and types (tsrs). `test:e2e` builds, then runs Playwright in
  Chromium and WebKit; the first time, run `pnpm exec playwright install --only-shell chromium webkit`
- `pnpm format`: format everything

The tests measure the audio signal, not how it sounds, and WebKit is not iPhone Safari. Check UI changes in a
browser. If you could not listen to the audio, say so instead of reporting that it works.

## Audio

- `src/audio.ts` plays decoded buffers with the Web Audio API. Do not switch to `<audio loop>`: Safari drops
  out for up to 0.6 s at each loop.
- Browsers block audio until a user gesture, so nothing may create the `AudioContext` before a click.
- Sound files load on first play, not on page load. Decoded audio takes about 0.4 MB per second of stereo,
  so keep each loop to 45 s or less.
- Loops must be seamless: crossfade the end of the recording into its start (2 s, equal power) when cutting it.
  The original full-length recordings are in the history, before the loops were added.
- To add or remove a sound, edit `src/sounds.ts` and `src/sounds/` (MP3, 128 kbps). The count is also written
  by hand in the 使い方 modal in `src/App.tsx`.

## Asset paths

The site is served from `/summer-soundscape/`, so a runtime path starting with `/` returns 404 in
production. Import files from `src/` so that Vite resolves the path; for `public/`, use `./logo.svg`.

## Version control

- Use jj, not git, for anything that writes. Commit directly onto `main`, without working branches.
- Commit and push only when asked. Pushing `main` deploys the public site.
- Conventional Commits in English, without emoji. Older commits contain emoji; do not copy that style.

## Known issues

Delete each entry in the change that fixes it.

- Tailwind is v4, but `src/index.css` uses v3 `@tailwind` directives. Classes that need theme values
  (`p-4`, `text-sm`, `text-gray-800`) generate no CSS, so layout relies on custom CSS and inline styles.
  Fixing this changes how the page looks; ask first.
- `README.md` describes ten sounds and a `components/` directory that do not exist. Trust `src/`.
