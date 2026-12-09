import { marked } from 'marked';
import { SITE_CONFIG, type Lang } from '../i18n/translations';
import {
  COLLABORATION_REPOS,
  findCollaborationConfig,
  type CollaborationRepoConfig,
} from '../config/collaborations';

export const GITHUB_USERNAME = SITE_CONFIG.githubUsername;
const GITHUB_API_BASE = 'https://api.github.com';

/** Vercel Edge Cache header: 2 minutes fresh, 1 minute stale-while-revalidate */
export const EDGE_CACHE_HEADER =
  'public, max-age=0, s-maxage=120, stale-while-revalidate=60';

/** Short cache header used if GitHub API was temporarily rate-limited/degraded */
export const DEGRADED_CACHE_HEADER = 'public, max-age=0, s-maxage=15';

export function getCacheControlHeader(isDegraded: boolean): string {
  return isDegraded ? DEGRADED_CACHE_HEADER : EDGE_CACHE_HEADER;
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  isFallback?: boolean;
}

export interface GitHubRepoOwner {
  login: string;
  avatar_url: string;
  html_url: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  homepage: string | null;
  size: number;
  stargazers_count: number;
  watchers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  topics: string[];
  default_branch: string;
  archived: boolean;
  owner: GitHubRepoOwner;
  license: {
    key: string;
    name: string;
    spdx_id: string;
  } | null;
  /** Present when loaded from COLLABORATION_REPOS */
  isCollaboration?: boolean;
  collabRole?: CollaborationRepoConfig['role'];
  /** True if built from local config fallback due to GitHub API rate limit */
  isFallback?: boolean;
}

export interface GitHubContentItem {
  name: string;
  path: string;
  type: 'file' | 'dir' | 'symlink' | 'submodule';
  size: number;
  html_url: string;
}

export interface GitHubContributor {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}

export interface LanguageStat {
  name: string;
  bytes: number;
  percentage: number;
  color: string;
}

export interface RepoDetailBundle {
  repo: GitHubRepo | null;
  languages: LanguageStat[];
  readmeHtml: string | null;
  files: GitHubContentItem[];
  contributors: GitHubContributor[];
  isCollaboration: boolean;
  collabRole?: CollaborationRepoConfig['role'];
  rateLimited: boolean;
}

export const LANGUAGE_COLORS: Record<string, string> = {
  Python: '#3572A5',
  'Jupyter Notebook': '#DA5B0B',
  R: '#198CE7',
  SQL: '#E38C00',
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  HTML: '#E34C26',
  CSS: '#563D7C',
  Astro: '#FF5A03',
  Shell: '#89E051',
  'C++': '#F34B7D',
  C: '#555555',
  Java: '#B07219',
  Go: '#00ADD8',
  Rust: '#DEA584',
  Vue: '#41B883',
  PHP: '#4F5D95',
  Dart: '#00B4AB',
  Kotlin: '#A97BFF',
  Markdown: '#083FA1',
};

export function getLanguageColor(language: string | null | undefined): string {
  if (!language) return '#71717A';
  return LANGUAGE_COLORS[language] ?? '#0038FF';
}

export function getProjectDetailPath(
  lang: Lang,
  repo: Pick<GitHubRepo, 'name' | 'owner' | 'isCollaboration'>
): string {
  const ownerLogin = repo.owner?.login || GITHUB_USERNAME;
  const isPersonal =
    !repo.isCollaboration &&
    ownerLogin.toLowerCase() === GITHUB_USERNAME.toLowerCase();

  if (isPersonal) {
    return `/${lang}/projects/${encodeURIComponent(repo.name)}`;
  }
  return `/${lang}/projects/${encodeURIComponent(ownerLogin)}/${encodeURIComponent(repo.name)}`;
}

// In-memory TTL cache with stale-if-error fallback (fresh cache bypassed in local dev for instant updates)
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const MEMORY_CACHE = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL_MS = 1000 * 60; // 1 minute fresh window in production

function getFreshCached<T>(key: string): T | null {
  if (import.meta.env.DEV) return null;
  const entry = MEMORY_CACHE.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    // Keep stale entry in map so it can serve as stale-if-error fallback if GitHub rate-limits
    return null;
  }
  return entry.data as T;
}

function getStaleCached<T>(key: string): T | null {
  const entry = MEMORY_CACHE.get(key);
  return entry ? (entry.data as T) : null;
}

