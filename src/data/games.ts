export type GameEntry = {
  id: string;
  title: string;
  year?: number;
  tagline: string;
  blurb: string;
  url: string | null;
  status: 'live' | 'soon';
  /** When true, show a semi-transparent "In development" banner on the cart. */
  inDevelopment: boolean;
  accent: string;
  art: { label: string; box: string };
};

export const games: GameEntry[] = [
  {
    id: 'dust-devil',
    title: 'The Little Dust Devil',
    year: 2025,
    tagline: 'Grow. Swirl. Wreck.',
    blurb:
      'Roll through the desert as a tiny tornado, swallowing cacti, trailers, and trouble. A breezy destruction tour with a heart of dust.',
    url: 'https://thomasmeston.github.io/the-dust-devil-game/',
    status: 'live',
    inDevelopment: true,
    accent: '#c87941',
    art: {
      label: './art/dust-devil/label.webp',
      box: './art/dust-devil/box.svg',
    },
  },
  {
    id: 'stillpoint',
    title: 'Project Stillpoint',
    year: 2025,
    tagline: 'Remember. Meditate. Escape.',
    blurb:
      'Wake in a locked bedroom with amnesia. Every object tells two stories — crow mythology or abandoned life. Find STILLPOINT.',
    url: 'https://thomasmeston.github.io/project-stillpoint/',
    status: 'live',
    inDevelopment: true,
    accent: '#5a7a9a',
    art: {
      label: './art/stillpoint/label.webp',
      box: './art/stillpoint/box.svg',
    },
  },
  {
    id: 'desert-drifter',
    title: 'Desert Drifter',
    year: 2024,
    tagline: 'Drive. Dodge. Drift.',
    blurb:
      'A sun-baked highway chase through the wasteland. Outrun UFOs, rack up scores, and keep the radio loud.',
    url: 'https://thomasmeston.github.io/DesertDrifter/',
    status: 'live',
    inDevelopment: true,
    accent: '#b84a32',
    art: {
      label: './art/desert-drifter/label.webp',
      box: './art/desert-drifter/box.svg',
    },
  },
  {
    id: 'toy-boat',
    title: 'Toy Boat Toy Boat',
    year: 2025,
    tagline: 'Wind. Lasso. Fountain.',
    blurb:
      'Sail a toy boat across real-world fountains. Read the wind, chase rings, and race friends in multiplayer mayhem.',
    url: 'https://thomasmeston.github.io/toyboattoyboat/',
    status: 'live',
    inDevelopment: true,
    accent: '#2a8a8a',
    art: {
      label: './art/toy-boat/label.webp',
      box: './art/toy-boat/box.svg',
    },
  },
  {
    id: 'echoes-of-the-basin',
    title: 'Echoes Of the Basin',
    year: 2024,
    tagline: 'Tune. Decode. Survive.',
    blurb:
      'A jungle radio mystery. Spin the dial through static and factions to uncover transmissions from the green unknown.',
    url: 'https://thomasmeston.github.io/echoes-of-the-basin/',
    status: 'live',
    inDevelopment: true,
    accent: '#3d6b3d',
    art: {
      label: './art/echoes-of-the-basin/label.webp',
      box: './art/echoes-of-the-basin/box.svg',
    },
  },
];
