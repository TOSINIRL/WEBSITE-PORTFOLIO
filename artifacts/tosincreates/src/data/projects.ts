export interface Project {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  description: string;
  detailedOverview?: string;
  image: string;
  tags: string[];
  link?: string;
  github?: string;
  featured?: boolean;
  stats?: Record<string, string>;
}

// Add a new project here. Drop its cover image in public/projects and point
// `image` at it, for example "/projects/my-project-cover.jpg".
export const projects: Project[] = [
  {
    id: "beautyybyykiki",
    title: "BeautyybyyKiKi",
    subtitle: "Luxury Hair Studio Website",
    category: "Brand & UI",
    description: "High-fashion website for a professional hair styling brand, with a matte gold and deep black design system, service showcase and booking-ready layout.",
    detailedOverview: "A premium brand site for a Black-owned hair studio featuring glassmorphism buttons and cards, scroll-triggered reveal animations, a high-resolution braids, twists and locs service gallery, and an email confirmation template. Built with vanilla HTML, CSS and JavaScript and fully responsive.",
    image: "/projects/beautyybyykiki-cover.jpg",
    tags: ["Responsive"],
    link: "https://beautyybyykiki.com",
    github: "https://github.com/TOSINIRL/BEAUTYBYKIKI",
    stats: {
      "Stack": "Vanilla JS",
      "Hosting": "Netlify"
    }
  },
  {
    id: "pure-heart-studios",
    title: "Pure Heart Studios",
    subtitle: "Premium Hair Care & Styling",
    category: "Brand & UI",
    description: "Clean, conversion-focused website for a braiding and locs studio, with a service menu, stylist profile and image gallery.",
    detailedOverview: "A responsive studio website presenting braids, twists and starter locs services with a stylist profile, photo gallery and a streamlined booking flow. Built with HTML, CSS and JavaScript and deployed on Netlify.",
    image: "/projects/pure-heart-studios-cover.jpg",
    tags: ["Responsive"],
    link: "https://pureheartedstudios.netlify.app",
    github: "https://github.com/TOSINIRL/PUREHEARTSTUDIOS",
    stats: {
      "Stack": "Vanilla JS",
      "Hosting": "Netlify"
    }
  },
  {
    id: "payless-moving",
    title: "Payless Moving",
    subtitle: "Moving & Deliveries Website",
    category: "Brand & UI",
    description: "Responsive site for a moving and delivery company serving the Greater Toronto Area, with service pages and a quote form.",
    detailedOverview: "A static marketing site for a GTA moving and delivery company: a responsive hero with art-directed JPEG and WebP images, service and promise sections, a story carousel, a privacy page and a quote form on Netlify Forms with an in-page confirmation and a no-JavaScript thank-you page. Every push runs markup checks, link checks and Lighthouse CI.",
    image: "/projects/payless-moving-cover.jpg",
    tags: ["Responsive", "Netlify Forms", "SEO"],
    github: "https://github.com/TOSINIRL/PAYLESSMOVING",
    stats: {
      "Stack": "HTML / CSS / JS",
      "Hosting": "Netlify"
    }
  }
];