function setCached<T>(key: string, data: T): void {
  MEMORY_CACHE.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

function getHeaders(): HeadersInit {
  const procEnv = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  const token = import.meta.env.GITHUB_TOKEN || procEnv?.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'zefanya-portfolio-astro',
  };
  if (token && token.trim().length > 0) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

async function githubFetch<T>(
  endpoint: string,
  cacheKey: string
): Promise<{ data: T | null; status: number; rateLimited: boolean }> {
  const cached = getFreshCached<T>(cacheKey);
  if (cached !== null) {
    return { data: cached, status: 200, rateLimited: false };
  }

  try {
    const response = await fetch(`${GITHUB_API_BASE}${endpoint}`, {
      headers: getHeaders(),
    });

    if (response.status === 403 || response.status === 429) {
      const stale = getStaleCached<T>(cacheKey);
      if (stale !== null) {
        return { data: stale, status: 200, rateLimited: true };
      }
      return { data: null, status: response.status, rateLimited: true };
    }

    if (!response.ok) {
      const stale = getStaleCached<T>(cacheKey);
      if (stale !== null && response.status >= 500) {
        return { data: stale, status: 200, rateLimited: false };
      }
      return { data: null, status: response.status, rateLimited: false };
    }

    const data = (await response.json()) as T;
    setCached(cacheKey, data);
    return { data, status: response.status, rateLimited: false };
  } catch {
    const stale = getStaleCached<T>(cacheKey);
    if (stale !== null) {
      return { data: stale, status: 200, rateLimited: false };
    }
    return { data: null, status: 0, rateLimited: false };
  }
}

function buildFallbackCollabRepo(
  item: CollaborationRepoConfig,
  index: number
): GitHubRepo {
  return {
    id: -(index + 1),
    name: item.repo,
    full_name: `${item.owner}/${item.repo}`,
    html_url: `https://github.com/${encodeURIComponent(item.owner)}/${encodeURIComponent(item.repo)}`,
    description: item.fallbackDescription ?? null,
    fork: false,
    created_at: '',
    updated_at: '',
    pushed_at: '',
    homepage: null,
    size: 0,
    stargazers_count: 0,
    watchers_count: 0,
    forks_count: 0,
    open_issues_count: 0,
    language: item.fallbackLanguage ?? null,
    topics: [],
    default_branch: item.fallbackBranch || 'main',
    archived: false,
    owner: {
      login: item.owner,
      avatar_url: `https://github.com/${encodeURIComponent(item.owner)}.png`,
      html_url: `https://github.com/${encodeURIComponent(item.owner)}`,
    },
    license: null,
    isCollaboration: true,
    collabRole: item.role,
    isFallback: true,
  };
}

export async function getGitHubProfile(): Promise<GitHubProfile> {
  const res = await githubFetch<GitHubProfile>(
    `/users/${GITHUB_USERNAME}`,
    `profile:${GITHUB_USERNAME}`
  );

  if (res.data) {
    return res.data;
  }

  return {
    login: GITHUB_USERNAME,
    name: SITE_CONFIG.fullName,
    avatar_url: `https://github.com/${GITHUB_USERNAME}.png`,
    html_url: SITE_CONFIG.githubUrl,
    bio: 'Data Science Undergraduate at ITS · EDA, Machine Learning & Data Interpretation',
    location: SITE_CONFIG.location,
    blog: null,
    public_repos: 0,
    followers: 0,
    following: 0,
    created_at: new Date().toISOString(),
    isFallback: true,
  };
}

export async function getGitHubRepos(): Promise<{
  repos: GitHubRepo[];
  rateLimited: boolean;
}> {
  const res = await githubFetch<GitHubRepo[]>(
    `/users/${GITHUB_USERNAME}/repos?sort=pushed&direction=desc&per_page=100&type=owner`,
    `repos:${GITHUB_USERNAME}`
  );

  if (!res.data) {
    return { repos: [], rateLimited: res.rateLimited };
  }

  // Sort: non-forks first (by pushed_at desc), then forks (by pushed_at desc)
  const sorted = [...res.data].sort((a, b) => {
    if (a.fork !== b.fork) return a.fork ? 1 : -1;
    return new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime();
  });

  return { repos: sorted, rateLimited: res.rateLimited };
}

export async function getCollaborationRepos(): Promise<{
  repos: GitHubRepo[];
  rateLimited: boolean;
}> {
  if (COLLABORATION_REPOS.length === 0) {
    return { repos: [], rateLimited: false };
  }

  const results = await Promise.all(
    COLLABORATION_REPOS.map(async (item, index) => {
      const safeOwner = encodeURIComponent(item.owner);
      const safeRepo = encodeURIComponent(item.repo);
      const res = await githubFetch<GitHubRepo>(
        `/repos/${safeOwner}/${safeRepo}`,
        `collab-repo:${item.owner}:${item.repo}`
      );
      return { item, index, res };
    })
  );

  let rateLimited = false;
  const repos: GitHubRepo[] = [];

  for (const { item, index, res } of results) {
    if (res.rateLimited) rateLimited = true;
    if (res.data) {
      repos.push({
        ...res.data,
        description: res.data.description || item.fallbackDescription || null,
        isCollaboration: true,
        collabRole: item.role,
      });
    } else {
      // Never silently drop a configured collaboration repo if GitHub API is rate-limited/unavailable
      repos.push(buildFallbackCollabRepo(item, index));
    }
  }

  repos.sort((a, b) => {
    const timeA = a.pushed_at ? new Date(a.pushed_at).getTime() : 0;
    const timeB = b.pushed_at ? new Date(b.pushed_at).getTime() : 0;
    return timeB - timeA;
  });

  return { repos, rateLimited };
}

export function aggregateRepoLanguages(
  repos: GitHubRepo[]
): Array<{ name: string; count: number; percentage: number; color: string }> {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
  }
  const total = Array.from(counts.values()).reduce((sum, n) => sum + n, 0);
  if (total === 0) return [];

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
      color: getLanguageColor(name),
    }));
}

