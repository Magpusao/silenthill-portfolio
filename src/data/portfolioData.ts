import imgVariableFont from '@/assets/images/projects/variable-font.webp';
import imgVariableFontMobile from '@/assets/images/projects/variable-font-mobile.webp';
import imgMinimalism from '@/assets/images/projects/minimalism.webp';
import imgMinimalismMobile from '@/assets/images/projects/minimalism-mobile.webp';
import img3dWeb from '@/assets/images/projects/3d-web.webp';
import img3dWebMobile from '@/assets/images/projects/3d-web-mobile.webp';
import imgHandDrawn from '@/assets/images/projects/hand-drawn.webp';
import imgHandDrawnMobile from '@/assets/images/projects/hand-drawn-mobile.webp';
import imgBrutalism from '@/assets/images/projects/brutalism.webp';
import imgBrutalismMobile from '@/assets/images/projects/brutalism-mobile.webp';
import type { MenuItem, NavItem, PortfolioData } from '@/types/portfolio';

export const MENU_ITEMS: readonly MenuItem[] = [
  { id: 'start', label: 'Start' },
  { id: 'no-options', label: 'No Options' },
  { id: 'exit', label: 'Exit' },
] as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const;

export const PORTFOLIO_DATA: PortfolioData = {
  ownerName: 'Zandra Magpusao',
  role: 'UI/UX Designer & Software Engineer',
  tagline: 'I bridge the gap between thoughtful interface design and production-ready code.',
  about: {
    heading: 'About Me',
    paragraphs: [
      'Currently in my 4th year pursuing a BS in Information Technology (specializing in Mobile and Web Applications) at National University Manila, my work sits right at the intersection of UX systems and frontend architecture. My roots began in visual arts and digital illustration—designing stickers, creative assets, and pixel art in Procreate, Aseprite, Krita, and Clip Studio Paint—which naturally evolved into crafting functional, user-centered digital products.',
      "As a Software Engineering Intern at DOST, I focus on turning complex workflows into reliable, maintainable software. I don't just design static screens in Figma or Framer; I build them with React, Tailwind CSS, and clean component architecture. Because I understand component lifecycles, responsive layouts, and API integrations, I ensure that every design translates accurately and seamlessly into real code.",
    ],
    stackHeading: 'Stack & Tooling',
    skillGroups: [
      {
        category: 'Engineering & Frontend',
        items: ['React', 'Tailwind CSS', 'JavaScript', 'HTML', 'CSS', 'MySQL'],
      },
      {
        category: 'UI/UX & Prototyping',
        items: [
          'Wireframing',
          'User Flows',
          'Design Systems',
          'Responsive Layouts',
          'Figma',
          'Framer',
        ],
      },
      {
        category: 'Visual Craft & Illustration',
        items: [
          'Pixel Art',
          'Digital Illustration',
          'Asset & Sticker Design',
          'Aseprite',
          'Procreate',
          'Krita',
          'Clip Studio Paint',
        ],
      },
    ],
  },
  projects: [
    {
      id: 'variable-font',
      title: 'Variable font',
      year: '2026',
      role: 'Variable Font UI/UX Design',
      summary:
        'A high-contrast streetwear storefront ("Wear The Future") exploring expressive variable typography, bold editorial headers, and dark-mode product merchandising.',
      stack: ['Figma', 'Variable Type', 'UI/UX Design', 'E-Commerce'],
      theme: 'variable-font',
      image: imgVariableFont,
      mobileImage: imgVariableFontMobile,
      isFullPage: true,
      isMobileFullPage: true,
    },
    {
      id: 'minimalism',
      title: 'Minimalism',
      year: '2026',
      role: 'Minimalist UI/UX Design',
      summary:
        'A calm, grid-driven lifestyle storefront ("Live With Less, Feel More") focused on generous negative space, crisp typographic hierarchy, and serene imagery.',
      stack: ['Figma', 'Design Systems', 'Minimalist UI', 'Responsive Web'],
      theme: 'minimalism',
      image: imgMinimalism,
      mobileImage: imgMinimalismMobile,
      isFullPage: true,
      isMobileFullPage: true,
    },
    {
      id: '3d-design-web',
      title: '3D Design Web',
      year: '2025',
      role: '3D UI/UX Design',
      summary:
        'A depth-focused SaaS landing page ("Build Your Team Space, Your Way") pairing an isometric 3D workspace scene with luminous purple gradients and clear CTAs.',
      stack: ['Figma', '3D Web', 'Landing Page', 'UI/UX Design'],
      theme: '3d-web',
      image: img3dWeb,
      mobileImage: img3dWebMobile,
      isFullPage: false,
      isMobileFullPage: true,
    },
    {
      id: 'hand-drawn-illustration',
      title: 'Hand drawn illustration',
      year: '2025',
      role: 'Hand-Drawn Illustration UI/UX Design',
      summary:
        'An illustrated storytelling web concept ("Mika\'s Cozy Forest") combining warm hand-drawn artwork, storybook serif typography, and organic layout composition.',
      stack: ['Procreate', 'Digital Illustration', 'Figma', 'UI/UX Design'],
      theme: 'illustration',
      image: imgHandDrawn,
      mobileImage: imgHandDrawnMobile,
      isFullPage: true,
      isMobileFullPage: true,
    },
    {
      id: 'brutalism',
      title: 'Brutalism',
      year: '2025',
      role: 'Brutalism UI/UX Design',
      summary:
        'A raw neo-brutalist museum booking experience ("Raw Museum — Book Your Museum Visit") featuring bold black borders, high-contrast yellow/blue blocks, and ticket-style registration UI.',
      stack: ['Figma', 'Brutalist UI', 'User Flows', 'Web Design'],
      theme: 'brutalism',
      image: imgBrutalism,
      mobileImage: imgBrutalismMobile,
      isFullPage: true,
      isMobileFullPage: true,
    },
    {
      id: 'pixel-character',
      title: 'Pixel Character Sprite',
      year: '2026',
      role: 'Pixel Art & Sprite Animation',
      summary:
        'A 64×64 top-down RPG pixel character animated across four directional walk cycles with an interactive playable sprite stage and frame-by-frame sheet inspector.',
      stack: ['Aseprite', 'Pixel Art', 'Sprite Animation', 'React'],
      theme: 'pixel-art',
      kind: 'pixel-character',
    },
    {
      id: 'frog-doge',
      title: 'Frog Doge Sprite',
      year: '2026',
      role: 'Pixel Art & Idle Animation',
      summary:
        'A 64×64 pixel-art Shiba Inu in a frog onesie lounging on a lily pad, brought to life with a playful blep loop, floating pond ripples, interactive hop, and frame inspector.',
      stack: ['Aseprite', 'Pixel Art', 'Idle Animation', 'React'],
      theme: 'pixel-art',
      kind: 'pixel-creature',
      creatureId: 'frog-doge',
    },
    {
      id: 'venom-cobra',
      title: 'Venom Cobra Sprite',
      year: '2026',
      role: 'Pixel Art & Enemy Sprite',
      summary:
        'A 64×64 coiled viper RPG enemy sprite animated across four frames—idle stance, forked tongue flick, eerie eye flash, and a triggered strike lunge.',
      stack: ['Aseprite', 'Pixel Art', 'Enemy Sprite', 'React'],
      theme: 'pixel-art',
      kind: 'pixel-creature',
      creatureId: 'cobra',
    },
    {
      id: 'forest-sparrow',
      title: 'Forest Sparrow Sprite',
      year: '2026',
      role: 'Pixel Art & Flight Cycle',
      summary:
        'A 64×64 flying bird sprite animated with a smooth three-frame wingbeat loop, drifting wind streaks, hover bob, and an interactive swoop dash.',
      stack: ['Aseprite', 'Pixel Art', 'Flight Cycle', 'React'],
      theme: 'pixel-art',
      kind: 'pixel-creature',
      creatureId: 'sparrow',
    },
    {
      id: 'shadow-bat',
      title: 'Shadow Bat Sprite',
      year: '2026',
      role: 'Pixel Art & Creature Animation',
      summary:
        'A 64×64 nocturnal cave bat with glowing white eyes, a rhythmic wing-sweep and blink cycle, ambient sonar rings, and an interactive echolocation screech.',
      stack: ['Aseprite', 'Pixel Art', 'Creature Sprite', 'React'],
      theme: 'pixel-art',
      kind: 'pixel-creature',
      creatureId: 'bat',
    },
    {
      id: 'demobulldog-sticker',
      title: 'Demobulldog Sticker',
      year: '2025',
      role: 'Sticker & Mascot Illustration',
      summary:
        'A bold bulldog-meets-Demogorgon mascot sticker illustrated for our student council event inspired by the Stranger Things theme.',
      stack: ['Procreate', 'Sticker Design', 'Event Merch', 'Illustration'],
      theme: 'illustration',
      kind: 'sticker-pack',
      stickerPackId: 'demobulldog',
    },
    {
      id: 'ecollect-stickers',
      title: 'Ecollect Stickers',
      year: '2025',
      role: 'Hackathon Booth Sticker Pack',
      summary:
        'A two-piece mascot sticker set created to support my boyfriend\'s hackathon team for their "Ecollect" booth—bringing their smart recycling bin to life as a friendly character.',
      stack: ['Procreate', 'Sticker Design', 'Mascot Art', 'Hackathon Merch'],
      theme: 'illustration',
      kind: 'sticker-pack',
      stickerPackId: 'ecollect',
    },
    {
      id: 'blocky-jbecp-stickers',
      title: 'Blocky — JBECP Stickers',
      year: '2025',
      role: 'Organization Mascot Stickers',
      summary:
        'Expressive sticker illustrations of Blocky, our official mascot for the JBECP organization—featuring a dramatic Tetris "Game Over" reaction and a cheerful peeking pose.',
      stack: ['Procreate', 'Sticker Design', 'Mascot Design', 'JBECP'],
      theme: 'illustration',
      kind: 'sticker-pack',
      stickerPackId: 'blocky',
    },
  ],
  contact: {
    heading: 'Contact',
    message: 'Open to freelance collaborations, creative frontend roles, and interesting conversations.',
    links: [
      {
        label: 'Email',
        value: 'mingo.zandra@gmail.com',
        href: 'mailto:mingo.zandra@gmail.com',
      },
      {
        label: 'GitHub',
        value: 'github.com/Magpusao',
        href: 'https://github.com/Magpusao',
      },
      {
        label: 'LinkedIn',
        value: 'linkedin.com/in/zandra-magpusao',
        href: 'https://www.linkedin.com/in/zandra-magpusao-387407340?utm_source=share_via&utm_content=profile&utm_medium=member_ios',
      },
    ],
  },
};
