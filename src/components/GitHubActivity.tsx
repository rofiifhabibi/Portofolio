"use client";

import { useEffect, useMemo, useState } from "react";
import { GITHUB_USERNAME } from "@/data/portfolio";
import { AsciiScrambleText } from "./AsciiScrambleText";
import { CardCmatrixOverlay } from "./CardCmatrixOverlay";

interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
}

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
}

interface GitHubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
  payload?: {
    ref?: string;
    ref_type?: string;
    action?: string;
    size?: number;
    commits?: Array<{ message: string; sha: string }>;
    pull_request?: { title?: string; number?: number };
    issue?: { title?: string; number?: number };
  };
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface CachedPayload {
  timestamp: number;
  user: GitHubUser | null;
  repos: GitHubRepo[];
  events: GitHubEvent[];
  contributions: ContributionDay[];
  totalContributions: number | null;
}

const CACHE_TTL_MS = 10 * 60 * 1000;

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-[#141917]",
  1: "bg-[#132e22]",
  2: "bg-[#1b4935]",
  3: "bg-[#266e4f]",
  4: "bg-[#3ecf8e]",
};

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "just now";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function describeEvent(ev: GitHubEvent): { tag: string; detail: string } {
  const p = ev.payload;
  switch (ev.type) {
    case "PushEvent": {
      const count = p?.size ?? p?.commits?.length ?? 1;
      const msg = p?.commits?.[0]?.message?.split("\n")[0];
      return {
        tag: "PUSH",
        detail: msg ? `${count} commit${count > 1 ? "s" : ""} · ${msg}` : `Pushed ${count} commit${count > 1 ? "s" : ""}`,
      };
    }
    case "CreateEvent":
      return {
        tag: "CREATE",
        detail: `Created ${p?.ref_type ?? "repository"}${p?.ref ? ` (${p.ref})` : ""}`,
      };
    case "PullRequestEvent":
      return {
        tag: "PR",
        detail: `${p?.action ?? "updated"} #${p?.pull_request?.number ?? ""} ${p?.pull_request?.title ?? ""}`.trim(),
      };
    case "IssuesEvent":
      return {
        tag: "ISSUE",
        detail: `${p?.action ?? "updated"} #${p?.issue?.number ?? ""} ${p?.issue?.title ?? ""}`.trim(),
      };
    case "WatchEvent":
      return { tag: "STAR", detail: "Starred repository" };
    case "ForkEvent":
      return { tag: "FORK", detail: "Forked repository" };
    case "ReleaseEvent":
      return { tag: "RELEASE", detail: `${p?.action ?? "published"} a release` };
    default:
      return {
        tag: ev.type.replace("Event", "").toUpperCase(),
        detail: "Public activity",
      };
  }
}

