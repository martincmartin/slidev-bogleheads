# Plan: a shared theme for the Bogleheads talks

Status: fonts chosen (Source Serif 4 + Inter). Scheme chosen (2026-11-20),
to check at the venue: Paper `#faf7f0`, ink `#161616`, accent text amber
`#bd7300`, and the blue ramp with a pale blue first for ordered charts. The
Navy scheme, the saffron ramp and the photo scheme are dropped. The
comparison deck shows the chosen scheme on four samples. The colour roles
and their names are in `../../docs/theme.md`. Next: check it at the venue.

## Requirements (from the user, 2026-11-18)

- Audience: Millennial and Gen Z members. Modern, and not standard corporate
  PowerPoint, which has negative connotations. Communicates authority,
  competence and wisdom.
- Style: less is more, smart brevity. Not as minimal as Lessig, but more
  minimal than the 2026 survey slides.
- The font and the brevity carry most of "not corporate"; the colours need
  not.
- Shared by all Bogleheads talks.
- The user likes the yellow of Satoshi Kambayashi's illustrations, about
  RGB 245, 190, 65 (`#f5be41`), and prefers less saturated colours.
- The user has used a dusk photograph (dark blue sky and water, a pale
  horizon band) as a background, with all text in black cards at 60–70 %
  opacity.

## The venue

The Bogleheads venue (survey deck, `docs/venue.md` and its task
`tasks/2026-11-17-venue/`): room light $F \approx 0.3$ of the projector's
white. The ceiling is then 3.9:1 for any design. The dots calibration: two
colours of 12 px dots separate at a glance at CIE76 30 in lightness and 45
in hue, which gives the separation
$\sqrt{(\Delta L^*/30)^2 + (\Delta_{ab}/45)^2} \ge 1$ in the room.

What follows from the venue, for any theme:

- An ordered ramp of one hue cannot keep four levels apart on small marks
  at $F = 0.3$. The best four-step ramp, with no step lighter than the
  light blue that the user saw clearly as a dot (`#86b6ef`, 1.69:1 in the
  room; a data point, so this limit is cautious), reaches 0.47 to 0.69 of
  the threshold; three steps reach 0.59 to
  0.85. Four steps pass at $F \le 0.1$ (green) or $F \le 0.05$ (yellow,
  blue): a third to a sixth of the measured room light.
- So small marks get colour by message: one featured group in the accent,
  everything else in one neutral. An ordered ramp is for large touching
  areas (a pie), with direct labels: in the room its steps are 16 to 24,
  and a step of 16 separated on the survey pie.
- On a dark background, text must be near white: cream `#f6f1e6` on navy is
  3.40:1, under the text floor of 3.47:1. The yellow `#f5be41` on navy is
  2.53:1, under even the large-text floor (3:1); a pale yellow `#ffe08a`
  passes as large text (3.07:1).
- On a light background, text must be near black: `#363636` on paper is
  3.31:1 and fails. The yellow is 1.40:1 on paper: a fill (a marker band, a
  large area), not text and not a small mark unless it has an ink ring.
- The observed dot (`#86b6ef`, 1.69:1, clearly visible) shows that the mark
  floor of the survey deck's rules (75 % of the ceiling, 2.89:1) is stricter
  than a dot needs. 1.69:1 is a data point, not a threshold: the lowest
  contrast at which a dot is visible is not known. Not changed yet; to
  decide with the theme.

## Visual style (common to every option)

- The headline is the takeaway: a sentence, about eight words or fewer.
- One idea per slide: one chart, one number, or at most three short lines.
  No bullets by default.
- One accent, for the point only. Everything else is ink and neutrals.
  Direct labels, not legend boxes.
- No logos, footers or slide numbers. Left-aligned, with wide margins.
- Illustrations: flat, two colours (ink and the accent). No stock photos or
  clip art.
- Two type families: a serif for headlines and numbers (authority), a sans
  for labels and the rare line of text (modern).

## Colour schemes

1. **Paper & Saffron** (light): paper `#faf7f0`, ink `#161616`, accent text
   in amber `#bd7300`; the charts' ramp is a cool grey, then saffron to brown
   (the dated entries below).
   **Paper & Blue** (trial): the same paper and ink, blue accent text
   `#0964d2`; the charts' ramp is the same cool grey, then light to dark blue.
2. **Navy & Saffron** (dark; was "Dusk, CSS gradient"): solid navy
   `#14244a`, white text, pale yellow `#ffe08a` as accent text (large text
   only); the charts' ramp is a dark grey, then amber to pale saffron.