function rewriteRelativeUrls(
  html: string,
  owner: string,
  repoName: string,
  defaultBranch: string
): string {
  const rawBase = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/${encodeURIComponent(defaultBranch)}/`;
  const blobBase = `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/blob/${encodeURIComponent(defaultBranch)}/`;

  // Rewrite relative <img src="...">
  let output = html.replace(
    /(<img\b[^>]*?\bsrc=["'])([^"']+)(["'])/gi,
    (_match, prefix: string, url: string, suffix: string) => {
      if (/^(https?:|data:|\/\/)/i.test(url)) {
        return `${prefix}${url}${suffix}`;
      }
      const cleanPath = url.replace(/^\.?\//, '');
      return `${prefix}${rawBase}${cleanPath}${suffix}`;
    }
  );

  // Rewrite relative <a href="..."> (skip anchors and absolute/mailto links)
  output = output.replace(
    /(<a\b[^>]*?\bhref=["'])([^"']+)(["'])/gi,
    (_match, prefix: string, url: string, suffix: string) => {
      if (/^(https?:|mailto:|#|\/\/)/i.test(url)) {
        return `${prefix}${url}${suffix}`;
      }
      const cleanPath = url.replace(/^\.?\//, '');
      return `${prefix}${blobBase}${cleanPath}${suffix}`;
    }
  );

  // Open external links safely in a new tab
  output = output.replace(
    /<a\b(?![^>]*\btarget=)/gi,
    '<a target="_blank" rel="noopener noreferrer" '
  );

  // Strip potentially unsafe script tags and inline event handlers
  output = output
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son\w+=(["']).*?\1/gi, '');

  return output;
}

function decodeBase64Utf8(base64: string): string {
  const cleaned = base64.replace(/\s+/g, '');
  const binary = atob(cleaned);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder('utf-8').decode(bytes);
}

export async function renderMarkdownText(
  markdown: string,
  owner: string,
  repoName: string,
  defaultBranch: string
): Promise<string> {
  const rawHtml = await marked.parse(markdown, {
    gfm: true,
    breaks: false,
  });
  return rewriteRelativeUrls(rawHtml, owner, repoName, defaultBranch);
}

export async function renderReadmeMarkdown(
  base64Content: string,
  owner: string,
  repoName: string,
  defaultBranch: string
): Promise<string> {
  const markdown = decodeBase64Utf8(base64Content);
  return renderMarkdownText(markdown, owner, repoName, defaultBranch);
}

/** Fallback fetch directly from raw.githubusercontent.com (no GitHub REST API rate limit) */
async function fetchRawReadmeFallback(
  owner: string,
  repoName: string,
  branch: string
): Promise<string | null> {
  const branches = Array.from(new Set([branch || 'main', 'main', 'master']));
  const filenames = ['README.md', 'readme.md'];

  for (const b of branches) {
    for (const file of filenames) {
      try {
        const url = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/${encodeURIComponent(b)}/${file}`;
        const res = await fetch(url, {
          headers: { 'User-Agent': 'zefanya-portfolio-astro' },
        });
        if (res.ok) {
          const text = await res.text();
          if (text.trim().length > 0) {
            return renderMarkdownText(text, owner, repoName, b);
          }
        }
      } catch {
        // try next candidate
      }
    }
  }
  return null;
}

