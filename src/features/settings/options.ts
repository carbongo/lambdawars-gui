import { Gamepad2, Keyboard, Mic, Monitor, Mouse, Volume2 } from 'lucide-react'
import type { Icon } from '../../components/ui/icon'

export type Value = string | number | boolean
type Choice = { value: Value; label: string }

type Base = { id: string; label: string; hint?: string; tech?: string; more?: boolean; requires?: string; restart?: boolean }

export type Row = Base &
  (
    | { kind: 'choice' | 'select'; options: Choice[] }
    | { kind: 'toggle' }
    | { kind: 'slider'; min: number; max: number; step: number; format?: (v: number) => string }
    | { kind: 'action'; action: string }
    | { kind: 'brightness' }
  )

export type TabId = 'graphics' | 'sound' | 'voice' | 'mouse' | 'keyboard' | 'gameplay'
export type SettingsTab = { id: TabId; label: string; icon: Icon; blurb: string; rows: Row[] }

const levels: Choice[] = [
  { value: 0, label: 'Low' },
  { value: 1, label: 'Medium' },
  { value: 2, label: 'High' },
]
const percent = (v: number) => `${Math.round(v)}%`

export const qualityPresets: Record<number, Record<string, Value>> = {
  0: { antialias: 0, filtering: 0, shader: 0, effect: 0, model: 0, pagedpool: 0, lighting: 'simple' },
  1: { antialias: 2, filtering: 1, shader: 1, effect: 1, model: 1, pagedpool: 1, lighting: 'simple' },
  2: { antialias: 4, filtering: 3, shader: 2, effect: 2, model: 2, pagedpool: 2, lighting: 'detailed' },
  3: { antialias: 8, filtering: 5, shader: 3, effect: 2, model: 2, pagedpool: 2, lighting: 'detailed' },
}