3. **Dusk, photo with cards** (dark): the user's photograph, text in black
   cards at about 65 % opacity. Dropped by the user, 2026-11-18.

The room numbers of 1 and 2 are from `deck/scripts/colours.ts`. In the room,
a dark background turns mid grey-blue: navy goes to L\* 56, the lightness that
black text has on the paper scheme. So the two schemes have the same
contrast, but the dark scheme's largest area is the part that changes most.
Most pasted content (screenshots of tools and tables) is light, so it seams
against a dark scheme (the STEM talks' theme task, insight 7).

Text in cards (scheme 3), from the user's practice:

- For: the same high text contrast wherever the text is on the photo; white
  on the card over the horizon band is about 3.6:1 in the room, against
  2.3:1 with no card. The background is free to be any photo.
- Against: a box on every slide, the most PowerPoint-like element; it takes
  space and invites more text. The card's colour depends on the photo under
  it, so a chart on it has no one surface to check against. In the room the
  card (about L\* 56) nearly matches the dark parts of the photo (about
  L\* 57), so its edge is lost. A darker photo, or a dark gradient only where
  the text is, gives the contrast with no box.

## Font pairings

All from Fontsource, so the deck works offline.

1. Instrument Serif + Inter: modern editorial. Instrument Serif has one
   weight (400, and italic), enough for headlines.
2. Source Serif 4 + Inter: the most authoritative, the least on-trend.
3. Fraunces + Space Grotesk: the most playful; some risk of "startup".

## Evidence

2026-11-18: `deck/scripts/shots.ts` loaded all 25 slides in Chromium, Firefox
and WebKit with outside requests blocked: no outside requests, no page errors
other than the denied wake lock. The screenshots show each font loaded.

## Open decisions

- The scheme and the font pairing, after the user sees the deck at the venue.
- What the mark floor is for a dot: lower than 2.89:1, by an amount that a
  test at the venue can show.
- Where the theme package goes in this repository (`themes/<name>/`, as the
  STEM talks have), and when `survey2026` moves in.

2026-11-18: at the user's request, the dot-plot sample shows the survey's
real means (`deck/comparison.ts`, `TALKS`) in the pie's four colours, with a
thin ring on each dot (ink on Paper, a light grey on Dusk) so that the ramp's
end nearest the background stays visible. In the room (`deck/scripts/colours.ts`),
neighbouring levels separate at 0.44 to 0.60 on Paper and 0.43 to 0.68 on
Dusk (1 = at a glance); only pairs two or three levels apart reach 1. The
venue projection will show whether the ordered look is worth that.

2026-11-18: no rings on the dots, at the user's request: the light blue at
1.69:1 is a data point, not a threshold, so the dots below it (the ramp's end
nearest the background) are not known to be invisible. The venue
projection shows whether they are.

2026-11-18: the user eliminated font pairing 3, Fraunces + Space Grotesk. The
deck now shows pairings 1 and 2.

2026-11-18: with no rings, the user found the ramp's faint end too faint on
both schemes (`#f6dfa6` on paper, 1.16:1 in the room; `#5a4410` on navy,
1.12:1). Each ramp is now the old one's path in LCh, with the faint end
trimmed to 1.3:1 and the four steps spaced evenly in lightness: Paper
`#f5cb68`, `#cb9622`, `#956908`, `#5e4004`; Dusk `#816013`, `#b6871f`,
`#e9b33a`, `#ffe8b0`. The cost, in the room: pie steps 12.0 to 15.4 on Paper
and 13.7 to 18.9 on Dusk (were 18.5 to 21.4 and 16.3 to 24.5); neighbouring
dots separate at 0.31 to 0.42 and 0.36 to 0.51 (were 0.44 to 0.60 and 0.43 to
0.68). Moving only the faint end was worse: it puts the first two levels
6 to 10 apart.

2026-11-18: on Dusk the user found the two middle colours too close
(`#b6871f`, `#e9b33a`: 0.43 in the room). With the ends kept, a search over
the two middle colours, with lightness rising, saturation rising to the third
step, and hue from 60 to 90 degrees, gave:

- Saturation (CIE chroma) up to 70 (applied): `#816013`, `#d97f3a`, `#d6b22b`,
  `#ffe8b0`. Neighbours 0.51 to 0.53 in the room (0.80 to 0.97 on a laptop);
  pie steps 18.7 to 22.3.
- No cap: `#e37308`, `#ffd304` in the middle. Neighbours 0.62 to 0.90 in the
  room (1.01 to 1.26 on a laptop), but two strongly saturated colours, and the
  user prefers less saturated ones.
- No rule on saturation: an orange then a grey-taupe, which separates best
  (0.71 to 0.74) but no longer reads as ordered.

Both chosen middles lean in hue (the second towards orange, the third towards
yellow): that small hue step is what separates them.

2026-11-18: the same search for Paper (ends kept, lightness falling,
saturation peaking at the second step, hue 55 to 90 degrees, chroma up to 70):
`#f5cb68`, `#fa8740`, `#b09346`, `#5e4004`. Neighbours 0.57 to 0.62 in the
room (0.86 to 1.05 on a laptop), against 0.31 to 0.42 before; pie steps 20.2
to 25.5. With no cap on chroma: 0.62 to 0.69. The Dusk colours as they are
would put the cream level at 1.09:1 on paper, fainter than the 1.16:1 that
the user found too light.

2026-11-18: the user found that the orange in that Paper ramp broke the
order. Its hue went yellow, orange, back to yellow, and its saturation
spiked at the orange. New search for Paper, with the light end kept: hue
moves one way only (towards red as the colour darkens), saturation changes by
at most 15 between neighbours, lightness falls in even steps (each step 0.75
to 1.25 of the mean), the dark end at 3:1 or more in the room, and the score
is the smallest separation of any two levels, since a dot plot puts any two
side by side.

- Ending in brown (hue 50 degrees or more; applied): `#f5cb68`, `#c09447`,
  `#bc5220`, `#692200`. Any two levels 0.46 or more in the room (0.67 on a
  laptop); pie steps 17.0 to 18.8.
- Ending in red: `#f5cb68`, `#d08d47`, `#ca4236`, `#731110`. 0.50 in the room
  (0.73 on a laptop), but red can read as "bad".
- For comparison: the orange ramp 0.54 (not ordered); the trimmed one-hue
  ramp 0.31; ColorBrewer YlOrBr 0.43.

2026-11-18: the user found the rust (`#bc5220`) a different colour from the
tan before it: a hue step of 30 degrees. The same search with a cap on the
hue step between neighbours (saturation step at most 12), smallest
separation of any two levels:

- Hue step 4 or less: `#cba65b`, `#9c762f`, `#5b4213` after `#f5cb68`. 0.37
  in the room, 0.50 on a laptop.
- 8 or less (applied): `#f5cb68`, `#cf9721`, `#a46b1a`, `#603a00`. 0.38 in
  the room, 0.60 on a laptop; pie steps 13.0 to 14.9.
- 12 or less: 0.40 in the room, 0.55 on a laptop.
- 16 or less: 0.42 in the room, 0.59 on a laptop.

So for four levels that look like one colour family, about 0.38 is the
limit in this room, the same as one hue. The larger values above came from
hue changes that the eye reads as different colours.

2026-11-18: the user still found the two middle colours too close, and the
dark brown read as black on the dots. At the user's suggestion, the lightest
level is now a neutral grey: it differs from the yellow by saturation, so the
three coloured levels share the lightness range. Rules: every colour 1.3:1 or
more against the paper in the room, lightness falling at each step (the grey
lightest), hue step 8 degrees or less and saturation step 12 or less among
the coloured levels, the dark end at L\* 34 or more and chroma 40 or more.
Applied: `#cccccc`, `#ffba41`, `#c88127`, `#774300`. Any two levels 0.53 or
more in the room (0.72 on a laptop), against 0.38; pie steps 19.2 to 39.1.
With the dark end at L\* 38 or more: 0.50. If the grey may be darker than
the yellow: 0.55, but the yellow then sits at 1.34:1 and the lightness order
breaks.

2026-11-18: the user chose font pairing 2, Source Serif 4 (semibold
headlines) + Inter. The deck now shows only it. The comparison given to the
user: Instrument Serif reads current and editorial, but is on-trend now and
may date, and its thin strokes are the most at risk in a bright room; Source
Serif 4 reads established and scholarly, with weight and calm, and the risk
that next to Inter it looks like documentation. The brief writing style
carries "not corporate".

2026-11-18 (trial): the grey tinted towards the paper's complement (CIELAB
hue 273, chroma 6, same L\*): `#c7ccd7`. Against the paper it gains little
(0.41 against 0.38 in the room); 3 L\* darker with no tint gains more (0.44).
The user is trying it for its look.

