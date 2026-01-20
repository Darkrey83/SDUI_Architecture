import PostHog from 'posthog-react-native'

export const posthogAsync = new PostHog('phc_EAIvLMPFX3kAncLm3JruYsndXxybPNkszy49S2jLW41', {
  // PostHog API host (https://app.posthog.com by default)
  host: 'https://app.posthog.com',
  flushAt: 20,
  flushInterval: 10000
}
)

