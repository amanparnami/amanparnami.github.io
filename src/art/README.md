# Pixel art

Each `.txt` file here is one drawing. Every character is one pixel.

| Character | Colour                                   |
|-----------|------------------------------------------|
| `.`       | Empty (see-through)                      |
| `#`       | Ink: outlines and anything that must read |
| `+`       | Mid tone: shading                        |
| `o`       | Paper: fills and highlights              |
| `*`       | Glint: decoration only                   |
| `~`       | Soft glint: decoration only              |

Colours come from the current theme, so one drawing works in Dawn, Noon and
Night.

- Page icons are 16 lines of 16 characters.
- `marble-hero.txt` is 32 by 32 and holds several frames separated by one
  blank line. The page plays them in order for the slow swirl. Add or remove
  frames freely; the animation adapts.
- Keep the shape in ink (`#`). Glint is too faint to be the only outline.

A wrong line length or an unknown character stops the build and names the
file, line and column, so mistakes cannot reach the live site.

To use a new icon in a page: `<PixelIcon name="file-name-without-txt" />`.

## Scenes

The animated scenes at the top of About, Work, Research and Blog live in
`scenes/<page>/`:
one text grid per sprite (same legend as above, any width and height) plus a
`scene.ts` timeline that says, in seconds and pixels, where each sprite is and
when it shows. Frames in one file are separated by a blank line.

`font-3x5.txt` is the small alphabet for words inside scenes, such as the
research venues on the makerspace wall. `marble.txt` holds the marble from the
front and from behind; the Play page turns its eyes as it rolls.

The About scene zooms into the marble with `src/lib/scene-zoom.ts`: the
picture is redrawn larger step by step, and the marble is redrawn sharp at
each size with `marbleAtSize` from `src/lib/marble-roll.ts`.