2026-11-18: kept. The user likes the tint on a laptop. Not darkened: 3 L\*
darker puts the grey at about the saffron's lightness (L\* 79 against 80),
so lightness no longer falls at each step. If the grey dots look faint at
the venue, darken the tinted grey by 2 to 3 L\* then.

2026-11-18: Dusk gets the Paper method, mirrored. Its old middle went
yellow, orange, back to yellow, as the Paper one had. The faintest level is
a dark grey; the colours lighten from amber to a pale saffron. Rules: every
colour 1.3:1 or more against `#14244a` (the lighter part of the gradient) in
the room, lightness rising at each step (the grey darkest), hue step 8
degrees or less and saturation step 12 or less among the colours, chroma 30
to 54. Applied: `#666666`, `#a6721a`, `#d6aa4b`, `#fee17f`. Any two levels
0.45 or more in the room (0.61 on a laptop); pie steps 14.7 to 20.1. Chroma
up to 60: also 0.45. Up to 72: 0.48, but the light end turns a strong lemon
(`#fce350`). The old ramp scored 0.51 (0.80 on a laptop), from its hue
reversal. Dusk scores lower than Paper (0.53): its grey must be dark enough
to show on navy, so it takes the bottom of the lightness range, and the
three colours share only L\* 52 to 90.

