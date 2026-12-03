// Expo replaces this public variable in the client bundle at build time.
declare const process: {
  readonly env: { readonly EXPO_PUBLIC_CAT_API_KEY?: string };
};
