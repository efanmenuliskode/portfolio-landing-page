import { marked } from 'marked';
import { SITE_CONFIG, type Lang } from '../i18n/translations';

export const GITHUB_USERNAME = SITE_CONFIG.githubUsername;
const GITHUB_API_BASE = 'https://api.github.com';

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
  license: {
    key: string;
    name: string;
    spdx_id: string;
  } | null;
}

export interface GitHubContentItem {
  name: string;
  path: string;
  type: 'file' | 'dir' | 'symlink' | 'submodule';
  size: number;
  html_url: string;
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

// Lightweight in-memory TTL cache to reduce redundant GitHub API calls within the same server runtime
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const MEMORY_CACHE = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes

function getCached<T>(key: string): T | null {
  const entry = MEMORY_CACHE.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    MEMORY_CACHE.delete(key);
    return null;
  }
  return entry.data as T;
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
  const cached = getCached<T>(cacheKey);
  if (cached !== null) {
    return { data: cached, status: 200, rateLimited: false };
  }

  try {
    const response = await fetch(`${GITHUB_API_BASE}${endpoint}`, {
      headers: getHeaders(),
    });

    if (response.status === 403 || response.status === 429) {
      return { data: null, status: response.status, rateLimited: true };
    }

    if (!response.ok) {
      return { data: null, status: response.status, rateLimited: false };
    }

    const data = (await response.json()) as T;
    setCached(cacheKey, data);
    return { data, status: response.status, rateLimited: false };
  } catch {
    return { data: null, status: 0, rateLimited: false };
  }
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

  return { repos: sorted, rateLimited: false };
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
  repoName: string,
  defaultBranch: string
): string {
  const rawBase = `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${encodeURIComponent(repoName)}/${encodeURIComponent(defaultBranch)}/`;
  const blobBase = `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(repoName)}/blob/${encodeURIComponent(defaultBranch)}/`;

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

  // Strip potentially unsafe script/iframe tags and inline event handlers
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

export async function renderReadmeMarkdown(
  base64Content: string,
  repoName: string,
  defaultBranch: string
): Promise<string> {
  const markdown = decodeBase64Utf8(base64Content);
  const rawHtml = await marked.parse(markdown, {
    gfm: true,
    breaks: false,
  });
  return rewriteRelativeUrls(rawHtml, repoName, defaultBranch);
}

export async function getGitHubRepoDetail(
  repoName: string
): Promise<RepoDetailBundle> {
  const safeName = encodeURIComponent(repoName);

  const [repoRes, langsRes, readmeRes, contentsRes] = await Promise.all([
    githubFetch<GitHubRepo>(
      `/repos/${GITHUB_USERNAME}/${safeName}`,
      `repo:${GITHUB_USERNAME}:${repoName}`
    ),
    githubFetch<Record<string, number>>(
      `/repos/${GITHUB_USERNAME}/${safeName}/languages`,
      `langs:${GITHUB_USERNAME}:${repoName}`
    ),
    githubFetch<{ content: string; encoding: string }>(
      `/repos/${GITHUB_USERNAME}/${safeName}/readme`,
      `readme:${GITHUB_USERNAME}:${repoName}`
    ),
    githubFetch<GitHubContentItem[]>(
      `/repos/${GITHUB_USERNAME}/${safeName}/contents`,
      `contents:${GITHUB_USERNAME}:${repoName}`
    ),
  ]);

  if (!repoRes.data) {
    return {
      repo: null,
      languages: [],
      readmeHtml: null,
      files: [],
      rateLimited: repoRes.rateLimited,
    };
  }

  const repo = repoRes.data;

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
  }

  // Render README Markdown
  let readmeHtml: string | null = null;
  if (readmeRes.data?.content) {
    readmeHtml = await renderReadmeMarkdown(
      readmeRes.data.content,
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

  return {
    repo,
    languages,
    readmeHtml,
    files,
    rateLimited: false,
  };
}

export function formatRepoDate(isoDate: string, lang: Lang): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatRepoSize(kb: number): string {
  if (kb < 1024) return `${kb} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function formatRepoDisplayName(name: string): string {
  return name.replace(/[-_]+/g, ' ');
}