export function GitHubActivity() {
  const [data, setData] = useState<CachedPayload | null>(null);
  const [status, setStatus] = useState<"loading" | "live" | "cached" | "error">("loading");
  const [errorHint, setErrorHint] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const cacheKey = `gh_activity_${GITHUB_USERNAME}_v1`;

    async function load() {
      await Promise.resolve();
      if (!active) return;

      try {
        const raw = sessionStorage.getItem(cacheKey);
        if (raw) {
          const parsed = JSON.parse(raw) as CachedPayload;
          if (Date.now() - parsed.timestamp < CACHE_TTL_MS && parsed.user) {
            setData(parsed);
            setStatus("cached");
            return;
          }
        }
      } catch {
        // Ignore storage errors (e.g., private mode)
      }

      try {
        const [userRes, eventsRes, reposRes, contribRes] = await Promise.allSettled([
          fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}`),
          fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/events/public?per_page=6`),
          fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=4`),
          fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(GITHUB_USERNAME)}?y=last`),
        ]);

        if (!active) return;

        let user: GitHubUser | null = null;
        if (userRes.status === "fulfilled" && userRes.value.ok) {
          user = (await userRes.value.json()) as GitHubUser;
        } else if (userRes.status === "fulfilled" && userRes.value.status === 404) {
          setStatus("error");
          setErrorHint(`User "@${GITHUB_USERNAME}" tidak ditemukan di GitHub.`);
          return;
        } else if (userRes.status === "fulfilled" && userRes.value.status === 403) {
          setStatus("error");
          setErrorHint("GitHub API rate limit tercapai (60 req/jam). Coba lagi beberapa saat.");
          return;
        }

        const events: GitHubEvent[] =
          eventsRes.status === "fulfilled" && eventsRes.value.ok
            ? ((await eventsRes.value.json()) as GitHubEvent[])
            : [];

        const repos: GitHubRepo[] =
          reposRes.status === "fulfilled" && reposRes.value.ok
            ? ((await reposRes.value.json()) as GitHubRepo[])
            : [];

        let contributions: ContributionDay[] = [];
        let totalContributions: number | null = null;
        if (contribRes.status === "fulfilled" && contribRes.value.ok) {
          const json = (await contribRes.value.json()) as {
            total?: { lastYear?: number };
            contributions?: ContributionDay[];
          };
          contributions = json.contributions ?? [];
          totalContributions = json.total?.lastYear ?? null;
        }

        if (!user && events.length === 0 && repos.length === 0) {
          setStatus("error");
          setErrorHint("Gagal mengambil data publik GitHub.");
          return;
        }

        const payload: CachedPayload = {
          timestamp: Date.now(),
          user,
          repos,
          events,
          contributions,
          totalContributions,
        };

        setData(payload);
        setStatus("live");

        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(payload));
        } catch {
          // Ignore storage quota errors
        }
      } catch {
        if (!active) return;
        setStatus("error");
        setErrorHint("Tidak dapat terhubung ke GitHub API.");
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  // Group contributions into 7-day week columns (last 52 weeks max)
  const weeks = useMemo(() => {
    const days = data?.contributions ?? [];
    if (days.length === 0) return [];
    const recent = days.slice(-364);
    const cols: ContributionDay[][] = [];
    for (let i = 0; i < recent.length; i += 7) {
      cols.push(recent.slice(i, i + 7));
    }
    return cols;
  }, [data?.contributions]);

  const profileUrl = data?.user?.html_url ?? `https://github.com/${GITHUB_USERNAME}`;

  return (
    <section
      id="github"
      className="relative w-full border-b border-rule py-16 sm:py-20"
    >
      <div className="w-full px-5 sm:px-10">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
          <div>
            <p className="mb-1.5 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
              Open Source · GitHub
            </p>
            <h2 className="text-3xl tracking-tight text-ink sm:text-4xl">
              <span className="font-display font-normal tracking-wide">
                <AsciiScrambleText text="GitHub " />
              </span>
              <span className="font-emotiq font-normal tracking-wide text-accent">
                <AsciiScrambleText text="Activity" />
              </span>
            </h2>
          </div>

          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md border border-rule bg-paper px-4 py-2 font-mono text-xs text-ink transition-colors hover:border-accent hover:text-accent"
          >
            @{GITHUB_USERNAME} -&gt;
          </a>
        </div>

        {/* Error / Unconfigured State */}
        {status === "error" && (
          <div className="rounded-lg bg-surface/70 p-6 font-mono text-xs text-muted">
            <p className="text-ink">{errorHint}</p>
            <p className="mt-2">
              Hubungkan akun GitHub dengan mengatur{" "}
              <span className="text-accent">NEXT_PUBLIC_GITHUB_USERNAME</span> di{" "}
              <span className="text-ink">.env.local</span> atau ubah{" "}
              <span className="text-accent">GITHUB_USERNAME</span> di{" "}
              <span className="text-ink">src/data/portfolio.ts</span>.
            </p>
          </div>
        )}

        {/* Loading Skeleton */}
        {status === "loading" && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="h-24 animate-pulse rounded-lg bg-surface/60 md:col-span-12" />
            <div className="h-44 animate-pulse rounded-lg bg-surface/60 md:col-span-7" />
            <div className="h-44 animate-pulse rounded-lg bg-surface/60 md:col-span-5" />
          </div>
        )}

        {/* Loaded Content */}
        {data && status !== "error" && (
          <div className="space-y-6">
            {/* Top Metrics Strip */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg border border-rule bg-surface/70 p-4">
                <p className="font-mono text-[10px] tracking-widest text-muted uppercase">
                  Contributions (1Y)
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-accent tabular-nums">
                  {data.totalContributions !== null ? data.totalContributions : "—"}
                </p>
              </div>
              <div className="rounded-lg border border-rule bg-surface/70 p-4">
                <p className="font-mono text-[10px] tracking-widest text-muted uppercase">
                  Public Repos
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-ink tabular-nums">
                  {data.user?.public_repos ?? "—"}
                </p>
              </div>
              <div className="rounded-lg border border-rule bg-surface/70 p-4">
                <p className="font-mono text-[10px] tracking-widest text-muted uppercase">
                  Followers
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-ink tabular-nums">
                  {data.user?.followers ?? "—"}
                </p>
              </div>
              <div className="rounded-lg border border-rule bg-surface/70 p-4">
                <p className="font-mono text-[10px] tracking-widest text-muted uppercase">
                  Latest Activity
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-ink tabular-nums">
                  {data.events[0] ? formatRelativeTime(data.events[0].created_at) : "—"}
                </p>
              </div>
            </div>

            {/* Contribution Heatmap */}
            {weeks.length > 0 && (
              <div className="rounded-lg border border-rule bg-surface/65 p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] tracking-widest text-muted uppercase">
                    Contribution Calendar · Last 12 Months
                  </p>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
                    <span>Less</span>
                    {([0, 1, 2, 3, 4] as const).map((lvl) => (
                      <span
                        key={lvl}
                        className={`inline-block h-2.5 w-2.5 rounded-[2px] ${LEVEL_CLASSES[lvl]}`}
                      />
                    ))}
                    <span>More</span>
                  </div>
                </div>
                <div className="overflow-x-auto pb-1">
                  <div className="inline-flex gap-[3px]">
                    {weeks.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-[3px]">
                        {week.map((day) => (
                          <span
                            key={day.date}
                            title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
                            className={`h-[11px] w-[11px] rounded-[2px] transition-opacity hover:opacity-80 ${LEVEL_CLASSES[day.level]}`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Events + Recently Updated Repos */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Recent Activity Feed */}
              <div className="rounded-lg border border-rule bg-surface/70 p-6 lg:col-span-7">
                <p className="mb-4 font-mono text-[10px] tracking-widest text-accent uppercase">
                  Recent Activity
                </p>
                {data.events.length === 0 ? (
                  <p className="font-mono text-xs text-muted">
                    Belum ada aktivitas publik terbaru.
                  </p>
                ) : (
                  <ul className="divide-y divide-rule/60">
                    {data.events.map((ev) => {
                      const info = describeEvent(ev);
                      return (
                        <li
                          key={ev.id}
                          className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2.5">
                              <span className="shrink-0 rounded bg-paper px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent">
                                {info.tag}
                              </span>
                              <a
                                href={`https://github.com/${ev.repo.name}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="truncate font-mono text-xs font-medium text-ink hover:text-accent"
                              >
                                {ev.repo.name}
                              </a>
                            </div>
                            <p className="mt-1 truncate text-xs text-muted">
                              {info.detail}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">
                            {formatRelativeTime(ev.created_at)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Recently Updated Repositories */}
              <div className="rounded-lg border border-rule bg-surface/70 p-6 lg:col-span-5">
                <p className="mb-4 font-mono text-[10px] tracking-widest text-accent uppercase">
                  Repositories
                </p>
                {data.repos.length === 0 ? (
                  <p className="font-mono text-xs text-muted">
                    Tidak ada repositori publik yang ditemukan.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.repos.map((repo) => (
                      <a
                        key={repo.id}
                        href={repo.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative block overflow-hidden rounded-md border border-rule bg-paper/70 p-3.5 transition-colors hover:border-accent/50 hover:bg-[#151a18]"
                      >
                        <CardCmatrixOverlay />
                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-xs font-semibold text-ink group-hover:text-accent">
                            {repo.name}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-muted tabular-nums">
                            ★ {repo.stargazers_count}
                          </span>
                        </div>
                        {repo.description && (
                          <p className="relative z-10 mt-1 line-clamp-2 text-xs text-muted">
                            {repo.description}
                          </p>
                        )}
                        <div className="relative z-10 mt-2 flex items-center justify-between font-mono text-[10px] text-muted">
                          <span>{repo.language ?? "Misc"}</span>
                          <span>Updated {formatRelativeTime(repo.updated_at)}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
