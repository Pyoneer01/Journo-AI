import 'dotenv/config';

// expo will load this file instead of app.json when present
// it receives the existing config object which we spread and augment.
export default ({ config }) => ({
  ...config,
  extra: {
    ...config.extra,
    SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  },
});
