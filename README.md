<p>
  <img src="public/favicon.svg" width="72" alt="Bijoy logo">
</p>

# Saif Uddin Bijoy: portfolio

My portfolio as a full-stack developer and team lead. Live at **<https://bijoydev.vercel.app>**.

![The home page: the headline next to the name Bijoy in 3D and a globe, in space](public/og.png)

Built with React 18, TypeScript, Vite, Tailwind CSS, Three.js, Framer Motion and Lenis.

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
| `npm run cv` | Makes the PDF of the CV again. Needs Chrome, or the path of another Chromium browser in the variable `CHROME` |

Every push to `main` is deployed by Vercel.

## Change the content

| What | Where |
| --- | --- |
| Links, what the headline changes to, plugins, services, project steps, experience, education, stack | `src/data.ts` |
| CV | `cv` in `src/data.ts`, then run `npm run cv` |
| Headings and intro text | The section's file in `src/components/` |
| Colour themes | `src/theme/palettes.ts` |
| Photo | `src/assets/bijoy.jpg` |
| Page title, description, share image, search data | `index.html` and `public/og.png` |

## Sections

| Section | File | What moves |
| --- | --- | --- |
| Opening | `Intro.tsx` | The gold bar stretches across the screen and opens the page |
| Header | `Header.tsx` | Floating glass bar that always stays in place. One gold bar follows the mouse over the links and goes back to the section on screen. The menu button opens all sections, on every screen size. `inBar` in `src/data.ts` sets which links are also in the bar |
| Space | `three/SpaceCanvas.tsx`, `three/space.ts`, `three/planets.ts` | Stars, clouds and planets behind the whole page |
| Hero | `Hero.tsx`, `three/HeroCanvas.tsx`, `three/scene.ts`, `three/globe.ts` | The name in real-time 3D in front of a globe, with a ring of small bars in orbit. Lines travel over the globe from other countries to Bangladesh, where a label shows the time in Dhaka. Beside it, the headline "I build …" goes through the `offers` in `src/data.ts`. The small bars below it show the time left, and a click on one stops the change |
| Moving band | `Band.tsx` | Service names on a band that speeds up and leans with the scroll |
| Work | `Work.tsx`, `demos/` | Plugins from GitHub: seven with a working demo. Each one is a thick, solid 3D screen on glass that turns to the mouse (`Stage.tsx`) |
| Apps | `Apps.tsx` | Mobile apps with React Native: one example app on two thick 3D phones, an iPhone and an Android, at the same time. The chosen product comes out of the screen |
| Services | `Services.tsx` | What I do, and four project steps on a line that fills on scroll |
| About | `About.tsx` | Photo with depth, text that lights up word by word |
| Experience | `Experience.tsx` | Timeline with a stop for every role: date and skills on one side, the work on the other. The gold bar travels down the line on scroll. Keep the jobs the same as in the CV |
| Stack | `Stack.tsx` | A 3D drum of tools. Drag it, or pick a group |
| Education | `Education.tsx` | Glass cards that turn towards the mouse |
| Contact | `Contact.tsx` | Glass on the space background, without a solid colour. Behind it the lit edge of a planet rises on scroll and the gold bar travels over it. Form tilts into place, live time in Dhaka |
| Footer | `Footer.tsx` | One glass panel: logo that builds itself, five page links, profile icons and back to top. Kept short on purpose |
| CV page | `pages/Cv.tsx` | At `/cv`, opened with "View my CV" in the hero. A plain, professional CV on one glass panel, without images or client projects, and a button that downloads it. One column: name, job title and contacts above a line, then company, roles with dates on the right, projects, skills in two columns, education |
| 404 page | `pages/NotFound.tsx` | Logo with its bar sliding off |

### The CV and its PDF

The page `/cv` and the file `public/Saif-Uddin-Bijoy-CV.pdf` come from the same text: `cv`, `education` and `profile` in `src/data.ts`. `npm run cv` builds the site and prints the page to the PDF (`scripts/cv-pdf.mjs`). Run it after every change to that text, and check that the PDF is still one page. The print styles are at the end of `src/index.css`: dark text on white, A4, without the header, the space and the theme buttons.

`vercel.json` sends `/cv` to the app, so the address also works when it is opened directly. A new page needs a line there too.

### Colours and light or dark mode

The floating buttons in the bottom right corner switch between light and dark mode and between colour themes. On large screens they sit in the page margin. On tablets they leave while the visitor reads down. On phones they are in the header. A first visit starts in dark mode with Blue and amber, whatever the visitor's system setting is. This is `first` in `src/theme/palettes.ts`. To change it, also change the colours at the top of `src/index.css`, and `theme-color` and the small script in `index.html`. The visitor's choice is saved in the browser.

