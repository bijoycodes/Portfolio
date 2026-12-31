// All text, links and facts on the site live here. Edit this file to update the portfolio.
import {
  siBootstrap,
  siClaudecode,
  siClickup,
  siCplusplus,
  siCss,
  siCursor,
  siElementor,
  siFramer,
  siGit,
  siGithub,
  siGsap,
  siHtml5,
  siJavascript,
  siJquery,
  siMysql,
  siN8n,
  siPhp,
  siPostman,
  siPython,
  siReact,
  siSass,
  siTailwindcss,
  siTypescript,
  siWebflow,
  siWordpress,
  siZapier,
} from "simple-icons";

export const profile = {
  name: "Saif Uddin Bijoy",
  shortName: "Bijoy",
  email: "bijoycodes@gmail.com",
  phone: "+8801995581952",
  whatsapp: "https://wa.me/8801995581952",
  location: "Dhaka, Bangladesh",
  timeZone: "Asia/Dhaka",
  github: "https://github.com/bijoycodes",
  linkedin: "https://www.linkedin.com/in/bijoycodes/",
  wordpress: "https://profiles.wordpress.org/bijoycodes/",
  facebook: "https://facebook.com/bijoycodes",
  cv: "https://drive.google.com/file/d/1SXseXc7HFbceG5FFlRBF0YHepLOO_eE5/view?usp=sharing",
};

export const nav = [
  { label: "Work", id: "portfolio" },
  { label: "About", id: "about" },
  { label: "Stack", id: "skills" },
  { label: "Contact", id: "contact" },
];

/** Shown on the moving band under the hero */
export const services = ["WordPress plugins", "WooCommerce", "React web apps", "API integrations", "Automation"];

const repo = (name: string) => `${profile.github}/${name}`;

export const plugins = {
  keycard: {
    name: "SiteKeycard",
    text: "Connects AI apps such as Claude Code, Cursor and ChatGPT to a WordPress site over MCP. Every app gets its own key that you can turn off, and every action is written to a log.",
    tech: ["PHP", "React", "MCP"],
    url: repo("SiteKeycard"),
  },
  filter: {
    name: "WooCommerce Ajax Filter",
    text: "Filters shop products by category, price and attributes without reloading the page. Works with Elementor templates.",
    tech: ["PHP", "WooCommerce", "Elementor"],
    url: repo("WooCommerce-Filter-with-Ajax-with-Elementor-Integration"),
  },
  mcp: {
    name: "MCP Commerce Connector",
    text: "Gives AI clients read access to WooCommerce products and orders through one REST endpoint.",
    tech: ["PHP", "MCP", "REST API"],
    url: repo("MCP-Commerce-Connector"),
  },
  switcher: {
    name: "WP User Switcher",
    text: "Lets an administrator see the site as any other user, then switch back with one click. No passwords needed.",
    tech: ["PHP", "WordPress"],
    url: repo("WP-User-Switcher"),
  },
  worklog: {
    name: "Work Log",
    text: "Everyone logs their tasks and hours for the day. Admins see the history as a list or a calendar and can export it to CSV.",
    tech: ["JavaScript", "PHP", "Elementor"],
    url: repo("Work-Log"),
  },
};

export const clientWork = [
  {
    name: "Anixways",
    url: "https://anixways.com",
    text: "A custom WooCommerce plugin that imports products from supplier APIs, then keeps stock and prices up to date on a schedule. A price multiplier sets the selling price.",
    flow: ["Supplier API", "Price multiplier", "WooCommerce store"],
  },
  {
    name: "Interview Kickstart",
    url: "https://interviewkickstart.com",
    text: "Custom WordPress development connected to the client's backend for real-time data, with A/B testing, location-based content and all forms managed in one place.",
    flow: ["Client backend", "Personalization", "WordPress pages"],
  },
];

export const facts = [
  { value: 4, suffix: "+", label: "years building for the web" },
  { value: 100, suffix: "+", label: "projects completed" },
];

export const timeline = [
  {
    when: "2023 to now",
    title: "Full Stack Developer and Head of the Custom Development Team",
    place: "Forazitech",
    text: "I lead the team and work on every kind of project it takes on: client websites, ERP systems, custom plugins and web apps.",
  },
  {
    when: "2022 to 2023",
    title: "WordPress Developer",
    place: "BdCalling",
    text: "I ran WordPress projects from start to finish, including six months as Key Account Manager.",
  },
  { when: "2023 to 2026", title: "BSc in Computer Science and Engineering", place: "Southeast University" },
  { when: "Before 2023", title: "Diploma in Computer Technology", place: "Dhaka Polytechnic Institute" },
];

export type Tool = { name: string; path?: string };
const tool = (name: string, icon?: { path: string }): Tool => ({ name, path: icon?.path });

// One ring of the 3D drum per group, top ring first.
export const stack: { name: string; text: string; tools: Tool[] }[] = [
  {
    name: "Interface",
    text: "What people see and click.",
    tools: [
      tool("React", siReact),
      tool("TypeScript", siTypescript),
      tool("JavaScript", siJavascript),
      tool("Tailwind CSS", siTailwindcss),
      tool("GSAP", siGsap),
      tool("Sass", siSass),
      tool("jQuery", siJquery),
      tool("Bootstrap", siBootstrap),
      tool("HTML", siHtml5),
      tool("CSS", siCss),
    ],
  },
  {
    name: "CMS and builders",
    text: "Where the content is managed.",
    tools: [
      tool("WordPress", siWordpress),
      tool("WooCommerce"),
      tool("Elementor", siElementor),
      tool("Webflow", siWebflow),
      tool("Framer", siFramer),
    ],
  },
  {
    name: "Backend",
    text: "Plugins, APIs and data.",
    tools: [
      tool("PHP", siPhp),
      tool("MySQL", siMysql),
      tool("Python", siPython),
      tool("C++", siCplusplus),
      tool("REST APIs"),
    ],
  },
  {
    name: "Automation and tools",
    text: "What keeps the work moving.",
    tools: [
      tool("n8n", siN8n),
      tool("Zapier", siZapier),
      tool("Git", siGit),
      tool("GitHub", siGithub),
      tool("Postman", siPostman),
      tool("Cursor", siCursor),
      tool("Claude Code", siClaudecode),
      tool("ClickUp", siClickup),
      tool("GoHighLevel"),
    ],
  },
];
