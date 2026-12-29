# Dark mode — colour codes (no red, gradient buttons)

- **Aakhi site fully dark** — page `#0a0b0f`, cards `#131419`.
- **Red kyay nahi** — brand red `#c0392b` ane enu aakhu pink/red parivar (45 codes, 162 jagya + `var(--primary)` 294 jagya) **Violet → Blue** ma badlay chhe.
- **Buttons** — attachment jevu: dark navy bg `#000e26`, **gradient border** green → teal → blue (`#6ee7b7 → #10d07a → #02a89a → #0370c1 → #0646b5`), pill shape, white text. Section 2 juo.
- Badha text colours no contrast **4.5:1 thi upar** (WCAG AA). Gradient button par white text: 5.7 / 5.2.

---

## 1. `src/styles.css` → `:root` (sauthi pehla aa)

`var(--primary)` 294 jagya e vaparay chhe. Aa ek block badlo etle e badhu red mathi violet thai jase.

```css
:root {
  color-scheme: dark;

  /* Surfaces */
  --bg:        #0a0b0f;   /* NAVU — page background */
  --surface:   #0f1015;   /* was #f8f8f6 — soft sections */
  --card:      #131419;   /* NAVU — cards, header, menus, dropdowns */
  --surface-2: #191a20;   /* was #f2f2ef — panels, inputs */
  --card-2:    #1f2128;   /* NAVU — hover / raised */

  /* Text */
  --ink:      #f2f2f4;    /* was #191a20 — headings */
  --ink-soft: #ffffff;    /* was #151315 */
  --muted:    #a4a8b8;    /* was #6a6e83 — body */
  --subtle:   #868a9c;    /* was #8b8fa3 — meta */

  /* Lines */
  --line:        #24262d; /* was #e5e7eb */
  --line-strong: #2f3139; /* NAVU — inputs, strong dividers */

  /* Brand — RED NAHI, Violet → Blue */
  --primary:      linear-gradient(var(--btn-bg), var(--btn-bg)) padding-box, var(--btn-border) border-box /* was #c0392b — solid fallback, icons */
  --primary-dk:   #6d28d9; /* was #a93226 */
  --primary-2:    #2563eb; /* NAVU — gradient end (blue) */
  --primary-text: #a78bfa; /* NAVU — violet TEXT / links on dark (6.5:1) */
  --primary-soft: #1c1630; /* was #fbeae8 — tint bg (badges, chips) */
  --primary-soft-2:#261d42;/* NAVU — stronger tint / hover */
  --primary-ring: #4c3a8a; /* was #e8a39b — focus ring, borders */
  --primary-rgb:  124, 58, 237; /* NAVU — rgba(var(--primary-rgb), .2) mate */

  --grad:       linear-gradient(135deg, #7c3aed 0%, #2563eb 100%);
  --grad-hover: linear-gradient(135deg, #6d28d9 0%, #1d4ed8 100%);
  --grad-text:  linear-gradient(90deg, #a78bfa 0%, #60a5fa 100%); /* gradient headings */
  --grad-glow:  0 10px 30px rgba(124, 58, 237, .35);

  /* Buttons — dark navy bg + gradient border (attachment mujab) */
  --btn-bg:          #000e26;
  --btn-bg-hover:    #03183d;
  --btn-border:      linear-gradient(90deg, #6ee7b7 0%, #10d07a 22%, #02a89a 50%, #0370c1 78%, #0646b5 100%);
  --btn-border-hover:linear-gradient(90deg, #a7f3d0 0%, #34e08f 22%, #14c4b4 50%, #1d8cf0 78%, #2563eb 100%);
  --btn-glow:        0 0 0 1px rgba(16, 208, 122, .08), 0 8px 24px rgba(3, 112, 193, .25);

  --accent:   #d8ff70;    /* same (2 jagya) */
  --green:    #8fcf45;    /* was #7fb83a */
  --green-dk: #7fb83a;    /* was #6a9e2e */
}

body { background: var(--bg); color: var(--muted); }
```

---

## 2. Buttons — dark bg + gradient border (badha j buttons)