2026-11-18: the Dusk gradient is now solid navy `#14244a`, and the scheme is
renamed "Navy & Saffron" (CSS class `scheme-navy`). The user found the
gradient's horizon band, a step in colour at 58 to 62 % of the height,
subtle enough to look like a fault of the screen or projector (burn-in). All
the room numbers were already computed against `#14244a`, so none change.
Entries above that say "Dusk" mean this scheme.

2026-11-18: compared with an Economist line chart that the user sent (four
ordered series on white: `#979584`, `#bebcab`, `#fba493`, `#e3120b`, two
greys for context and two reds for focus). In the same model its weakest
pair (the two greys) is 0.30 in the room and 0.47 on a laptop, against 0.53
and 0.72 for Paper. It works in print because its marks are thick, long
lines with labels at their ends, so position carries identity after one
look; small separate dots need colour at every dot.

2026-11-18: the user finds the marker band too artsy. In this room, accent
text in a colour cannot both pass the large-text floor and look distinct
from the ink. The colour that falls short of both by the same share
(contrast as a share of 3.0, separation from ink as a share of 1): red
`#d20401` 88 %, burnt orange `#cd4800` 81 %, deep amber `#c76304` 76 %,
amber at chroma 60 or less `#c36e23` 74 %. The criteria are uncertain: F
from the venue pairs runs 0.24 to 0.34, which moves the deep amber from
2.20 to 2.44:1, and at 0.34 even the ink is 3.32:1. Trial: deep amber and
burnt orange as accent text on Paper (schemes `paper-amber`,
`paper-orange`), on a headline word, a large number, and a word in a 28 px
line ("intermediate").

2026-11-18: the user dropped the burnt orange, and found the deep amber
`#c76304` orange-brown, not amber. Moving the balance point towards the
Kambayashi hue costs little: 75 % at hue 62, 74 % at 70, 72 % at 78 and at
83, where it turns olive (`#ac8103`). Trials now: amber `#bd7300` (hue 70)
and gold `#b37c00` (hue 78), on the title, the number and the pie, where
"intermediate" in the top level's 22 px label is the small-text test.

2026-11-18: the user prefers the amber to the gold; the gold trial is
dropped. Blue accent text, towards the paper's complement (CIELAB hue 273)
and the navy's hue (287), balances better, since blue stays saturated when
dark: `#037dd1` (273) 79 %, `#0964d2` (287) 87 %; a muted periwinkle
`#667ecb` (287, chroma 45 or less) 75 %. Against blue: it reads as a link, it
is the corporate colour, and on Paper it makes a second accent next to the
saffron of the charts. Trials: `#0964d2` and `#667ecb`, next to the amber.

2026-11-18: the user rejected the periwinkle; that trial is dropped. The
user will show the deck to friends, with the amber and blue accent-text
trials.

2026-11-18: the user dropped the marker band. Paper's accent is now amber
text `#bd7300` (to the user it reads as orange), on all four samples; the
blue text trial stays, on three.

