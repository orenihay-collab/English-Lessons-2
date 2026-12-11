/**
 * ENGLISH ADVENTURE — Centralized Design Tokens (PRD 2.0 §15)
 * Single source of truth for Colors, Typography, Spacing, Radii, Shadows,
 * Elevation, Motion, Sound IDs, Z-Index, Breakpoints, RTL Rules & Interaction States.
 */

export const DESIGN_TOKENS = {
  colors: {
    primary: '#1B1F4B', // Deep Indigo
    secondary: '#2563EB', // Electric Blue
    adventure: '#0D9488', // Adventure Turquoise
    success: '#059669', // Fresh Emerald
    reward: '#D97706', // Warm Gold
    energy: '#EA580C', // Coral
    warning: '#F59E0B', // Soft Amber
    background: {
      midnightNavy: '#0A1026',
      surface: '#131B3A',
      elevated: '#1B254B',
      softSky: '#F1F5F9',
    },
    learningSurface: {
      warmWhite: '#FAF9F6',
      card: '#FFFFFF',
      subtle: '#F4F1EA',
      border: '#E2E8F0',
      ink: '#0F172A',
      inkMuted: '#475569',
    },
  },
  typography: {
    hebrewFont: "'Rubik', system-ui, sans-serif",
    englishFont: "'Plus Jakarta Sans', 'Rubik', system-ui, sans-serif",
    metricFont: "'JetBrains Mono', ui-monospace, monospace",
    scale: {
      hero: 'clamp(2rem, 3.8vw, 3.25rem)',
      section: 'clamp(1.375rem, 2.2vw, 2rem)',
      wordDisplay: 'clamp(2.25rem, 4.5vw, 3.75rem)',
      body: '1rem',
      meta: '0.8125rem',
    },
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    xxl: '3rem',
  },
  radius: {
    sm: '0.5rem',
    md: '0.875rem',
    lg: '1.25rem',
    xl: '1.75rem',
    full: '9999px',
  },
  shadows: {
    card: '0 10px 30px -10px rgba(10, 16, 38, 0.45)',
    learningCard: '0 12px 32px -12px rgba(15, 23, 42, 0.14)',
    floating: '0 22px 48px -12px rgba(10, 16, 38, 0.6)',
    dragging: '0 24px 44px -8px rgba(37, 99, 235, 0.35)',
    tactileButton: '0 4px 0 0 rgba(10, 16, 38, 0.35)',
  },
  elevation: {
    background: 0,
    environment: 10,
    interactive: 20,
    foreground: 30,
    floating: 40,
    modal: 50,
    toast: 60,
  },
  motion: {
    duration: {
      micro: 160,
      ui: 240,
      character: 420,
      scene: 650,
      celebration: 1400,
    },
    easing: {
      natural: [0.16, 1, 0.3, 1] as const,
      spring: { type: 'spring' as const, stiffness: 360, damping: 28 },
      gentle: { type: 'spring' as const, stiffness: 220, damping: 26 },
    },
  },
  soundIds: {
    UI_HOVER: 'ui_hover',
    UI_CLICK: 'ui_click',
    UI_OPEN: 'ui_open',
    UI_CLOSE: 'ui_close',
    DRAG_PICKUP: 'drag_pickup',
    DRAG_HOVER: 'drag_hover',
    DRAG_DROP: 'drag_drop',
    ANSWER_CORRECT: 'answer_correct',
    ANSWER_WRONG: 'answer_wrong',
    HINT: 'hint',
    WORD_REVEAL: 'word_reveal',
    LESSON_COMPLETE: 'lesson_complete',
    ACHIEVEMENT: 'achievement',
    WORLD_UNLOCK: 'world_unlock',
    TRANSITION: 'transition',
    NOTIFICATION: 'notification',
  } as const,
  breakpoints: {
    mobile: 640,
    tablet: 1024,
    desktop: 1440,
    uhd4k: 2560,
  },
  rtlRules: {
    interfaceDir: 'rtl' as const,
    englishDir: 'ltr' as const,
    isolateEnglish: true,
  },
  interactionStates: [
    'idle',
    'hover',
    'selected',
    'dragging',
    'dropped',
    'success',
    'retry',
  ] as const,
  mediaPaths: {
    worldMap: '/src/assets/images/world_adventure_map_1796486628807.jpg',
    avatarAlon: '/src/assets/images/avatar_alon_1796486628766.jpg',
    avatarEitan: '/src/assets/images/avatar_eitan_1796486632324.jpg',
    companionNavi: '/src/assets/images/companion_owl_navi_1796486632849.jpg',
    sceneFoodCity: '/src/assets/images/scene_food_city_1796486633085.jpg',
    sceneAnimalKingdom: '/src/assets/images/scene_animal_kingdom_1796486633441.jpg',
  },
} as const;

export type SoundId = (typeof DESIGN_TOKENS.soundIds)[keyof typeof DESIGN_TOKENS.soundIds];
