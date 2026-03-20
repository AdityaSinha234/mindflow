// lib/constants.ts
// Application constants and configuration

export const APP_CONFIG = {
  NAME: 'MINDFLOW OS',
  VERSION: '2.0',
  DESCRIPTION: 'Tactical Fitness Intelligence',
}

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  ONBOARDING: '/onboarding',
  HUD: '/hud',
  WORKOUTS: '/workouts',
  DIET: '/diet',
  ANALYTICS: '/analytics',
  LEADERBOARD: '/leaderboard',
  PROFILE: '/profile',
}

export const NAV_ITEMS = [
  { label: 'HUD', href: ROUTES.HUD, code: 'F1' },
  { label: 'DEPLOYMENT', href: ROUTES.WORKOUTS, code: 'F2' },
  { label: 'DIET INPUT', href: ROUTES.DIET, code: 'F3' },
  { label: 'LEADERBOARD', href: ROUTES.LEADERBOARD, code: 'F4' },
  { label: 'DATA CENTER', href: ROUTES.ANALYTICS, code: 'F5' },
] as const

export const DEFAULT_PROFILE = {
  target_calories: 2000,
  daily_budget: 500,
  cs_rank: 'BRONZE I',
}

export const COLORS = {
  PRIMARY: '#f97316', // Orange
  SECONDARY: '#3b82f6', // Blue
  SUCCESS: '#22c55e', // Green
  WARNING: '#a78bfa', // Purple
  INFO: '#06b6d4', // Cyan
  DARK_BG: '#0d0e10',
  CARD_BG: '#111316',
  BORDER: '#2a2c2f',
  TEXT_PRIMARY: '#e0e0e0',
  TEXT_MUTED: '#556070',
}

export const MESSAGES = {
  LOADING: 'LOADING SYSTEM...',
  ERROR_AUTH: 'Authentication failed. Please login again.',
  ERROR_DB: 'Database error. Please try again later.',
  ERROR_NETWORK: 'Network error. Please check your connection.',
  SUCCESS_SAVE: 'Data saved successfully!',
  SUCCESS_DELETE: 'Data deleted successfully!',
  CONFIRM_LOGOUT: 'Are you sure you want to logout?',
}

export const LOADING_STATES = {
  BOOTING: 'BOOTING TACTICAL SYSTEM...',
  LOADING_DATA: 'LOADING DATA...',
  SAVING: 'SAVING...',
  PROCESSING: 'PROCESSING...',
}

export const TABLE_NAMES = {
  USERS: 'users',
  WORKOUTS: 'workouts',
  DIET_LOGS: 'diet_logs',
  GHOST_OPERATIVES: 'ghost_operatives',
} as const