Attachment mathi colours lidha chhe: andar no bg `#000e26`, border left ma light mint `#6ee7b7` → green `#10d07a` → teal `#02a89a` → blue `#0370c1` → right ma `#0646b5`. Border 2px, puru round (pill).

Gradient **border** CSS `border-color` thi nathi thatu, etle aa trick vaparo: be background layer — upar bg colour `padding-box` ma, niche gradient `border-box` ma, ane border transparent.

### Ek j rule — badha buttons mate (`src/styles.css` line ~231 par muko)

Juna `background: var(--primary)` / `var(--ink)` / `#fff` vala button rules ma thi **background, color, border** lines kadhi nakho, ane aa ek block muko:

```css
.button-primary, .button-dark, .button-outline,
.hero-btn-primary, .hero-btn-ghost,
.afp-btn, .afp-btn-light, .afp-btn-ghost,
.bmp-btn, .bmp-btn.is-light,
.cst-btn, .cst-btn-light, .cst-btn-ghost,
.fph-btn,
.tsd-btn, .tsd-btn.is-light,
.ssw-btn,
.scs-btn, .scs-btn-light, .scs-btn-ghost,
.cpg-btn,
.tsc-btn-solid, .tsc-btn-ghost,
.ann-btn {
  color: #ffffff;
  border: 2px solid transparent;
  border-radius: 999px;
  background:
    linear-gradient(var(--btn-bg), var(--btn-bg)) padding-box,
    var(--btn-border) border-box;
  box-shadow: var(--btn-glow);
  transition: background .25s ease, box-shadow .25s ease, transform .2s ease;
}

.button-primary:hover, .button-dark:hover, .button-outline:hover,
.hero-btn-primary:hover, .hero-btn-ghost:hover,
.afp-btn:hover, .afp-btn-light:hover, .afp-btn-ghost:hover,
.bmp-btn:hover, .bmp-btn.is-light:hover,
.cst-btn:hover, .cst-btn-light:hover, .cst-btn-ghost:hover,
.fph-btn:hover,
.tsd-btn:hover, .tsd-btn.is-light:hover,
.ssw-btn:hover,
.scs-btn:hover, .scs-btn-light:hover, .scs-btn-ghost:hover,
.cpg-btn:hover,
.tsc-btn-solid:hover, .tsc-btn-ghost:hover,
.ann-btn:hover {
  color: #ffffff;
  background:
    linear-gradient(var(--btn-bg-hover), var(--btn-bg-hover)) padding-box,
    var(--btn-border-hover) border-box;
  box-shadow: 0 0 0 1px rgba(52, 224, 143, .15), 0 10px 30px rgba(29, 140, 240, .35);
  transform: translateY(-1px);
}

/* Button ni andar na icons (⊕ ane >) white */
.button svg, [class*="-btn"] svg { color: #ffffff; stroke: currentColor; }
```

### Dhyan rakho

- Juna rule ma `border: 1.5px solid ...` hoy to e **kadhi nakho** — nahi to gradient border dekhashe nahi.
- Juna rule ma `background: ...` niche aave (pachhi lakhyu hoy) to e aa rule ne override kari dese. Aa block ne **file na chhele** muko athva juna `background` lines kadhi nakho.
- Jo koi button ma `border-radius: 8px` jevu joitu hoy (pill nahi), to fakt e button mate `border-radius` alag rakho — gradient border chalshe.
- `.ann-btn` (announcement bar) nanu chhe — padding nanu rakhvu hoy to aa list mathi kadhi shako.
- White text `#fff` on `#000e26` contrast: **19:1**.

### Ochhu glow joitu hoy to

`--btn-glow: none;` — fakt border ane bg rehse, attachment jevu flat.

---

## 3. Red / pink codes → navo code (find → replace)

### A. Solid red (button bg, badges, strong accents)

| Red code | Background tarike | Text / icon tarike |
|---|---|---|
| `#c0392b`, `#a93226`, `#cd4638`, `#e74c3c`, `#e31b23` | `var(--grad)` (button) / `#7c3aed` (dot, bar) | `#a78bfa` |
| `#e8664f`, `#ff6b57`, `#ff8a73`, `#ff9d8a`, `#f0857a`, `#f0a090` (light red/coral) | `#8b5cf6` | `#c4b5fd` |