2026-11-19: at the user's request, the blue trial gets the grey-first method
of the amber ramp, so that its charts are blue too: the same grey `#c7ccd7`,
then three blues, with the same rules (the entry "the lightest level is now a
neutral grey"), and hue limited to 250 to 290 degrees. The search,
`search/blue-ramp.ts`, branches and bounds on the weakest pair.

- Applied: `#c7ccd7`, `#8dc6ff`, `#448fdc`, `#175092` (hue 264 to 280). Any
  two levels 0.43 or more in the room (0.64 on a laptop), against 0.53 for
  amber and 0.45 for Navy; pie steps 13.8 to 20.5.
- With a neutral grey `#cccccc`: 0.44 (0.67 on a laptop). Too small a gain
  to give the two Paper schemes different greys.
- With hue up to 310: 0.47, but the colours turn lavender (`#d6b2fd`,
  `#8b78d6`, `#434a8d`).

Blue scores lower than amber because a blue is darker than a yellow at the
same chroma: the lightest blue sits at L\* 78, against 80 for the saffron
next to a grey at 82, so the three blues share a smaller lightness range.
The trial, renamed "Paper & Blue", now shows all four samples.

2026-11-19: the user does not want lavender or purple, and asked if a
different paper helps the blue ramp instead. It does not. `search/blue-ramp.ts`
now takes the paper, and picks the grey's lightness for it (the lightest that
is 1.3:1 against the paper, down 8 L\*). Against `#faf7f0`, white `#ffffff`, a
lighter cream `#fdfbf6` and a cool white `#f8f9fb`, the three blues are the
same and the weakest pair is 0.43 in the room for each (0.64 to 0.68 on a
laptop). The paper only sets the 1.3:1 limit, and that limit does not bind:
the lightest blue is at 1.45:1 or more. With each rule relaxed in turn
(current paper, hue 250 to 290):

- Saturation step 20, not 12: 0.50, but the lightest blue turns periwinkle
  (`#a8b8ff`, hue 286). With hue 280 or less: 0.47, `#95befa`, `#4586e3`,
  `#175092`; the middle blue is the most saturated (34, 54, 42).
- Dark end L\* 28, not 34: 0.45, hue to 290.
- No saturation floor at the dark end: 0.46, a greyer navy `#3e4d83`.
- Hue step 12, not 8: 0.44.

