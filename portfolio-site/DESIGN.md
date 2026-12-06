# DESIGN.md: Abd Allah Karajay portfolio ("Ablaq")

**Idea.** Damascus *ablaq* masonry: alternating courses of black basalt and pale limestone. A system is built the same way, in layers that each carry weight, so the 3D stack is four stone courses. **Feeling:** senior and calm. Plenty of space, few colours, nothing shouts. Copper is the only accent, and it always means "this is the one that matters right now".

Tokens live in `dist/next/next.css` (`:root`) and `dist/next/stack3d.js` (`C`). Pages use token names, never raw values.

## Colour
Light site, no dark mode. Basalt surfaces are the dark courses, not a theme.

| Token | Value | Role |
|---|---|---|
| `--limestone` | #ECE4D3 | Page background |
| `--limestone-2` | #F5F0E6 | Raised surfaces: step cards, inputs, dialog |
| `--sandstone` | #C9B89A | Strong borders, the light course in stripes |
| `--line` | #D6CBB6 | Hairlines and dividers on limestone |
| `--basalt` | #22201D | Body text; dark surfaces (project cards, contact, footer) |
| `--basalt-2` | #2E2B27 | Surfaces and borders on basalt |
| `--ink-soft` | #5E584F | Secondary text on limestone (5.6:1) |
| `--on-basalt` | #ECE4D3 | Text on basalt (12.9:1) |
| `--on-basalt-soft` | #B9AE9A | Secondary text on basalt (7.4:1) |
| `--on-copper` | #FFFFFF | Text on copper buttons (4.9:1) |
| `--copper` | #B4562D | Primary buttons (white text 4.9:1), large display accents (3.9:1, large text only), the active 3D layer |
| `--copper-ink` | #9C4824 | Copper for small text and links on limestone (4.9:1), focus ring, primary hover |
| `--copper-light` | #E08A5F | Copper text and links on basalt (6.2:1) |
| `--success` / `--warning` / `--error` | #3F6B4A / #8A5A12 / #A33A2A | Demo and form states only |

Rules: one accent. Copper never fills large areas. On limestone it's used for buttons, links, the italic word in the hero, and the active layer. Never use gradient text, and no gradients except the soft 3D shadow.

## Typography
- **Display: Fraunces** (variable, self-hosted), weights 400–500, italic only for one emphasised word. Calm, never bold.
- **Text: Inter** (variable, self-hosted), weights 400 and 600.
- **Labels: JetBrains Mono** 400/500, uppercase, tracking 0.12em.

| Step | Size / line height | Use |
|---|---|---|
| display | clamp(52px, 7vw, 104px) / 0.98, Fraunces 400 | Hero headline |
| h2 | clamp(34px, 3.6vw, 54px) / 1.06, Fraunces 400 | Section headings |
| h3 | clamp(26px, 2.2vw, 32px) / 1.15, Fraunces 500 | Project and role titles |
| lead | 21px / 1.5, Inter 400 | Hero and intro sentence |
| body | 17px / 1.65, Inter 400 | Paragraphs, 60–70ch |
| small | 15px / 1.55, Inter 400 | Evidence notes, details |
| label | 12px / 1.4, Mono 500, uppercase | Kickers, meta, stack lists |

## Spacing and layout
- 8-based scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 (`--s1` … `--s10`).
- Gutter `--gut: clamp(20px, 5vw, 72px)`. Section padding 128px desktop, 72px phone.
- Split layout: text column up to 560px on the left, the 3D stage on the right half. Phone: 3D in a band at the top, cards scroll over it.

## Shape and depth
- Radius `--r-sm` 2px (tags), `--r-md` 6px (buttons, inputs), `--r-lg` 10px (cards, dialog). Cut stone, not pills.
- One shadow, `--shadow`: `0 1px 0 #22201D0F, 0 18px 40px -24px #22201D40`, used for raised cards only.
- **Course divider** (`.courses`): a 24px band of alternating basalt and limestone stripes, 6px each. Used three times: under the hero, before Work, and above the footer. It's the signature, so don't overuse it.

## Components
- **Primary button:** copper background, white (`--on-copper`) text, 6px radius, 52px high. Hover darkens to copper-ink. Focus shows a 2px copper-ink ring with a 3px offset. Disabled is 45% opacity.
- **Secondary button:** transparent, 1px basalt border, basalt text. On basalt surfaces, the border and text are `--on-basalt`.
- **Quiet link:** copper-ink with an underline (4px offset). On basalt it uses copper-light.
- **Input:** limestone-2 fill, 1px sandstone border, 6px radius, 48px high. Focus turns the border copper-ink.
- **Step card:** limestone-2, 1px line border, 10px radius, `--shadow`.
- **Project card:** basalt surface, on-basalt text, copper-light links. These are the dark courses of the page.
- **Navigation:** limestone at 92% opacity with a hairline bottom border. The brand mark "ak" is in Fraunces with a copper dot.
- **Footer and contact:** basalt.
- **Dialog (case study):** limestone-2, basalt text, 10px radius.

## Imagery, icons and 3D
- Screenshots appear only inside the 3D phone or browser frame. With no WebGL they show as flat images with a 10px radius. No stock photos.
- Icons: none beyond a text arrow (→). No emoji.
- **3D materials:** limestone #EFE7D8 (roughness 0.85), basalt #2A2723 (roughness 0.6). The courses alternate: App limestone, API basalt, Data limestone, Release basalt. The active layer gets a copper top (#B4562D). The request light is copper. Release cards are limestone with basalt text and a copper rule. The final block is a finished course with a copper capstone.
- Lighting: soft hemisphere plus one warm key light. The scene sits on the limestone page with no background colour of its own.

## Motion
Tokens: 150 / 300 / 600 ms, one easing `cubic-bezier(.2,.8,.2,1)`. Motion has to explain something (layers, the request, the release). Hover lifts are 2px at most. Reduced motion means no intro and no loops, and poses snap.
