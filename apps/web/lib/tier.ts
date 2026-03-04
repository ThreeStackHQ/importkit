export const TIER_LIMITS = {
  free: { sessionsPerMonth: 3, rowsPerSession: 1000 },
  pro: { sessionsPerMonth: 50, rowsPerSession: 100000 },
  business: { sessionsPerMonth: Infinity, rowsPerSession: Infinity },
} as const;

export type Tier = keyof typeof TIER_LIMITS;
