# Stave: learn to read music

A web app for learning to read and write music notation in short lessons, built the same way
as [learn-morse-code](https://github.com/thecodedproject/learn-morse-code): chapters of lessons,
each a dozen generated exercises that get harder as they go, then a chapter test (80% to pass).
Everything is open from the start, and progress is kept in the browser.

## Exercises

- **Read notes**: name the notes on the stave by tapping letter keys (C to B, or Do to Ti with
  solfège on in settings). The octave doesn't matter; sharps and flats do once they're taught.
- **Write notes**: put named notes on the stave. Press in a slot and drag up or down to choose
  the line or space, then nudge with ▲▼, add ♯/♭/♮, or type letters and arrows on a keyboard.
- **Intervals**: name the interval between two notes, or write the note an interval above or
  below one given: first by size (2nd, 3rd...), then by quality in the context of the key (M3,
  m3, P5, d5...).
- **Key signatures**: name the major key a key signature is for.

Ear training (hearing intervals, scales and dictation) is left to a separate app. Notes still
sound as they're named or placed, and an interval is played once it's answered.

## The course

Chapters live in `src/course/`, one file each, as data: the notes each lesson teaches (by clef,
written `"E4 G4 F#5"`), the mix of exercise kinds and how hard each is. `src/lib/lesson_gen.ts`
turns a lesson into exercises.

Key signatures come in early and keep coming back. A lesson names the keys it teaches
(`newKeys`); from then on, unless a lesson says otherwise, every exercise is written under one of
the keys met so far, with the chapter's new keys making up half (`withKeys` in
`src/course/index.ts`). So the key signature has to be read every time.

1. The treble stave
2. Beyond the stave (ledger lines, middle C)
3. Sharps, flats and naturals (and how an accidental lasts the bar)
4. Key signatures: G and F major
5. The bass clef (in every key so far)
6. More keys: D, A, B♭ and E♭ major
7. Interval sizes (counting letters, in any key)
8. Interval quality (major, minor, perfect, the tritone, and notes outside the key)

Still to come: more keys (four sharps or flats and up), minor keys, rhythm and note lengths,
triads and chord symbols.

## Music theory, the stave and sound

All come from [music-lib](https://github.com/thecodedproject/music-lib), shared with
chord_almanac, installed from a tag of its repo (`github:thecodedproject/music-lib#v0.1.1`). To work on the library alongside the app, point
`package.json` at a local checkout with `"music-lib": "link:../music-lib"` (and run `yarn build`
in the library after changing it); remember to switch back, and bump the tag, before pushing.

## Building

```
yarn install
yarn test
yarn start      # builds and serves dist/ on http://localhost:8080
```

`yarn build:prod` makes the production build, which `.github/workflows/pages.yml` deploys to
GitHub Pages on every push to `main`. `public/` (manifest, icons, offline service worker) is
copied into `dist/` as it is. The icons still need redrawing for this app (`scripts/make_icons.py`).
