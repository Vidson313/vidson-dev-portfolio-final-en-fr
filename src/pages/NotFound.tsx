import { motion } from "framer-motion";
import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex min-h-screen flex-col bg-black"
    >
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="relative text-center">
          <div className="bg-glow-brand absolute left-1/2 top-1/2 h-72 w-96 -translate-x-1/2 -translate-y-1/2" />
          <div className="relative">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-orange-400">
              404 / route_not_found
            </p>
            <h1 className="mt-4 text-7xl font-extrabold tracking-tight text-white sm:text-8xl">
              4<span className="text-orange-500">0</span>4
            </h1>
            <p className="mt-4 text-lg text-zinc-400">
              This page drifted off the grid.
            </p>
            <Link
              to="/"
              className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black shadow-lg shadow-white/10 transition-all hover:-translate-y-0.5"
            >
              <ArrowLeft className="size-4" />
              Back to home
            </Link>
            <Link
              to="/dashboard"
              className="mt-8 ml-3 inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-6 text-sm font-medium text-white transition-all hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-200"
            >
              <Compass className="size-4" />
              Client Portal
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
