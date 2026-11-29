export type SceneId = 'desk' | 'laptop';

export type TransitionPhase = 'idle' | 'entering-laptop' | 'exiting-laptop';

export type NavSectionId = 'home' | 'about' | 'projects' | 'contact';

export type MenuItemId = 'start' | 'no-options' | 'exit';

export interface MenuItem {
  id: MenuItemId;
  label: string;
}

export interface NavItem {
  id: Exclude<NavSectionId, 'home'>;
  label: string;
}

export type ProjectTheme =
  | 'variable-font'
  | 'minimalism'
  | '3d-web'
  | 'illustration'
  | 'brutalism'
  | 'pixel-art';

export type PixelCreatureId = 'frog-doge' | 'cobra' | 'sparrow' | 'bat';

export type StickerPackId = 'demobulldog' | 'ecollect' | 'blocky';

export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  role: string;
  summary: string;
  stack: string[];
  theme: ProjectTheme;
  kind?: 'image' | 'pixel-character' | 'pixel-creature' | 'sticker-pack';
  creatureId?: PixelCreatureId;
  stickerPackId?: StickerPackId;
  image?: string;
  mobileImage?: string;
  isFullPage?: boolean;
  isMobileFullPage?: boolean;
  url?: string;
}

export interface ContactLink {
  label: string;
  value: string;
  href: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface PortfolioData {
  ownerName: string;
  role: string;
  tagline: string;
  about: {
    heading: string;
    paragraphs: string[];
    stackHeading: string;
    skillGroups: SkillGroup[];
  };
  projects: ProjectItem[];
  contact: {
    heading: string;
    message: string;
    links: ContactLink[];
  };
}
