<p>
  <img src="public/favicon.svg" width="72" alt="Bijoy logo">
</p>

# Saif Uddin Bijoy: portfolio

My portfolio as a full-stack developer and team lead. Live at **<https://bijoydev.vercel.app>**.

![The home page: the headline next to the logo in 3D](public/og.png)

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
| Colours | CSS variables at the top of `src/index.css` |
| Photo | `src/assets/bijoy.jpg` |
| Page title, description, share image, search data | `index.html` and `public/og.png` |

## Sections

| Section | File | What moves |
| --- | --- | --- |
| Header | `Navigation.tsx` | Active link, scroll progress, full-screen menu on phones |
| Hero | `HeroSection.tsx`, `three/scene.ts` | The logo in real-time 3D |
| Work | `PortfolioSection.tsx`, `demos/` | A small working demo for each plugin |
| About | `AboutSection.tsx` | Photo with depth, numbers that count up, timeline that fills on scroll |
| Stack | `SkillsSection.tsx` | Four 3D layers that open on scroll and on click |
| Contact | `ContactSection.tsx` | Form, live time in Dhaka |
| Footer | `Footer.tsx` | Logo that builds itself |
| 404 page | `pages/NotFound.tsx` | Logo with a loose bracket |

### The 3D logo

- The cursor blinks, then the two brackets fly in and lock on to it.
- Move the mouse to tilt it, drag to turn it, click to burst it. It comes apart on scroll.
- Three.js loads after the text, and rendering stops when the hero is off screen.
- Without WebGL, the flat logo is shown.

### Shared animation parts

`src/components/motion/` has `WideHeading` (letters stretch from narrow to wide), `Tilt` (turns towards the mouse), `CountUp` and `useAutoplay` (runs a demo only while it is on screen, and stops when the visitor takes over).

If the visitor's system asks for reduced motion, the 3D logo is a still picture, the demos do not play by themselves and elements do not slide or turn.

Do not animate `height` to `"auto"` with Framer Motion here. It resets the scroll position and stops links that jump to a section.

## Logo

The mark is a **B** made of a text cursor and two code brackets. Each bracket is also a V on its side, because *Bijoy* means victory.

| File | Use |
| --- | --- |
| `public/brand/logo-on-dark.svg`, `logo-on-light.svg` | Mark with the name |
| `public/brand/mark-on-dark.svg`, `mark-on-light.svg` | Mark only |
| `public/brand/mark-white.svg`, `mark-black.svg` | One colour |
| `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Browser and app icons |

| Colour | On dark | On light |
| --- | --- | --- |
| Cursor | `#F2F5FF` | `#0A1433` |
| Top bracket | `#3D7BFF` | `#2563FF` |
| Bottom bracket | `#FFB020` | `#FF9F0A` |

On the site, the logo is drawn from the points in `src/lib/logo.ts`, in 2D and in 3D. If you change the shape there, update the files in `public/` too.

The typeface is [Archivo](https://fonts.google.com/specimen/Archivo), served from the site itself.

## Contact form

The form sends email with [EmailJS](https://www.emailjs.com). The service, template and public key are at the top of `src/components/ContactSection.tsx`. The template receives `name`, `email`, `subject` and `message`.

## Contact

- Email: bijoycodes@gmail.com
- GitHub: [@bijoycodes](https://github.com/bijoycodes)
- LinkedIn: [bijoycodes](https://www.linkedin.com/in/bijoycodes/)

## License

MIT
