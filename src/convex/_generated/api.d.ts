/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as adminEmail from "../adminEmail.js";
import type * as adminFiles from "../adminFiles.js";
import type * as adminPosts from "../adminPosts.js";
import type * as adminProjects from "../adminProjects.js";
import type * as adminRequests from "../adminRequests.js";
import type * as adminStats from "../adminStats.js";
import type * as adminTestimonials from "../adminTestimonials.js";
import type * as auth from "../auth.js";
import type * as auth_emailOtp from "../auth/emailOtp.js";
import type * as consultations from "../consultations.js";
import type * as emailLogs from "../emailLogs.js";
import type * as http from "../http.js";
import type * as inquiries from "../inquiries.js";
import type * as loginLockout from "../loginLockout.js";
import type * as posts from "../posts.js";
import type * as projects from "../projects.js";
import type * as rateLimit from "../rateLimit.js";
import type * as recaptcha from "../recaptcha.js";
import type * as seedProjects from "../seedProjects.js";
import type * as subscribers from "../subscribers.js";
import type * as testimonials from "../testimonials.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  adminEmail: typeof adminEmail;
  adminFiles: typeof adminFiles;
  adminPosts: typeof adminPosts;
  adminProjects: typeof adminProjects;
  adminRequests: typeof adminRequests;
  adminStats: typeof adminStats;
  adminTestimonials: typeof adminTestimonials;
  auth: typeof auth;
  "auth/emailOtp": typeof auth_emailOtp;
  consultations: typeof consultations;
  emailLogs: typeof emailLogs;
  http: typeof http;
  inquiries: typeof inquiries;
  loginLockout: typeof loginLockout;
  posts: typeof posts;
  projects: typeof projects;
  rateLimit: typeof rateLimit;
  recaptcha: typeof recaptcha;
  seedProjects: typeof seedProjects;
  subscribers: typeof subscribers;
  testimonials: typeof testimonials;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
