// stages.js — the three stages of the escape: Farmyard, Barn, Kitchen.
// Each stage is one job: where things are, what hunts you, and how it looks.
import { Pumpkin, Pitchfork, Oven, CarvingKnife } from './hazards.js';

export const BOUNDS = { x: 20, y: 76, w: 920, h: 504 };

function wall(x, y, w, h) { return { x, y, w, h }; }

export const STAGES = [
  {
    id: 1,
    name: 'The Farmyard',
    subtitle: 'Thanksgiving morning — Huck is coming for you!',
    sky: '#ffe9b0',
    ground: '#a3d977',
    groundDark: '#8cc163',
    farmerSpeed: 165,
    sight: 260,
    spawn: { x: 90, y: 500 },
    farmerSpawn: { x: 860, y: 130 },
    exit: { x: 880, y: 500 },
    exitLabel: 'GATE TO THE BARN',
    walls: [
      wall(300, 200, 180, 22), // fence run
      wall(560, 380, 180, 22), // fence run
      wall(120, 300, 22, 140), // hay bale stack
    ],
    corn: [
      { x: 200, y: 160 }, { x: 420, y: 140 }, { x: 640, y: 160 }, { x: 820, y: 220 },
      { x: 180, y: 420 }, { x: 380, y: 300 }, { x: 520, y: 500 }, { x: 700, y: 300 },
      { x: 860, y: 380 }, { x: 300, y: 520 },
    ],
    makeHazards() {
      return {
        pumpkins: [new Pumpkin(480, 260, 90, 60, BOUNDS), new Pumpkin(700, 480, -70, 80, BOUNDS)],
        pitchforks: [],
        ovens: [],
        knives: [],
      };
    },
  },
  {
    id: 2,
    name: 'The Barn',
    subtitle: 'Dark hay, sharp pitchforks — and Huck knows every corner.',
    sky: '#f7d774',
    ground: '#c98f4e',
    groundDark: '#b57a3e',
    farmerSpeed: 185,
    sight: 300,
    spawn: { x: 90, y: 140 },
    farmerSpawn: { x: 860, y: 500 },
    exit: { x: 880, y: 140 },
    exitLabel: 'DOOR TO THE KITCHEN',
    walls: [
      wall(240, 160, 22, 200), // hay wall
      wall(480, 380, 220, 22), // hay wall
      wall(700, 160, 22, 200), // hay wall
      wall(360, 240, 140, 22),
    ],
    corn: [
      { x: 160, y: 260 }, { x: 320, y: 480 }, { x: 420, y: 160 }, { x: 560, y: 300 },
      { x: 640, y: 500 }, { x: 780, y: 260 }, { x: 860, y: 420 }, { x: 200, y: 520 },
      { x: 480, y: 500 }, { x: 780, y: 480 },
    ],
    makeHazards() {
      return {
        pumpkins: [new Pumpkin(480, 300, 110, 0, BOUNDS)],
        pitchforks: [new Pitchfork(420, 480), new Pitchfork(640, 200), new Pitchfork(300, 420)],
        ovens: [],
        knives: [new CarvingKnife(560, 140, 560, 540, 130)],
      };
    },
  },
  {
    id: 3,
    name: 'The Kitchen',
    subtitle: 'The oven is on. The knife is out. Run, Pip, RUN!',
    sky: '#ffd9a0',
    ground: '#f2e3c9',
    groundDark: '#e0cba6',
    farmerSpeed: 205,
    sight: 340,
    spawn: { x: 90, y: 500 },
    farmerSpawn: { x: 480, y: 140 },
    exit: { x: 880, y: 500 },
    exitLabel: 'BACK DOOR — FREEDOM!',
    walls: [
      wall(240, 160, 200, 22), // kitchen counter
      wall(520, 300, 200, 22), // kitchen counter
      wall(120, 380, 22, 120), // pantry shelf
    ],
    corn: [
      { x: 180, y: 160 }, { x: 380, y: 260 }, { x: 600, y: 160 }, { x: 800, y: 240 },
      { x: 200, y: 420 }, { x: 420, y: 480 }, { x: 640, y: 420 }, { x: 840, y: 340 },
      { x: 520, y: 520 }, { x: 300, y: 300 },
    ],
    makeHazards() {
      return {
        pumpkins: [],
        pitchforks: [new Pitchfork(300, 480)],
        ovens: [new Oven(700, 120, 180, 70)],
        knives: [
          new CarvingKnife(480, 140, 480, 540, 170),
          new CarvingKnife(160, 300, 860, 300, 140),
        ],
      };
    },
  },
];

export function cornScore(stage) { return stage.corn.length; }
