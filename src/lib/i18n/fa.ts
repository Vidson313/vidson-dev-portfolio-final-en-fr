import type { Dict } from "./en";
import { faAdmin } from "./fa-admin";
import { faLanding } from "./fa-landing";
import { faPages } from "./fa-pages";

/**
 * Farsi dictionary, composed from the same three parts as `en`. The `Dict`
 * annotation is the final guard: every English key has to be present here.
 */
export const fa: Dict = {
  ...faLanding,
  ...faPages,
  ...faAdmin,
};
