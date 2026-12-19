export const env = {
  beURL: import.meta.env.VITE_BE_URL,
  clerkPublishableKey: import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
  ffRacuniV2: import.meta.env.VITE_FF_RACUNI_V2 === "true",
  ffHierarchyPicker: import.meta.env.VITE_FF_HIERARCHY_PICKER === "true",
};
