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
  site: "https://bijoydev.vercel.app",
  /** Made from the page /cv with `npm run cv` */
  cvFile: "/Saif-Uddin-Bijoy-CV.pdf",
};

/** All sections are in the menu. Those with `inBar` are also in the header on large screens. */
export const nav: { label: string; id: string; inBar?: boolean }[] = [
  { label: "Work", id: "portfolio", inBar: true },
  { label: "Apps", id: "apps", inBar: true },
  { label: "Services", id: "services", inBar: true },
  { label: "About", id: "about", inBar: true },
  { label: "Experience", id: "experience", inBar: true },
  { label: "Stack", id: "skills" },
  { label: "Education", id: "education" },
  { label: "Contact", id: "contact" },
];

/** The first screen. `headline` follows "I build", `text` stands below it. */
export const offers = [
  { name: "Plugins", headline: "WordPress plugins", text: "For jobs that no ready-made plugin does, with their own admin screens, shortcodes and REST endpoints." },
  { name: "Web apps", headline: "web apps", text: "In React, TypeScript and Tailwind CSS, from a single dynamic page to a full web app." },
  { name: "Mobile apps", headline: "mobile apps", text: "For iPhone and Android in React Native, from one codebase, connected to your website." },
  { name: "AI tools", headline: "AI tools", text: "MCP servers that let AI apps work with your site, chatbots, RAG systems and automatic workflows." },
];

/** Section "What I can do for you". The names also run on the moving band. */
export const services = [
  {
    name: "WordPress plugins",
    text: "Custom plugins with their own admin screens, shortcodes, Elementor widgets and REST endpoints, for jobs that no ready-made plugin does.",
  },
  {
    name: "WooCommerce",
    text: "Shops that do more than the standard ones: product filters, extra product options, and changes to the cart, checkout and orders.",
  },
  {
    name: "Websites",
    text: "Custom WordPress, Webflow and Framer sites, with themes built for the content. Speed and SEO are part of the work.",
  },
  {
    name: "React web apps",
    text: "Interfaces in React, TypeScript and Tailwind CSS, from a single dynamic page to a full web app.",
  },
  {
    name: "Mobile apps",
    text: "Apps for iPhone and Android in React Native, from one codebase. They can share their data with your website.",
  },
  {
    name: "API integrations",
    text: "Connecting a site to other systems, so data arrives by itself and nobody has to copy it by hand.",
  },
  {
    name: "AI and automation",
    text: "MCP servers that let AI apps work with a site, chatbots, RAG systems, and workflows in n8n and Zapier.",
  },
];

/** Next to the phones in the section about apps */
export const appPoints = [
  { title: "One codebase, two apps", text: "A new feature is written once and works on both systems." },
  { title: "Connected to your website", text: "The app can use the same products, users and orders through a REST API." },
  { title: "App, site and plugin together", text: "I can build all three, so they fit each other from the start." },
];

export const steps = [
  { title: "Requirements", text: "We talk about what you need and what it has to work with. You speak with me directly." },
  { title: "Planning", text: "I pick the approach and the technology that fit the job, and plan the work with my team." },
  { title: "Development", text: "We build it. I lead the team and write code myself, and solve the problems that come up on the way." },
  { title: "Launch", text: "I put it live, check it on the real site and fix what needs fixing." },
];

const repo = (name: string) => `${profile.github}/${name}`;

export type Plugin = {
  name: string;
  text: string;
  points: string[];
  tech: string[];
  url: string;
  download?: string;
};

