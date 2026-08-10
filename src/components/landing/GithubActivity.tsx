import { useLang } from "@/lib/i18n";
import { motion } from "framer-motion";
import { Github, GitBranch, Star, Users, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

const USERNAME = "Vidson313";
const PROFILE_URL = `https://github.com/${USERNAME}`;
const WEEKS = 13;
const DAYS = WEEKS * 7;

type Repo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
};

type GithubData = {
  repos: number;
  stars: number;
  followers: number;
  recent: Repo[];
  /** One count per day, oldest first, length = DAYS. */
  days: number[];
};

/**
 * Buckets public events into a day-by-day grid. GitHub's unauthenticated REST
 * API only exposes roughly the last 90 days of events (the full contribution
 * graph needs an authenticated GraphQL call), so the grid is 13 weeks — the
 * honest span of what this data can actually show.
 */
function bucketByDay(events: Array<{ created_at: string }>): number[] {
  const days = new Array<number>(DAYS).fill(0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = today.getTime();

  for (const event of events) {
    const stamp = new Date(event.created_at);
    if (Number.isNaN(stamp.getTime())) continue;
    stamp.setHours(0, 0, 0, 0);
    const daysAgo = Math.round((end - stamp.getTime()) / 86_400_000);
    if (daysAgo < 0 || daysAgo >= DAYS) continue;
    days[DAYS - 1 - daysAgo] += 1;
  }
  return days;
}

/** Four shades so a busy day reads differently from a quiet one. */
function cellClass(count: number) {
  if (count === 0) return "bg-white/[0.05]";
  if (count === 1) return "bg-orange-500/30";
  if (count <= 3) return "bg-orange-500/55";
  if (count <= 6) return "bg-orange-500/80";
  return "bg-orange-400";
}

export default function GithubActivity() {
  const { t } = useLang();
  const [data, setData] = useState<GithubData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    // setState only ever runs from the async continuations below, never during
    // the effect body, so this stays clear of react-hooks/set-state-in-effect.
    async function load() {
      try {
        const [profileRes, reposRes, eventsRes] = await Promise.all([
          fetch(`https://api.github.com/users/${USERNAME}`, {
            signal: controller.signal,
          }),
          fetch(
            `https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=6`,
            { signal: controller.signal },
          ),
          fetch(
            `https://api.github.com/users/${USERNAME}/events/public?per_page=100`,
            { signal: controller.signal },
          ),
        ]);

        if (!profileRes.ok || !reposRes.ok) throw new Error("github_error");

        const profile = await profileRes.json();
        const repos: Repo[] = await reposRes.json();
        // Events are the first thing GitHub rate-limits; an empty grid is a
        // far better outcome than losing the whole section over it.
        const events = eventsRes.ok ? await eventsRes.json() : [];

        setData({
          repos: profile.public_repos ?? 0,
          followers: profile.followers ?? 0,
          stars: repos.reduce((sum, r) => sum + (r.stargazers_count ?? 0), 0),
          recent: repos.filter((r) => !!r.html_url).slice(0, 3),
          days: bucketByDay(Array.isArray(events) ? events : []),
        });
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return;
        setFailed(true);
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  const stats = [
    { icon: GitBranch, value: data?.repos, label: t("github.repos") },
    { icon: Star, value: data?.stars, label: t("github.stars") },
    { icon: Users, value: data?.followers, label: t("github.followers") },
  ];

  return (
    <section id="github" className="relative scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-orange-400">
              <Github className="size-3.5" />
              {t("github.badge")}
            </span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-5xl">
              {t("github.title")}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              {t("github.subtitle")}
            </p>
          </div>

          <a
            href={PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white backdrop-blur transition-all hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-200"
          >
            <Github className="size-4" />
            {t("github.viewProfile")}
          </a>
        </motion.div>

        {failed ? (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            custom={1}
            className="mt-12 rounded-2xl border border-white/10 bg-zinc-900/40 p-8 text-center"
          >
            <p className="text-sm font-medium text-white">
              {t("github.unavailableTitle")}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-500">
              {t("github.unavailableDesc")}
            </p>
          </motion.div>
        ) : (
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            custom={1}
            className="mt-12 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
          >
            {/* Heatmap */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/40 p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                {t("github.contributions")}
              </p>

              <div
                dir="ltr"
                className="mt-6 grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto"
              >
                {(data?.days ?? new Array<number>(DAYS).fill(0)).map(
                  (count, i) => (
                    <span
                      key={i}
                      className={`size-2.5 rounded-[3px] transition-colors ${
                        data ? cellClass(count) : "animate-pulse bg-white/[0.05]"
                      }`}
                    />
                  ),
                )}
              </div>

              <div
                dir="ltr"
                className="mt-5 flex items-center justify-end gap-1.5 text-[10px] text-zinc-600"
              >
                <span>{t("github.less")}</span>
                {[0, 1, 3, 6, 9].map((n) => (
                  <span
                    key={n}
                    className={`size-2.5 rounded-[3px] ${cellClass(n)}`}
                  />
                ))}
                <span>{t("github.more")}</span>
              </div>

              <div className="mt-7 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-1">
                    <stat.icon className="size-4 text-orange-400" />
                    <p className="text-xl font-bold text-white">
                      {stat.value ?? "—"}
                    </p>
                    <p className="text-[11px] leading-snug text-zinc-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent repos */}
            <div className="rounded-2xl border border-white/10 bg-zinc-900/40 p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                {t("github.recentTitle")}
              </p>

              <div className="mt-5 flex flex-col gap-3">
                {data
                  ? data.recent.map((repo) => (
                      <a
                        key={repo.id}
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group rounded-xl border border-white/10 p-4 transition-all hover:border-orange-500/30 hover:bg-white/[0.02]"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            dir="ltr"
                            className="truncate font-mono text-sm text-white"
                          >
                            {repo.name}
                          </span>
                          <ExternalLink className="ms-auto size-3.5 shrink-0 text-zinc-600 transition-colors group-hover:text-orange-400" />
                        </div>
                        {repo.description && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-500">
                            {repo.description}
                          </p>
                        )}
                        <div className="mt-3 flex items-center gap-3 text-[11px] text-zinc-600">
                          {repo.language && (
                            <span className="inline-flex items-center gap-1.5">
                              <span className="size-2 rounded-full bg-orange-400" />
                              {repo.language}
                            </span>
                          )}
                          {repo.stargazers_count > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <Star className="size-3" />
                              {repo.stargazers_count}
                            </span>
                          )}
                        </div>
                      </a>
                    ))
                  : [0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-24 animate-pulse rounded-xl border border-white/10 bg-white/[0.02]"
                      />
                    ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