### B. Dark red banners / sections

| Red code | Dark code |
|---|---|
| `#7f1d14`, `#8e2219`, `#9b2a1f` | `#131419` + `border: 1px solid #2f3139` (athva `var(--grad)` jo banner highlight karvu hoy) |
| `rgba(60, 8, 4, …)` | `rgba(0, 0, 0, …)` |

### C. Pink tint backgrounds

| Red code | Dark code | Notes |
|---|---|---|
| `#fbf5f3`, `#fbf3f2`, `#fdf3f1`, `#fdf1ee`, `#fdf1ef`, `#fff3f1` | `#131419` | lagbhag white hata — neutral card |
| `#fbeae8`, `#fdecea`, `#ffe1dc`, `#ffd2cb`, `#ffd9d3`, `#f9d3cd`, `#fcd9d3`, `#f6e4e1` | `#1c1630` (`var(--primary-soft)`) | pink chip / badge bg |

### D. Pinkish borders

| Red code | Dark code |
|---|---|
| `#f0e2df`, `#efe6e4`, `#f0d6d1`, `#f0dfdb`, `#efe3e0`, `#f1e3e0`, `#f0e3e1`, `#f0e6e4`, `#ecd2cd`, `#f2d3cf`, `#ecdcd8` | `#24262d` |
| `#e8a39b` | `#4c3a8a` |

### E. Red transparent (rgba) — **59 + 2 jagya**

| Red code | Dark code |
|---|---|
| `rgba(192, 57, 43, X)` | `rgba(124, 58, 237, X)` — same alpha (`.07–.14` tint mate `+.06` umero) |
| `rgba(231, 76, 60, X)` | `rgba(124, 58, 237, X)` |
| `rgba(255, 107, 87, X)` | `rgba(139, 92, 246, X)` |
| `rgba(60, 20, 14, X)` (warm shadow, 11 jagya) | `rgba(0, 0, 0, X×4)` (max `.55`) |

### F. Mac window dots

| Code | Dark code |
|---|---|
| `#ff5f57` (red dot) | `#4a4c55` |
| `#febc2e`, `#28c840` | `#3a3c44`, `#2f3139` — (red nai etle traney grey; yellow/green rakhva hoy to same) |

---

## 4. Baaki na (red nathi) colours

### Backgrounds

| Hal no code | Dark code |
|---|---|
| `#fff` / `#ffffff` **background** (115 jagya) | `#131419` card / `#0a0b0f` full section |
| `#f8f8f6` | `#0f1015` |
| `#f1f2f5`, `#f6f6f9`, `#f2f3f6`, `#f1f1f4`, `#eef0f3`, `#f8f6f4` | `#191a20` |
| `#ececf1` (bg) | `#1f2128` |
| `#d6d6de` (bg) | `#2a2c33` |
| `#e7f7ee`, `#e5f6ec`, `#e7f6ed` (green tint) | `#12261a` |
| `#121217` | `#07080b` |

### Text

| Hal no code | Dark code |
|---|---|
| `#191a20` | `#f2f2f4` |
| `#6a6e83` | `#a4a8b8` |
| `#8a8e9c`, `#9a9eab` | `#8c90a1` |
| `#6d6d6d` | `#9a9a9a` |
| `#fff` **color** (105 jagya) | **same** — gradient buttons / images par |
| `#15803d` (money green) | `#4ade80` |

### Borders

| Hal no code | Dark code |
|---|---|
| `#e5e7eb`, `#ececf1`, `#e6e8ee`, `#e6e6ec`, `#eceef3`, `#e7e7ec` | `#24262d` |
| `#d6d6de` (border) | `#2f3139` |

### Transparent

| Hal no code | Dark code |
|---|---|
| `rgba(20,20,30,.03–.08)` lines | `rgba(255,255,255,.05–.09)` |
| `rgba(20,20,30,.10–.14)` shadows | `rgba(0,0,0,.45–.6)` |
| `rgba(28,31,45,.1)`, `rgba(0,0,0,.08)` shadow | `rgba(0,0,0,.5)` |
| `rgba(255,255,255,.80–.92)` glass header | `rgba(19,20,25,.85–.92)` |