// Checked against the README and code of each repository
export const plugins = {
  keycard: {
    name: "SiteKeycard",
    text: "Connects AI apps such as Claude Code, Cursor and ChatGPT to a WordPress site over MCP. You ask in the chat, and the AI does the work on your site.",
    points: [
      "18 tools for content, WooCommerce, Elementor, plugins, themes and code",
      "Every AI app gets its own key, and you can switch each key off",
      "A log shows what you asked, what the AI did and what came back",
      "A file change that crashes the site is undone",
    ],
    tech: ["PHP", "React", "MCP"],
    url: repo("SiteKeycard"),
    download: `${repo("SiteKeycard")}/releases/latest`,
  },
  filter: {
    name: "WooCommerce Ajax Filter",
    text: "Lets shoppers filter products by category, price and attributes without waiting for the page to reload.",
    points: [
      "Shows the products in your own Elementor template",
      "Two shortcodes: one for the filter, one for the product grid",
      "Works for guests and for customers who are logged in",
    ],
    tech: ["PHP", "WooCommerce", "Elementor", "Ajax"],
    url: repo("WooCommerce-Filter-with-Ajax-with-Elementor-Integration"),
  },
  mcp: {
    name: "MCP Commerce Connector",
    text: "Gives AI clients read access to a WooCommerce shop through one REST endpoint, so you can ask about products and orders in plain words.",
    points: [
      "Finds products by name, category and stock status",
      "Finds orders by status, customer and date",
      "Only administrators can use it, and there is nothing to configure",
    ],
    tech: ["PHP", "MCP", "WooCommerce", "REST API"],
    url: repo("MCP-Commerce-Connector"),
  },
  switcher: {
    name: "WP User Switcher",
    text: "Shows an administrator the site exactly as another user sees it. No passwords, no logging out and in again.",
    points: [
      "Find a user by name, email or role, then switch with one click",
      "One click in the toolbar brings you back to your own account",
      "Only administrators can switch, and every switch is checked on the server",
    ],
    tech: ["PHP", "WordPress"],
    url: repo("WP-User-Switcher"),
  },
  worklog: {
    name: "Work Log",
    text: "A daily work log inside WordPress. Everyone writes down what they worked on and for how long, and managers see the whole picture.",
    points: [
      "Works out the hours from a start and end time",
      "History as a list or a calendar, with CSV export",
      "Ready-made screens as shortcodes and Elementor widgets",
    ],
    tech: ["JavaScript", "PHP", "Elementor", "REST API"],
    url: repo("Work-Log"),
  },
} satisfies Record<string, Plugin>;

/** Shown under the large projects, without a demo */
export const morePlugins: Plugin[] = [
  {
    name: "Tutor LMS Extension",
    text: "Adds custom fields to courses in Tutor LMS. You fill them in inside the course builder, and show them anywhere on the site as Elementor dynamic tags.",
    points: [],
    tech: ["PHP", "Tutor LMS", "Elementor"],
    url: repo("Tutor-LMS-Extension"),
  },
  {
    name: "Dark Controller",
    text: "Adds dark mode to a WordPress site. Any button can become the switch. It follows the visitor's system setting at first and remembers their choice after that.",
    points: [],
    tech: ["PHP", "JavaScript"],
    url: repo("Dark-Controller"),
  },
];

/** In the section about me, and on the first screen together with the number of plugins */
export const facts = [
  { value: 4, suffix: "+", label: "years building for the web" },
  { value: 100, suffix: "+", label: "projects completed" },
];

export type Job = {
  when: string;
  title: string;
  place: string;
  parts: { name?: string; points: string[] }[];
  skills: string[];
};

/** Newest first. Keep the jobs the same as in `cv` below. */
export const experience: Job[] = [
  {
    when: "Now",
    title: "Mobile apps with React Native",
    place: "New in my work",
    parts: [
      {
        points: [
          "I now build mobile apps too, for iPhone and Android from one codebase",
          "The app, the website and the plugin behind them can come from one place",
        ],
      },
    ],
    skills: ["React Native", "React", "REST APIs"],
  },
  {
    when: "2023 to now",
    title: "Full Stack Developer and Head of the Custom Development Team",
    place: "Forazitech",
    parts: [
      {
        name: "Leading",
        points: [
          "I lead the custom development team: I assign the tasks and review the work",
          "When something technical gets stuck, I find the cause and solve it",
          "I still write code myself",
        ],
      },
      {
        name: "Building",
        points: [
          "Custom WordPress plugins, themes, WooCommerce solutions and REST API integrations for international clients",
          "Client websites, ERP systems and web apps",
          "Responsive Webflow websites with custom interactions",
        ],
      },
      {
        name: "Working with clients",
        points: ["I collect the requirements, define the technical solution and give progress updates until delivery"],
      },
    ],
    skills: ["PHP", "WordPress", "WooCommerce", "React", "Webflow", "REST APIs", "Team lead"],
  },
  {
    when: "2022 to 2023",
    title: "WordPress Developer",
    place: "BdCalling",
    parts: [
      {
        points: [
          "I ran several WordPress projects, from the requirements through development to the final delivery",
          "I worked with developers and clients to solve technical problems and problems in the project",
        ],
      },
    ],
    skills: ["WordPress", "Project delivery", "Problem solving"],
  },
  {
    when: "Six months",
    title: "Key Account Manager",
    place: "BdCalling, during the same time",
    parts: [
      {
        points: [
          "I looked after client accounts and handled the communication and requirements",
          "I planned projects and coordinated their delivery",
        ],
      },
    ],
    skills: ["Client communication", "Requirements", "Project planning"],
  },
];

