# Silent Hill Portfolio

An interactive React + TypeScript portfolio built from Figma (`Desktop - 1` and `Desktop - 2`), featuring an aspect-locked pixel-art stage and a reversed camera zoom-in transition from the desk intro into the laptop interface.

## Project Structure

```
src/
├── assets/images/        # Local Figma background assets (bg-desk.png, bg-laptop.png)
├── components/
│   ├── layout/           # Responsive 1440x1024 aspect-preserving ViewportStage
│   ├── scenes/           # DeskScene (node 2:8) and LaptopScene (node 9:22)
│   └── sections/         # MenuHome, AboutPanel, ProjectsPanel, ContactPanel
├── data/                 # Editable portfolio content (portfolioData.ts)
├── hooks/                # Scene transition & keyboard shortcut hook
├── styles/               # Design tokens, global styles, and motion keyframes
└── types/                # TypeScript domain interfaces
```

## Getting Started

```bash
npm install
npm run dev
```

## Customizing Content

Update your name, bio, skills, projects, and contact links in `src/data/portfolioData.ts`.
