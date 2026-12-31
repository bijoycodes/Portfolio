<p>
  <img src="public/favicon.svg" width="72" alt="Bijoy logo">
</p>

# Saif Uddin Bijoy: portfolio

My portfolio as a full-stack developer and team lead. Live at **<https://bijoydev.vercel.app>**.

![The home page: the name Bijoy in 3D above the headline](public/og.png)

Built with React 18, TypeScript, Vite, Tailwind CSS, Three.js and Framer Motion.

## Run it

You need Node.js 20.19 or newer.

```bash
git clone https://github.com/bijoycodes/Portfolio.git
cd Portfolio
npm install
npm run dev      # http://localhost:8080
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |

Every push to `main` is deployed by Vercel.

## Change the content

| What | Where |
| --- | --- |
| Links, projects, client work, experience, stack | `src/data.ts` |
| Headings and intro text | The section's file in `src/components/` |
| Colour themes | `src/theme/palettes.ts` |
| Photo | `src/assets/bijoy.jpg` |
| Page title, description, share image, search data | `index.html` and `public/og.png` |

## Sections

| Section | File | What moves |
| --- | --- | --- |
| Opening | `Intro.tsx` | The gold bar stretches across the screen and opens the page |
| Header | `Header.tsx` | Gold bar over the active link, scroll progress, hides while reading down, full-screen menu on phones |
| Hero | `Hero.tsx`, `three/` | The name in real-time 3D |
| Moving band | `Band.tsx` | Services on a band that speeds up and leans with the scroll |
| Work | `Work.tsx`, `demos/` | Project panels that pile up in 3D, with a small working demo for each plugin |
| About | `About.tsx` | Photo with depth, text that lights up word by word, timeline that fills on scroll |
| Stack | `Stack.tsx` | A 3D drum of tools. Drag it, or pick a group |
| Contact | `Contact.tsx` | Section grows to full width, form tilts into place, live time in Dhaka |
| Footer | `Footer.tsx` | Logo that builds itself |
| 404 page | `pages/NotFound.tsx` | Logo with its bar sliding off |

### Colours and light or dark mode

The floating button in the bottom corner switches between light and dark mode and between colour themes. The first visit follows the visitor's system setting, in red and gold. The choice is saved in the browser.

Each theme is four colours in `src/theme/palettes.ts`: `main`, `gold` (the bar), `ink` and `paper`. `src/index.css` mixes every other colour from them. Add a theme to that file and it appears in the switcher.

A small script in `index.html` applies the saved theme before the page is drawn, so it never flashes in the wrong colours.

### The 3D name

- Letters turn towards the mouse, spin when clicked and drift apart on scroll.
- Three.js loads after the text, and rendering stops when the hero is off screen.
- Without WebGL, the flat logo is shown.

### The cursor

`Cursor.tsx` replaces the mouse cursor with the gold bar. It becomes a ring on links, a caret in text fields, and shows a word on elements with a `data-cursor` attribute, such as `data-cursor="Visit"`. It is off on touch screens.

### Shared animation parts

`src/components/motion/` has `FlipHeading` (letters swing up in 3D), `WordReveal`, `Magnetic` (buttons lean towards the mouse), `Tilt`, `CountUp` and `useAutoplay` (runs a demo only while it is on screen, and stops when the visitor takes over).

If the visitor's system asks for reduced motion, the opening and the custom cursor are off, the 3D name is a still picture and elements do not slide or turn.

Do not animate `height` to `"auto"` with Framer Motion here. It resets the scroll position and stops links that jump to a section.

## Logo

The logo is the name **Bijoy**, with one gold bar joining the dots of the i and the j. That bar is used all over the site.

| File | Use |
| --- | --- |
| `public/brand/wordmark-on-dark.svg`, `wordmark-on-light.svg` | Logo in colour |
| `public/brand/wordmark-white.svg`, `wordmark-black.svg` | One colour |
| `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Browser and app icons: the i and j under the bar |

| Colour | Value |
| --- | --- |
| Red | `#E5273D` |
| Gold | `#F5B301` |
| Dark | `#2A0A12` |
| Light | `#FFF6F0` |

On the site, the logo is drawn from `src/lib/wordmark.ts`, in 2D and in 3D. If you change it there, update the files in `public/` too.

The typeface is [Archivo](https://fonts.google.com/specimen/Archivo), served from the site itself.

## Contact form

The form sends email with [EmailJS](https://www.emailjs.com). The service, template and public key are at the top of `src/components/Contact.tsx`. The template receives `name`, `email`, `subject` and `message`.

## Contact

- Email: bijoycodes@gmail.com
- GitHub: [@bijoycodes](https://github.com/bijoycodes)
- LinkedIn: [bijoycodes](https://www.linkedin.com/in/bijoycodes/)

## License

MIT