export const education = [
  { when: "2023 to 2026", title: "BSc in Computer Science and Engineering", place: "Southeast University" },
  { when: "2018 to 2023", title: "Diploma in Computer Technology", place: "Dhaka Polytechnic Institute" },
];

export const learning = { when: "Now", title: "Laravel, AI and automation", place: "What I'm learning alongside my work" };

/** The page /cv. After a change here, run `npm run cv` to make the PDF again. */
export const cv = {
  title: "Full-Stack Developer and Team Lead",
  summary:
    "Full-stack developer and team lead with 4+ years of experience and more than 100 projects for international clients. I build custom WordPress plugins, WooCommerce solutions, React web apps and React Native mobile apps, and connect them to other systems through APIs. I lead a development team, still write code myself, and take projects from requirements to deployment.",
  // Company first, then every role there with its dates
  jobs: [
    {
      place: "Forazitech",
      roles: [{ title: "Full Stack Developer and Head of the Custom Development Team", when: "2023 - Present" }],
      points: [
        "Lead the custom development team: assign tasks, review the work and solve technical issues.",
        "Develop custom WordPress plugins, themes, WooCommerce solutions and REST API integrations for international clients.",
        "Build client websites, internal ERP systems and web applications.",
        "Build and maintain responsive Webflow websites with custom interactions and integrations.",
        "Work directly with clients on requirements, the technical solution and progress until delivery.",
      ],
    },
    {
      place: "BdCalling",
      roles: [
        { title: "WordPress Developer", when: "2022 - 2023" },
        { title: "Key Account Manager", when: "6 months, in the same period" },
      ],
      points: [
        "Managed several WordPress projects from requirements through development to final delivery.",
        "Looked after client accounts: communication, requirements, project planning and delivery.",
        "Worked with developers and clients to solve technical and project problems.",
      ],
    },
  ],
  projects: [
    { ...plugins.keycard, text: "Connects AI apps such as Claude Code, Cursor and ChatGPT to a WordPress site over MCP. 18 tools, a separate key for every app, and a log of every action." },
    { ...plugins.mcp, text: "Lets AI clients read WooCommerce products and orders through one REST endpoint." },
    { ...plugins.filter, text: "Filters products by category, price and attributes without a page reload." },
    { ...plugins.worklog, text: "Daily work log for teams inside WordPress, with a list, a calendar and CSV export." },
    { ...plugins.switcher, text: "Lets an administrator see the site as another user, and switch back with one click." },
  ],
  skills: [
    { name: "WordPress and WooCommerce", items: "Custom plugins, themes, Elementor widgets, REST API" },
    { name: "Frontend Development", items: "JavaScript (ES6+), TypeScript, React, Tailwind CSS, Sass, GSAP, HTML, CSS" },
    { name: "Backend and APIs", items: "PHP, Python, REST APIs, integrations with other systems" },
    { name: "Mobile Development", items: "React Native apps for iPhone and Android" },
    { name: "Databases and Hosting", items: "MySQL, SQL, cPanel, VPS" },
    { name: "Website Builders", items: "Webflow, Framer, Elementor" },
    { name: "AI and Automation", items: "MCP servers, chatbots, RAG systems, n8n, Zapier" },
    { name: "Team Leadership", items: "Task planning, reviews, client communication, delivery" },
    { name: "Tools", items: "Git, GitHub, Postman, ClickUp, Cursor, Claude Code" },
    { name: "Currently Learning", items: "Laravel, AI and automation" },
  ],
};

export type Tool = { name: string; path?: string };
const tool = (name: string, icon?: { path: string }): Tool => ({ name, path: icon?.path });

// One ring of the 3D drum per group, top ring first.
export const stack: { name: string; text: string; tools: Tool[] }[] = [
  {
    name: "Interface",
    text: "What people see and click.",
    tools: [
      tool("React", siReact),
      tool("React Native"),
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