export const tabs: SettingsTab[] = [
  {
    id: 'graphics',
    label: 'Graphics',
    icon: Monitor,
    blurb: 'How the game looks and runs.',
    rows: [
      {
        id: 'quality',
        label: 'Quality',
        hint: 'Lower is smoother on older computers.',
        kind: 'choice',
        options: [
          { value: 0, label: 'Low' },
          { value: 1, label: 'Medium' },
          { value: 2, label: 'High' },
          { value: 3, label: 'Ultra' },
        ],
      },
      { id: 'recommended', label: 'Not sure?', hint: 'We pick what suits your computer.', kind: 'action', action: 'Choose for me' },
      {
        id: 'displaymode',
        label: 'Show the game',
        kind: 'choice',
        options: [
          { value: 'fullscreen', label: 'Full screen' },
          { value: 'noborder', label: 'Full window' },
          { value: 'windowed', label: 'In a window' },
        ],
      },
      {
        id: 'resolution',
        label: 'Screen size',
        hint: 'Bigger is sharper.',
        kind: 'select',
        options: [
          ['1024 × 768', '4:3'],
          ['1280 × 720', '16:9'],
          ['1440 × 900', '16:10'],
          ['1600 × 900', '16:9'],
          ['1680 × 1050', '16:10'],
          ['1920 × 1080', '16:9'],
          ['1920 × 1200', '16:10'],
          ['2560 × 1080', '21:9'],
          ['2560 × 1440', '16:9'],
          ['3440 × 1440', '21:9'],
          ['3840 × 1080', '32:9'],
          ['3840 × 2160', '16:9'],
          ['5120 × 1440', '32:9'],
        ].map(([v, shape]) => ({ value: v, label: `${v}  ·  ${shape}` })),
      },
      { id: 'gamma', label: 'Brightness', kind: 'brightness' },
      {
        id: 'aspect',
        label: 'Screen shape',
        hint: 'Follows the screen size you pick.',
        tech: 'Aspect ratio',
        more: true,
        kind: 'select',
        options: [
          { value: 0, label: '4:3' },
          { value: 1, label: '16:9' },
          { value: 2, label: '16:10' },
          { value: 3, label: '21:9 ultrawide' },
          { value: 4, label: '32:9 super ultrawide' },
        ],
      },
      {
        id: 'antialias',
        label: 'Smooth edges',
        hint: 'Removes jagged lines. MSAA samples each edge several times, CSAA adds cheaper samples on top. Costs the most on big screens.',
        tech: 'Anti-aliasing',
        more: true,
        kind: 'select',
        options: [
          { value: 0, label: 'Off' },
          { value: 2, label: '2× MSAA' },
          { value: 4, label: '4× MSAA' },
          { value: 8, label: '8× MSAA' },
          { value: 16, label: '16× CSAA' },
        ],
      },
      {
        id: 'filtering',
        label: 'Texture sharpness',
        hint: 'Keeps the ground crisp at a distance.',
        tech: 'Texture filtering',
        more: true,
        kind: 'select',
        options: ['Bilinear', 'Trilinear', 'Anisotropic 2×', 'Anisotropic 4×', 'Anisotropic 8×', 'Anisotropic 16×'].map((label, value) => ({ value, label })),
      },
      {
        id: 'vsync',
        label: 'Stop screen tearing',
        hint: 'Triple buffering keeps it smooth when the frame rate dips.',
        tech: 'V-Sync',
        more: true,
        kind: 'choice',
        options: [
          { value: 0, label: 'Off' },
          { value: 1, label: 'Double buffered' },
          { value: 2, label: 'Triple buffered' },
        ],
      },
      { id: 'shader', label: 'Surface detail', hint: 'Bumps, reflections and shine on surfaces.', tech: 'Shader detail', more: true, kind: 'select', options: [...levels, { value: 3, label: 'Very high' }] },
      { id: 'effect', label: 'Effects detail', hint: 'Smoke, sparks, scorch marks and debris.', tech: 'Effect detail', more: true, kind: 'select', options: levels },
      { id: 'model', label: 'Model detail', hint: 'How far away units keep their full detail.', tech: 'Model LOD', more: true, kind: 'select', options: levels },
      { id: 'pagedpool', label: 'Memory use', hint: 'Higher keeps more of the world ready.', tech: 'Paged pool memory', more: true, kind: 'select', options: levels },
      {
        id: 'lighting',
        label: 'Lighting',
        hint: 'Detailed lets every flare, fire and muzzle flash light the scene.',
        tech: 'Forward or deferred lighting',
        more: true,
        restart: true,
        kind: 'choice',
        options: [
          { value: 'simple', label: 'Simple (forward)' },
          { value: 'detailed', label: 'Detailed (deferred)' },
        ],
      },
      { id: 'filmgrain', label: 'Film grain', tech: 'Post-process noise', more: true, kind: 'slider', min: 0, max: 100, step: 5, format: percent },
      { id: 'multicore', label: 'Use every processor core', tech: 'Multicore rendering', more: true, kind: 'toggle' },
      { id: 'lockmouse', label: 'Keep the mouse in the window', hint: 'Handy with two screens.', more: true, kind: 'toggle' },
    ],
  },
  {
    id: 'sound',
    label: 'Sound',
    icon: Volume2,
    blurb: 'Volume, speakers and subtitles.',
    rows: [
      { id: 'volume', label: 'Game volume', kind: 'slider', min: 0, max: 100, step: 5, format: percent },
      { id: 'music', label: 'Music', kind: 'slider', min: 0, max: 100, step: 5, format: percent },
      {
        id: 'speakers',
        label: 'Listening on',
        kind: 'choice',
        options: [
          { value: 0, label: 'Headphones' },
          { value: 2, label: '2 speakers' },
          { value: 4, label: '4 speakers' },
          { value: 5, label: 'Surround 5.1' },
        ],
      },
      {
        id: 'captions',
        label: 'Subtitles',
        kind: 'choice',
        options: [
          { value: 'off', label: 'Off' },
          { value: 'subtitles', label: 'Speech' },
          { value: 'full', label: 'Speech and sounds' },
        ],
      },
      { id: 'ordersounds', label: 'Units answer your orders', more: true, kind: 'toggle' },
      { id: 'soundquality', label: 'Sound quality', tech: 'Mixing quality and sample rate', more: true, kind: 'choice', options: levels },
      {
        id: 'language',
        label: 'Language',
        more: true,
        restart: true,
        kind: 'select',
        options: ['English', 'Deutsch', 'Español', 'Français', 'Nederlands', 'Polski', 'Português', 'Русский', '中文'].map(v => ({ value: v, label: v })),
      },
    ],
  },
  {
    id: 'voice',
    label: 'Voice chat',
    icon: Mic,
    blurb: 'Talk to your team while you play.',
    rows: [
      { id: 'voice', label: 'Voice chat', kind: 'toggle' },
      {
        id: 'voicestyle',
        label: 'Talk',
        requires: 'voice',
        kind: 'choice',
        options: [
          { value: 'ptt', label: 'While holding a key' },
          { value: 'open', label: 'Whenever I speak' },
        ],
      },
      { id: 'testmicrophone', label: 'Microphone', hint: 'Speak and watch the bar move.', requires: 'voice', kind: 'action', action: 'Test' },
      { id: 'voicereceive', label: 'Others’ volume', requires: 'voice', kind: 'slider', min: 0, max: 100, step: 5, format: percent },
      { id: 'voicetransmit', label: 'My volume', requires: 'voice', more: true, kind: 'slider', min: 0, max: 100, step: 10, format: percent },
      {
        id: 'voicethreshold',
        label: 'Start talking at',
        tech: 'Voice activation threshold',
        hint: 'How loud you need to be before others hear you.',
        requires: 'voice',
        more: true,
        kind: 'slider',
        min: 100,
        max: 2000,
        step: 100,
        format: v => (v < 700 ? 'Whisper' : v < 1400 ? 'Normal' : 'Loud'),
      },
      { id: 'micboost', label: 'Boost a quiet microphone', tech: '+20 dB microphone boost', requires: 'voice', more: true, kind: 'toggle' },
    ],
  },
  {
    id: 'mouse',
    label: 'Mouse',
    icon: Mouse,
    blurb: 'Pointer speed and feel.',
    rows: [
      { id: 'sensitivity', label: 'Mouse speed', kind: 'slider', min: 1, max: 20, step: 0.5, format: v => v.toFixed(1) },
      { id: 'reversemouse', label: 'Invert up and down', kind: 'toggle' },
      { id: 'mousefilter', label: 'Smooth mouse movement', hint: 'Averages the last two frames, which adds a little delay.', tech: 'Mouse filter', more: true, kind: 'toggle' },
      { id: 'console', label: 'Developer console', hint: 'For typing commands. Opens with the ` key.', tech: 'Source developer console', more: true, kind: 'toggle' },
    ],
  },
  { id: 'keyboard', label: 'Keys', icon: Keyboard, blurb: 'Pick a key for every action.', rows: [] },
  {
    id: 'gameplay',
    label: 'Gameplay',
    icon: Gamepad2,
    blurb: 'Help, colours and what you see.',
    rows: [
      { id: 'instructor', label: 'Tips while playing', hint: 'Short pointers for new players.', kind: 'toggle' },
      {
        id: 'colorblind',
        label: 'Colour-blind friendly',
        kind: 'choice',
        options: [
          { value: 2, label: 'On' },
          { value: 1, label: 'Aiming only' },
          { value: 0, label: 'Off' },
        ],
      },
      {
        id: 'gore',
        label: 'Blood',
        kind: 'choice',
        options: [
          { value: 'high', label: 'Lots' },
          { value: 'low', label: 'A little' },
          { value: 'off', label: 'None' },
        ],
      },
      {
        id: 'customcontent',
        label: 'Players’ own sprays and sounds',
        tech: 'Custom content downloads',
        more: true,
        kind: 'choice',
        options: [
          { value: 'all', label: 'Show all' },
          { value: 'nosounds', label: 'No sounds' },
          { value: 'none', label: 'None' },
        ],
      },
      { id: 'freelook', label: 'Free camera look', hint: 'Look around with the mouse in first person.', more: true, kind: 'toggle' },
      { id: 'landiscovery', label: 'Show games on my home network', tech: 'LAN game discovery', more: true, kind: 'toggle' },
    ],
  },
]

export const defaults: Record<string, Value> = {
  quality: 2,
  ...qualityPresets[2],
  displaymode: 'fullscreen',
  resolution: '1920 × 1080',
  gamma: 2.2,
  aspect: 1,
  vsync: 1,
  filmgrain: 20,
  multicore: true,
  lockmouse: false,
  volume: 80,
  music: 60,
  speakers: 2,
  captions: 'off',
  ordersounds: true,
  soundquality: 2,
  language: 'English',
  voice: true,
  voicestyle: 'ptt',
  voicereceive: 80,
  voicetransmit: 80,
  voicethreshold: 800,
  micboost: false,
  sensitivity: 6,
  reversemouse: false,
  mousefilter: false,
  console: false,
  instructor: true,
  colorblind: 0,
  gore: 'high',
  customcontent: 'all',
  freelook: false,
  landiscovery: true,
}