---

## 5. Section variables

### `src/sections/SalesFeatures.css`

```css
  --sf-bg:    #0a0b0f;
  --sf-card:  #131419;
  --sf-panel: #191a20;
  --sf-line:  rgba(255,255,255,.07);

/* blush ane peach red/orange hata — red nai etle violet ane teal */
.tone-blush    { --tone: #1c1630; --tone-2: #261d42; --tone-ink: #c4b5fd; }
.tone-sky      { --tone: #121b2e; --tone-2: #1a2640; --tone-ink: #93b4f5; }
.tone-mint     { --tone: #11231a; --tone-2: #183223; --tone-ink: #5fd39a; }
.tone-lavender { --tone: #1a1530; --tone-2: #251d44; --tone-ink: #b39af0; }
.tone-butter   { --tone: #232011; --tone-2: #353017; --tone-ink: #e6c35a; }
.tone-peach    { --tone: #0f2229; --tone-2: #15303a; --tone-ink: #67e8f9; }
```

### `src/sections/SalesFeatures.jsx` (inline styles — line 48, 73)

| Hal | Dark |
|---|---|
| `'#f5b8a8'` (salmon) | `'#261d42'` |
| `'#9fb9d9'` | `'#1a2640'` |
| `'#2b2b2b'`, `'#222'` | same |

### `src/sections/ContactBanner.css`

```css
.ccb-whatsapp { --c: #34c172; --c-soft: #11261a; }
.ccb-email    { --c: var(--primary-text); --c-soft: var(--primary-soft); }
.ccb-phone    { --c: #60a5fa; --c-soft: #121b2e; }
.ccb-ticket   { --c: #e0a84a; --c-soft: #232011; }
```

### `src/sections/ThemeCollection.css`

```css
  --tsc-border: #24262d;   /* was #e7e7ec */
```

### `src/pages/BuyMorePayLess.css`

```css
.bmp { --money: #4ade80; --money-soft: #12261a; }
```

### `index.html`

```html
<meta name="theme-color" content="#0a0b0f" />   <!-- was #ffffff -->
```

---

## 6. Dhyan rakhva jevu

- **Logo** — `public/brand/pixel-template-logo.svg` ma banne `fill="#111"` → `fill="#f2f2f4"`. Header ane Footer banne aa file vapre chhe.
- **`.button-dark`** — upar section 2 ma fix chhe. Nahi badlo to light button par white text thai jase.
- **Gradient headings** (optional) — red highlight wala `<span>` (jem "built with our themes"):
  ```css
  background: var(--grad-text); -webkit-background-clip: text; background-clip: text; color: transparent;
  ```
- **Inputs** — bg `#191a20`, border `#2f3139`, text `#f2f2f4`, placeholder `#7d8192`, focus `border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,.25)`.
- **Badlvana nathi** — WhatsApp green `#1a9e52`, theme screenshots, store images.

---

## Bija gradient options (jo violet na game)

Fakt `:root` ni aa 9 lines badlo, baaki badhu same:

| | Violet → Blue (upar) | Cyan → Blue | Lime → Green |
|---|---|---|---|
| `--primary` | `#7c3aed` | `#0891b2` | `#84cc16` |
| `--primary-dk` | `#6d28d9` | `#0e7490` | `#65a30d` |
| `--primary-2` | `#2563eb` | `#3b82f6` | `#16a34a` |
| `--grad` | `#7c3aed → #2563eb` | `#22d3ee → #3b82f6` | `#d8ff70 → #7fb83a` |
| button text | `#fff` | `#0a0b0f` | `#0a0b0f` |
| `--primary-text` | `#a78bfa` | `#67e8f9` | `#c5f25a` |
| `--primary-soft` | `#1c1630` | `#0f2229` | `#1a2410` |
| `--primary-ring` | `#4c3a8a` | `#155e75` | `#4d6b1f` |
| `--primary-rgb` | `124, 58, 237` | `34, 211, 238` | `163, 230, 53` |
