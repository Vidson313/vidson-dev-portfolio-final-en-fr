/**
 * English dictionary — the source of truth for the key set.
 *
 * The copy lives in three sibling modules (landing, pages, admin) so no single
 * file passes the project's 500-line limit. `Dict` is derived from the composed
 * object and `fa.ts` is typed as `Dict`, so a key added here without a Farsi
 * counterpart fails the typecheck.
 */
import { enAdmin } from "./en-admin";
import { enLanding } from "./en-landing";
import { enPages } from "./en-pages";

export const en = {
  ...enLanding,
  ...enPages,
  ...enAdmin,
};

export type Dict = typeof en;