2026-11-19: the user chose to try the first of these. Applied to Paper &
Blue: `#c7ccd7`, `#95befa`, `#4586e3`, `#175092`. With the shared grey
`#c7ccd7` (not the search's `#cacfda`) it also scores 0.47 in the room: grey
and light blue 0.47, light and middle blue 0.47, middle and dark blue 0.48;
pie steps 16.2 to 20.4.


2026-11-19: kept. The user finds that the saturation peak at the middle blue
does not break the visual sweep.

2026-11-19: the user asked if Navy should try blues, the mirror of the blue
ramp on Paper. `search/blue-ramp.ts navy` mirrors it with the Navy rules
(neutral grey darkest, blues lightening, chroma 30 to 54, hue 250 to 290):

- Saturation step 12 (the Navy saffron rule): `#666666`, `#51669f`,
  `#5e91e1`, `#a4c1ff`. 0.39 in the room (0.60 on a laptop).
- Saturation step 20 (the Paper & Blue rule): `#666666`, `#0a6da7`,
  `#0d96f0`, `#a4c1ff`. 0.44 (0.65).
- Chroma up to 80: the same as step 12.

Against 0.45 for the saffron ramp on Navy, so blue gains nothing. Not
applied.

Correction, same day: the hue of the navy is not the reason. In the room the
navy washes out to L\* 57, chroma 5, about as neutral as the paper (chroma 3);
"blue on blue" holds on a laptop only (chroma 27). The reason is that yellow
keeps its chroma when light and blue when dark. Each level's separation from
its own background in the room (`search/background-separation.ts`), faintest
to strongest colour: saffron on paper 0.91, 1.00, 1.25; blue on paper 0.79,
1.23, 1.32; saffron on navy 0.67, 1.08, 1.48; blue on navy 0.43, 0.86, 1.01. A
dark background needs light dots, and a light blue is darker and less
saturated than a light yellow, so it sits nearer the navy.

2026-11-20: feedback from a viewer: the saffron ramp on Paper (yellow to
brown) does not read as shades of one colour, as on a heatmap. The same
viewer saw the blue ramp as a heatmap (not sure about its grey). The saffron
ramp fails in three ways: the grey and the saffron have almost the same
lightness (L\* 82 and 80), so the first step is a change of colour; chroma
is highest at the second level (6, 69, 60, 47), not at the last; and a dark
yellow has a different colour name (brown). In a quick grid search (not
kept), warm ramps with heatmap rules (lightness falls in even steps over all
four levels, chroma never falls, hue moves one way) reach only 0.30 to 0.39
in the room.

Is blue the best hue on Paper? `search/hue-sweep.ts --sweep` applies the
Paper & Blue rules in each 30-degree hue window. It gives 0.47 for hue 250
to 280, the applied blue. Weakest pair in the room (on a laptop):

- Green, hue 105 to 165: 0.61 to 0.62 (0.79 to 0.80), with a neon light end
  (`#2ce97f`, chroma 78).
- Yellow to olive, 60 to 105: 0.58 (0.77 to 0.79); the dark end is olive
  (`#604e01`), the yellow-to-brown problem again.
- Purple to magenta, 300 to 345: 0.57 to 0.58 (0.86 to 0.88); the user does
  not want purple.
- Red to coral, 0 to 60: 0.48 to 0.50.
- Blue, 240 to 300: 0.44 to 0.51; to 285 it is 0.49, with a periwinkle light
  end (`#a6b9ff`).
- Cyan to teal, 165 to 255: 0.32 to 0.41.

The weakest pair is the grey and the lightest colour. A hue that can be both
light and strongly saturated (green, yellow, magenta: chroma 78 at L\* 82)
separates it from the grey by colour; the lightest blue is chroma 34 at
L\* 76. Green's gain goes with a chroma limit: 0.53 at 60 or less, 0.51 at 50
or less (blue stays at 0.49 to 60). For colour-blind viewers
(`search/colour-blind.ts`, deuteranopia and protanopia simulated) green is
worse than blue: 0.43 for deuteranopia at chroma 80 or 60, against 0.47 for
the applied blue. Four greys to black (`#d1d1d1`, `#a4a4a4`, `#707070`,
`#000000`) give 0.36: lightness is their only difference. A pale blue in
place of the grey costs separation: 0.46 at chroma 12, 0.43 at 18, 0.40 at
24 (`--first-chroma`, hue 270). The user keeps the applied blue ramp for
ordered charts.

2026-11-20: accent text on Paper, next to the blue ramp. `search/accent-sweep.ts`
finds, for each hue, the colour with the best balance (the measure of the
2026-11-18 entry), and scores how far it is from the nearest ramp level (can
it mark one item on a blue chart?) and, for simulated deuteranopia, from the
ink. Balance, from the ramp, from the ink with deuteranopia:

- Violet `#5303c7` 104 %, 0.57, 0.89; ultramarine `#0339d1` 100 %, 0.46,
  0.96: the only colours that pass both the floor and the separation.
- Plum `#ac02a5` 92 %; red `#d20401` 88 %, 1.03, 0.55; crimson `#d20443`
  87 %, deuteranopia 0.48; cerise `#c8007f` 87 %, deuteranopia 0.37.
- Blue `#0964d2` 87 %, 0.21 from the ramp: it cannot mark an item on a blue
  chart.
- Burnt orange `#ce4a02` 81 %, 0.99, 0.65; deep orange `#c76300` 76 %, 0.91,
  0.71; amber `#bd7300` 74 %, 0.85, 0.74; gold `#b17e01` 72 %.
- Green `#029024` 77 %, 0.94, 0.52; teal `#0b9c7c` 70 %, 0.72, 0.48.

With chroma 60 or less, each loses 5 to 10 points. The Kambayashi yellow
darkened at its own hue (83 degrees, `--darken`) peaks at 68 % (L\* 55 to
60, `#b88903`, `#a87d01`); darker, it turns olive-brown and nears the ink.
The amber is the best dark member of that family because its hue moves 13
degrees towards orange.

The user rejected violet, ultramarine and plum (look), red, crimson and
cerise (they read as loss or warning), and gold (cheesy in a finance talk).
The deck now shows only Paper with the blue ramp, and the six accents left:
blue, amber, deep orange, burnt orange, green and teal (`deck/comparison.ts`,
`ACCENTS`). The slides of one kind come together; the dot plot has no
accent text, so it comes once.

2026-11-20: two muted colours from the user, scored with
`search/accent-sweep.ts --colour`: ochre `#9c5d0b` 51 % and a muted burnt
orange `#aa4c26` 55 % (separation from the ink 0.51 and 0.55: in the room
they read as near-black text). The best balance at the same hue and chroma
55 (`--chroma-max 55 --hue 68 --hue 48`) is lighter: light ochre `#bd782b`
72 % (from the ramp 0.80, from the ink with deuteranopia 0.73) and
terracotta `#ca663d` 74 % (0.86, 0.67). The user dropped the two dark ones;
the deck adds light ochre and terracotta, eight accents in all.

2026-11-20: the user chose amber `#bd7300` as the accent: balance 74 %, 0.85
from the nearest ramp blue (it can mark one item on a blue chart), 0.74 from
the ink with deuteranopia (the best of the trials). To the user it reads as
orange, not as the "caution" of a traffic light. Asked to rank the trials
for authority and competence alone, the assistant gave blue, light ochre,
teal and terracotta, with low confidence: the research on colour meaning is
thin. The deck now shows only amber.

2026-11-20: a trial ramp for the venue, at the user's request: a pale blue
first (chroma 12) instead of the blue-grey, from `search/hue-sweep.ts
--first-chroma 12 --first-hue 270`: `#c3d0e5`, `#93b6fb`, `#067ddf`,
`#085192`. Weakest pair 0.46 in the room (0.67 on a laptop), against 0.47
(0.66) for the applied ramp; pie steps 15.6 to 19.8. The viewer who saw the
blue ramp as a heatmap was not sure about the grey. The ramps are now data
(`deck/comparison.ts`, `RAMPS`); the dot plot and the pie show each.

2026-11-20: the user chose the pale-blue-first ramp (`#c3d0e5`, `#93b6fb`,
`#067ddf`, `#085192`), to check at the venue. The deck now shows only it.

The same day: a rule for all talks, at the user's request: a talk names a
colour only by its role (`../../docs/theme.md`). The roles take the names of
the STEM talks' house theme (`--palette-background`, `--palette-ink`,
`--palette-muted`, `--palette-accent`), so that one name has one job in all
the talks. The ordered ramp is `--palette-sequential-1` to `-4`:
"sequential" is the data-visualisation name for an ordered scale (ColorBrewer
has sequential, diverging and qualitative). The deck uses these names.

