import { Toaster } from "@/components/ui/sonner";
import { RequireAdmin } from "@/components/RequireAdmin";
import { LanguageProvider, useLang } from "@/lib/i18n";
import { isFaPath } from "@/lib/seo/urls";
import { VlyToolbar } from "../vly-toolbar-readonly.tsx";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import React, { StrictMode, useEffect, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import "./index.css";

// Lazy load route components for better code splitting
const Landing = lazy(() => import("./pages/Landing.tsx"));
const About = lazy(() => import("./pages/About.tsx"));
const Projects = lazy(() => import("./pages/Projects.tsx"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail.tsx"));
const Blog = lazy(() => import("./pages/Blog.tsx"));
const BlogPost = lazy(() => import("./pages/BlogPost.tsx"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe.tsx"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminPosts = lazy(() => import("./pages/admin/AdminPosts"));
const AdminPostEditor = lazy(() => import("./pages/admin/AdminPostEditor"));
const AdminProjects = lazy(() => import("./pages/admin/AdminProjects"));
const AdminProjectEditor = lazy(
  () => import("./pages/admin/AdminProjectEditor"),
);
const AdminTestimonials = lazy(() => import("./pages/admin/AdminTestimonials"));
const AdminTestimonialEditor = lazy(
  () => import("./pages/admin/AdminTestimonialEditor"),
);
const AdminRequests = lazy(() => import("./pages/admin/AdminRequests"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

// Simple loading fallback for route transitions
function RouteLoading() {
  const { t } = useLang();
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-pulse text-muted-foreground">
        {t("a11y.loading")}
      </div>
    </div>
  );
}

/** First thing in the tab order: with the floating navbar, the footer columns
 *  and the section CTAs, a keyboard user otherwise has to tab through dozens of
 *  links to reach the page body. */
function SkipLink() {
  const { t } = useLang();
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-black"
    >
      {t("a11y.skipToContent")}
    </a>
  );
}

/**
 * Public routes are shared by both language trees. The admin area only exists
 * in the English tree: it is not localized, and its own language toggle is a
 * stored preference rather than a URL.
 */
function AppRoutes({ fa }: { fa: boolean }) {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/about" element={<About />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/projects/:slug" element={<ProjectDetail />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/unsubscribe" element={<Unsubscribe />} />
      {!fa && (
        <>
          {/* Decommissioned client portal routes redirected cleanly to prevent 404s */}
          <Route path="/auth" element={<Navigate to="/" replace />} />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="posts" element={<AdminPosts />} />
            <Route path="posts/new" element={<AdminPostEditor />} />
            <Route path="posts/:id/edit" element={<AdminPostEditor />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="projects/new" element={<AdminProjectEditor />} />
            <Route
              path="projects/:id/edit"
              element={<AdminProjectEditor />}
            />
            <Route path="testimonials" element={<AdminTestimonials />} />
            <Route path="testimonials/new" element={<AdminTestimonialEditor />} />
            <Route
              path="testimonials/:id/edit"
              element={<AdminTestimonialEditor />}
            />
            <Route path="requests" element={<AdminRequests />} />
          </Route>
        </>
      )}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

/**
 * English lives at the site root; Persian is a real /fa tree. The router strips
 * the basename, so page components always see logical paths ("/about") while
 * the address bar, canonical URLs and hreflang show the localized address.
 */
const faTree = isFaPath(window.location.pathname);

/** Silent error boundary — if VlyToolbar crashes it renders nothing instead of
 *  crashing the whole app (e.g. hook errors in WebContainer environment). */
class ToolbarErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: Error) {
    console.warn("[VlyToolbar] Caught error, toolbar disabled:", err.message);
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

/** Hard guard so runtime errors never leave the preview as a blank page. */
class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string; stack: string }
> {
  state = { hasError: false, message: "", stack: "" };
  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error.message || "Unknown runtime error",
      stack: error.stack || "",
    };
  }
  componentDidCatch(err: Error) {
    console.error("[WebContainer preview] Root crash:", err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
          <div className="max-w-lg text-center">
            <p className="text-sm font-semibold">Preview runtime error</p>
            <p className="mt-2 text-xs text-muted-foreground break-words">
              {this.state.message}
            </p>
            {this.state.stack && (
              <pre className="mt-3 text-left text-[10px] leading-4 text-muted-foreground/80 max-h-40 overflow-auto rounded border border-border/60 p-2">
                {this.state.stack}
              </pre>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const convexUrl =
  (import.meta.env.VITE_CONVEX_URL as string | undefined) ||
  "https://dummy.convex.cloud";
const convex = new ConvexReactClient(convexUrl);

function RouteSyncer() {
  const location = useLocation();
  useEffect(() => {
    window.parent.postMessage(
      { type: "iframe-route-change", path: location.pathname },
      "*",
    );
  }, [location.pathname]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data?.type === "navigate") {
        if (event.data.direction === "back") window.history.back();
        if (event.data.direction === "forward") window.history.forward();
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return null;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RootErrorBoundary>
      {/* Freebuff's editing toolbar is a preview-only affordance: it inspects
          React internals and talks to the parent iframe, neither of which
          exists on the standalone production site. */}
      {import.meta.env.DEV && (
        <ToolbarErrorBoundary>
          <VlyToolbar />
        </ToolbarErrorBoundary>
      )}
      <ConvexAuthProvider client={convex}>
        <BrowserRouter basename={faTree ? "/fa" : undefined}>
          <LanguageProvider treeLang={faTree ? "fa" : "en"}>
            <RouteSyncer />
            <SkipLink />
            <Suspense fallback={<RouteLoading />}>
              <AppRoutes fa={faTree} />
            </Suspense>
            <Toaster />
          </LanguageProvider>
        </BrowserRouter>
      </ConvexAuthProvider>
    </RootErrorBoundary>
  </StrictMode>,
);
