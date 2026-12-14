import posthog from "posthog-js";

posthog.init(import.meta.env.VITE_POSTHOG_API_KEY, {
    api_host: import.meta.env.VITE_POSTHOG_HOST,
    autocapture: false,
    disable_session_recording: true,
    capture_pageview: true,
    person_profiles: "identified_only"
});

export default posthog;git add src/analytics.ts