2026-11-20: the colours moved to `../../theme/palette.css`, the one place for
the talks; this task's deck keeps its own copy as the record. The survey deck
now uses the theme (`../../survey2026/tasks/2026-11-20-theme/`). In that
deck the room added three roles: muted text must hold the text floor
(`#222222`), chart lines get their own role, neutral (`#555555`, at the mark
floor), and fills get panel (`#ece8df`). This deck's `#6b6b6b` for lines and
the tag is under the mark floor.

2026-11-20: the visual style is now in `../../docs/theme.md`, "Visual style".
Sentence case comes from this deck's samples; their full stop does not: the
user wants no full stop on a slide's title. The survey deck follows it:
sentence-case headlines with no full stop, and the cover left-aligned with a
kicker.

2026-11-20: where the visual style came from. An agent proposed its bullets
on 2026-11-18, for the user's request for a "less is more / smart brevity"
style; the user approved the comparison deck, not each bullet. The user has
since confirmed "direct labels, not legend boxes" and "no bullets by
default", and the linked accents in headlines; and rejected the samples'
full stop.

2026-11-20: navy ink, on trial. The user asked for a dark navy text colour,
to be more engaging than black on cream; it may look black in the lit
room. `search/navy-ink.ts` (output in `navy-ink.out.txt`): the navy with
the most chroma at the text floor, for each hue. Chosen: `#122040` (hue
286, L\* 13): 3.51:1 at F 0.3 (black #161616: 3.58), and from the old ink
ΔE 24 on a laptop, 6 at F 0.15, 4 at F 0.3. Rejected: a brighter navy for
headlines only (at the large-text floor it is L\* 30, the twin of the
darkest data blue `#085192`); bluer hues (300: royal blue, link-like, near
the data blues). Muted text is now the ink itself. To check at the venue:
the projector's weak blue made pure blue look purple.

2026-11-20: the user likes the navy ink `#122040`, and keeps it subtle. The
reason given above for rejecting a brighter headline navy was wrong: "blue
is for data" holds for graphics (lines, dots, bars, illustrations), not for
text. The user still prefers the subtle navy.

2026-11-20: the user rejects green for a second reason: it looks odd in a
talk about finance. The criteria of the colour choices, each with its kind
and source, are now in `../../docs/theme.md`, "How the colours are chosen".

2026-11-20: why a ramp in each of ten hues was rejected, at the user's
request: the hues of the Google Slides palette, with crimson.
`search/ten-hues.ts` (output in `ten-hues.out.txt`) finds the best ramp in a
30-degree window centred on each colour's CIELAB hue, with the rules in use
and a pale first level (chroma 12) of that hue. Scores: the weakest pair in
the room, and in the room for simulated deuteranopia and protanopia. At
chroma 60 or less (the user prefers less saturated colours); at 80 each
gains 0.01 to 0.08. The ramp in use scores 0.46.

- Red berry (`#980000`) and red (`#ff0000`): the same CIELAB hue, 40
  degrees (red berry is a dark red), so the same ramp: pale pink, salmon,
  vermilion, brick. 0.45; deuteranopia 0.35, protanopia 0.26 to 0.27. Red
  reads as loss in a finance talk, and it is 30 degrees from the amber
  accent. The Economist uses red well, as its one focus colour beside
  greys, on thick labelled lines; there red is a brand, not gains and
  losses.
- Crimson (hue 25): pink to dark red. 0.45; deuteranopia 0.18, protanopia
  0.19, the worst of the ten. Loss or warning, as red.
- Orange (hue 69): gold to brown. 0.53; deuteranopia 0.53, protanopia 0.46,
  the best of the ten for colour-blind viewers. But its light level turns
  gold and its dark level brown: it does not read as one colour (the saffron
  ramp failed this way). And the accent is amber: on an orange chart it
  cannot mark one item.
- Yellow (hue 103): yellow-green to olive. 0.53. Dark yellow is olive, a new
  colour name.
- Green (hue 136): 0.54, the best for normal vision. Deuteranopia 0.27.
  Neon at chroma 80, and odd in a finance talk.
- Cyan (hue 196): no ramp scores over 0.3. A cyan cannot be both dark and
  saturated within the window, so its dark levels turn grey or teal.
- Cornflower blue (`#4a86e8`, hue 282): 0.46; deuteranopia 0.45, protanopia
  0.42. This is the ramp in use: its blues are at hue 278. At chroma 80 it
  turns periwinkle and indigo (0.49).
- Blue (`#0000ff`): CIELAB hue 306, so its light and middle levels are
  lavender and orchid. 0.51; deuteranopia 0.29. It is purple.
- Purple (hue 314) and magenta (hue 328): lavender to plum. 0.52; deuteranopia
  0.26 to 0.30. The user does not want purple.

Ranking, on all the criteria (`../../docs/theme.md`, "How the colours are
chosen"):

1. Cornflower blue, the ramp in use: one colour from light to dark, among
   the best for colour-blind viewers, the complement of the amber accent,
   and no meaning of loss.
2. Red: as good as blue in the room, and one colour if its light end is kept
   pink, not salmon (the Economist's way). Against: loss in a finance talk,
   weak for protanopia, and near the accent; it would need a blue accent.
3. Orange, with a blue accent: the best for colour-blind viewers and better
   than blue in the room. Against: gold to brown, the fault of the saffron
   ramp.

Green, yellow, purple and magenta separate better in the room, but each
fails a preference or the one-colour rule; crimson and cyan are worse.

The Navy scheme was dropped (2026-11-20) because it had no good ramp, the
user says: its saffron ramp's faint end was brown, which did not look like
a shade of the same colour. Only saffron and blue had been tried on it.
`search/ten-hues-navy.ts` (output in `ten-hues-navy.out.txt`) now searches
the ten hues on navy, with the rules mirrored: lightness rises from a dark
tint of the hue to the lightest colour, chroma 30 to 60. Weakest pair in the
room (deuteranopia, protanopia):

- Yellow 0.50 (0.41, 0.46), olive to pale lime; green 0.50 (0.27, 0.37).
- Purple 0.45, blue (`#0000ff`, lavender) 0.44, magenta 0.44: deuteranopia
  0.27 to 0.36.
- Cyan 0.42 (0.22, 0.28).
- Orange 0.41 (0.38, 0.28): brown to gold, the fault of the saffron ramp.
- Cornflower blue 0.39 (0.37, 0.35).
- Red and red berry 0.38 (0.22, 0.12), brick to peach; crimson 0.36 (0.12,
  0.04), the worst for colour-blind viewers.

So every hue separates worse on navy than on paper, red and orange too: the
faintest level must be 1.3:1 against the navy, which puts it at L\* 43, and
the room light compresses the dark colours, where a dark scheme's faint
levels are. None does better than the cornflower blue on paper (0.46) except
yellow and green, which fail on look.