Each theme is four colours in `src/theme/palettes.ts`: `main`, `gold` (the bar), `ink` and `paper`. `src/index.css` mixes every other colour from them. White mode has its own mix, like a sky at dawn: the page is `paper` with a little `main`, with clouds and stars in `main` and `gold` behind it, white glass panels on top, and planets in colours close to `main`. The strength of the clouds is `uHaze` and `uWarm` in `src/components/three/space.ts`. The globe is dark in both modes, so the name stands out on it. Add a theme to that file and it appears in the switcher.

A small script in `index.html` applies the saved theme before the page is drawn, so it never flashes in the wrong colours.

### Glass panels

Add the class `glass` to a panel. It is clear glass with a slight blur and a bright edge, and `GlassLight.tsx` moves a light over it with the mouse. `glass-strong` blurs more and lets less through, for forms and menus that lie over page content. The header uses `glass-bar`, which is just as strong. The colours are the `--glass` values in `src/index.css`.

### The space background

- The mouse steers the camera. Stars near the pointer are pushed aside and grow. Scrolling flies forward, and fast scrolling stretches the stars.
- Planets are placed with `<PlanetSpot />`, an empty box in the layout. The canvas draws a planet where the box is, so a planet never lies behind text. Every planet is another kind of world (`kind`): storm, crater, marble, lava, ice, ocean, crystal, desert, mist, saturn or eclipse. Use each kind once, so no two look the same. A planet turns, floats around its place and can have a moon or a ring (`bands`, `thin` or a `belt` of rocks). The surfaces are in `three/planets.ts`, in colours made from the theme. `drift` sets how far it floats. Keep `drift` plus about 30px around the box free of text. They are shown from 1024px or 1280px wide.
- `body` has no background colour, because the canvas lies behind it. The page colour is on `html`.
- A comet crosses the sky every few seconds.
- Drawing stops when the browser tab is hidden. Without WebGL, the plain page colour is shown.

### The 3D name

- Letters turn towards the mouse, spin when clicked and drift apart on scroll.
- It stands beside the headline on large screens and on phones held sideways, and above it on other small screens (`split` in `tailwind.config.ts`).
- Three.js loads after the text, and rendering stops when the hero is off screen.
- Without WebGL, the flat logo is shown.
- The globe swings from side to side, so Bangladesh always stays in view. The lines start in ten large cities (`CITIES` in `three/globe.ts`). They are decoration, not a list of clients.
- The land is 9000 points packed into one short text, made from the public domain map of Natural Earth.

### The cursor

`Cursor.tsx` replaces the mouse cursor with the gold bar. It becomes a ring on links, a caret in text fields, and shows a word on elements with a `data-cursor` attribute, such as `data-cursor="Drag"`. It is off on touch screens.

### Shared animation parts

`src/components/motion/` has `FlipHeading` (letters swing up in 3D), `WordReveal`, `Typed` (writes text letter by letter), `Magnetic` (buttons lean towards the mouse), `Tilt`, `Solid` (gives a shape real thickness), `Marker` (slides to the chosen button or link; use it instead of Framer Motion's `layout`, which measures wrong on the tilted 3D screens), `CountUp` and `useAutoplay` (runs a demo only while it is on screen, and stops when the visitor takes over).

`src/components/SmoothScroll.tsx` makes the mouse wheel scroll softly with [Lenis](https://github.com/darkroomengineering/lenis) and lets links glide to their section. `lerp` sets how soft it is: a lower number is slower and softer. Touch screens keep their own scrolling. Do not add `scroll-behavior: smooth` in CSS, because the two work against each other. Give a panel that scrolls by itself the attribute `data-lenis-prevent`. `PageScroll.tsx` opens another page at the top, and returns to the old position with Back.

If the visitor's system asks for reduced motion, smooth scrolling, the opening and the custom cursor are off, the 3D name and the space background are still pictures and elements do not slide or turn.

Do not animate `height` to `"auto"` with Framer Motion here. It resets the scroll position and stops links that jump to a section.

## Logo

The logo is the name **Bijoy**, with one gold bar joining the dots of the i and the j. That bar is used all over the site.

The logo on the site follows the colour theme: the letters take the main colour and the bar takes the second one. In dark mode a dark main colour is made lighter, so the logo stays easy to see. The icon in the browser tab changes too. The files below are always red and gold.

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