export async function getGitHubRepoDetail(
  repoName: string,
  owner: string = GITHUB_USERNAME
): Promise<RepoDetailBundle> {
  const isPersonalOwner = owner.toLowerCase() === GITHUB_USERNAME.toLowerCase();
  const collabConfig = isPersonalOwner
    ? undefined
    : findCollaborationConfig(owner, repoName);

  // Only allow personal repos or explicitly configured collaboration repos
  if (!isPersonalOwner && !collabConfig) {
    return {
      repo: null,
      languages: [],
      readmeHtml: null,
      files: [],
      contributors: [],
      isCollaboration: false,
      rateLimited: false,
    };
  }

  const resolvedOwner = collabConfig ? collabConfig.owner : GITHUB_USERNAME;
  const resolvedRepo = collabConfig ? collabConfig.repo : repoName;
  const safeOwner = encodeURIComponent(resolvedOwner);
  const safeName = encodeURIComponent(resolvedRepo);

  const [repoRes, langsRes, readmeRes, contentsRes, contributorsRes] =
    await Promise.all([
      githubFetch<GitHubRepo>(
        `/repos/${safeOwner}/${safeName}`,
        `repo:${resolvedOwner}:${resolvedRepo}`
      ),
      githubFetch<Record<string, number>>(
        `/repos/${safeOwner}/${safeName}/languages`,
        `langs:${resolvedOwner}:${resolvedRepo}`
      ),
      githubFetch<{ content: string; encoding: string }>(
        `/repos/${safeOwner}/${safeName}/readme`,
        `readme:${resolvedOwner}:${resolvedRepo}`
      ),
      githubFetch<GitHubContentItem[]>(
        `/repos/${safeOwner}/${safeName}/contents`,
        `contents:${resolvedOwner}:${resolvedRepo}`
      ),
      githubFetch<GitHubContributor[]>(
        `/repos/${safeOwner}/${safeName}/contributors?per_page=10`,
        `contributors:${resolvedOwner}:${resolvedRepo}`
      ),
    ]);

  const anyRateLimited =
    repoRes.rateLimited ||
    langsRes.rateLimited ||
    readmeRes.rateLimited ||
    contentsRes.rateLimited ||
    contributorsRes.rateLimited;

  let repo: GitHubRepo | null = null;
  if (repoRes.data) {
    repo = {
      ...repoRes.data,
      description:
        repoRes.data.description || collabConfig?.fallbackDescription || null,
      isCollaboration: Boolean(collabConfig),
      collabRole: collabConfig?.role,
    };
  } else if (collabConfig) {
    // Graceful fallback if GitHub API is rate-limited for a configured collaboration repo
    repo = buildFallbackCollabRepo(collabConfig, 0);
  }

  if (!repo) {
    return {
      repo: null,
      languages: [],
      readmeHtml: null,
      files: [],
      contributors: [],
      isCollaboration: Boolean(collabConfig),
      collabRole: collabConfig?.role,
      rateLimited: anyRateLimited,
    };
  }

  // Calculate language breakdown percentages
  const languages: LanguageStat[] = [];
  if (langsRes.data) {
    const entries = Object.entries(langsRes.data);
    const totalBytes = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
    if (totalBytes > 0) {
      for (const [name, bytes] of entries.sort((a, b) => b[1] - a[1])) {
        languages.push({
          name,
          bytes,
          percentage: Math.max(0.5, Number(((bytes / totalBytes) * 100).toFixed(1))),
          color: getLanguageColor(name),
        });
      }
    }
  } else if (repo.language) {
    languages.push({
      name: repo.language,
      bytes: 0,
      percentage: 100,
      color: getLanguageColor(repo.language),
    });
  }

  // Render README Markdown (with zero-rate-limit raw.githubusercontent.com fallback!)
  let readmeHtml: string | null = null;
  if (readmeRes.data?.content) {
    readmeHtml = await renderReadmeMarkdown(
      readmeRes.data.content,
      resolvedOwner,
      repo.name,
      repo.default_branch || 'main'
    );
  } else if (readmeRes.rateLimited || !repoRes.data) {
    readmeHtml = await fetchRawReadmeFallback(
      resolvedOwner,
      repo.name,
      repo.default_branch || 'main'
    );
  }

  // Sort root contents: directories first, then files alphabetically
  const files = Array.isArray(contentsRes.data)
    ? [...contentsRes.data].sort((a, b) => {
        if (a.type !== b.type) {
          if (a.type === 'dir') return -1;
          if (b.type === 'dir') return 1;
        }
        return a.name.localeCompare(b.name);
      })
    : [];

  const contributors = Array.isArray(contributorsRes.data)
    ? contributorsRes.data
    : [];

  return {
    repo,
    languages,
    readmeHtml,
    files,
    contributors,
    isCollaboration: Boolean(collabConfig),
    collabRole: collabConfig?.role,
    rateLimited: anyRateLimited,
  };
}

export function formatRepoDate(isoDate: string, lang: Lang): string {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatRepoSize(kb: number): string {
  if (kb <= 0) return '—';
  if (kb < 1024) return `${kb} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function formatRepoDisplayName(name: string): string {
  return name.replace(/[-_]+/g, ' ');
}
