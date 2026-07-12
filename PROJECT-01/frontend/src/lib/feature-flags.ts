/**
 * Feature flags system for ResumeForge.
 * Allows gradual rollout of new features.
 */

const FEATURE_FLAGS = {
  // AI Features
  AI_COPILOT: true,
  AI_RESUME_COMPARE: true,
  AI_SKILL_GAP_ADVANCED: true,
  AI_INTERVIEW_SIMULATOR: false,
  AI_CAREER_ROADMAP: true,

  // Resume Builder
  RESUME_VERSION_HISTORY: true,
  RESUME_COLLABORATIVE_EDIT: false,
  RESUME_LIVE_ATS_SCORING: true,

  // Portfolio
  PORTFOLIO_CUSTOM_DOMAIN: false,
  PORTFOLIO_ANALYTICS: true,

  // Job Tracker
  JOB_APPLICATION_INSIGHTS: true,
  JOB_SALARY_DATA: false,

  // Integrations
  GITHUB_INTEGRATION: true,
  LINKEDIN_IMPORT: true,

  // UI/UX
  DARK_MODE: true,
  ONBOARDING_WIZARD: true,
  KEYBOARD_SHORTCUTS: false,

  // Experimental
  RESUME_ROAST: true,
  BATTLE_MODE: true,
} as const

export type FeatureFlag = keyof typeof FEATURE_FLAGS

/**
 * Check if a feature flag is enabled.
 */
export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return FEATURE_FLAGS[flag] ?? false
}

/**
 * Get all enabled feature flags.
 */
export function getEnabledFeatures(): FeatureFlag[] {
  return (Object.keys(FEATURE_FLAGS) as FeatureFlag[]).filter(
    (flag) => FEATURE_FLAGS[flag]
  )
}

/**
 * Get all disabled feature flags.
 */
export function getDisabledFeatures(): FeatureFlag[] {
  return (Object.keys(FEATURE_FLAGS) as FeatureFlag[]).filter(
    (flag) => !FEATURE_FLAGS[flag]
  )
}

/**
 * React hook for feature flags.
 */
export function useFeatureFlag(flag: FeatureFlag): boolean {
  return isFeatureEnabled(flag)
}

/**
 * React hook for multiple feature flags.
 */
export function useFeatureFlags(flags: FeatureFlag[]): Record<FeatureFlag, boolean> {
  return flags.reduce(
    (acc, flag) => ({
      ...acc,
      [flag]: isFeatureEnabled(flag),
    }),
    {} as Record<FeatureFlag, boolean>
  )
}
