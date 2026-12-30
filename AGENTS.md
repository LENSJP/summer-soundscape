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

Use pnpm.

- `pnpm dev`: dev server on port 3000
- `pnpm typecheck && pnpm build`: run both before calling a change done; CI runs the same two

There are no automated tests. Check UI changes in a browser. If you could not listen to the audio, say so
instead of reporting that it works.

## Audio

- Browsers block audio until a user gesture. Load Tone.js with `await import('tone')` inside a click
  handler's call chain; at the top of a file, only `import type` from `tone` is allowed.
- Sound files load on first play, not on page load. They total about 17 MB, so do not preload them all.
- To add or remove a sound, edit `src/config/sounds.ts` and `public/sounds/` (MP3, 128 kbps). The count is
  also written by hand in the 使い方 modal in `src/App.tsx`.

## Asset paths

The site is served from `/summer-soundscape/`, so a runtime path starting with `/` returns 404 in
production. Use `./sounds/...` and `./logo.svg`. The `SoundPath` type says `/sounds/...`, but
`createSoundPath` returns the relative form on purpose.

## Version control

- Use jj, not git, for anything that writes. Commit directly onto `main`, without working branches.
- Commit and push only when asked. Pushing `main` deploys the public site.
- Conventional Commits in English, without emoji. Older commits contain emoji; do not copy that style.

## Known issues

Delete each entry in the change that fixes it.

- `pnpm lint` fails (ESLint 9 has no flat config) and `pnpm format:check` fails (Biome has no `--check`
  flag). `pnpm format` also rewrites unrelated files, so do not mix it into another change.
- `pnpm install` can exit with `ERR_PNPM_IGNORED_BUILDS` on newer pnpm. Type check and build still work.
- Tailwind is v4, but `src/index.css` uses v3 `@tailwind` directives. Classes that need theme values
  (`p-4`, `text-sm`, `text-gray-800`) generate no CSS, so layout relies on custom CSS and inline styles.
  Fixing this changes how the page looks; ask first.
- `README.md` describes ten sounds and a `components/` directory that do not exist. Trust `src/`.
