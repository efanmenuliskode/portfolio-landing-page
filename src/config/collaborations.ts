export interface CollaborationRepoConfig {
  /** GitHub repository owner username or organization name */
  owner: string;
  /** GitHub repository name */
  repo: string;
  /** Optional role label displayed on the card/detail page */
  role?: {
    id: string;
    en: string;
  };
  /** Optional fallback metadata used only if GitHub REST API is temporarily rate-limited */
  fallbackLanguage?: string;
  fallbackBranch?: string;
  fallbackDescription?: string;
}

/**
 * Daftar repositori kolaborasi (tempat Anda berkontribusi di repo milik orang lain / organisasi).
 * Untuk menambahkan proyek kolaborasi baru di masa depan, cukup tambahkan 1 objek baru di array ini.
 * Seluruh deskripsi, bahasa, statistik, daftar file, dan README.md akan ditarik otomatis dari GitHub API.
 */
export const COLLABORATION_REPOS: CollaborationRepoConfig[] = [
  {
    owner: 'Dapins05',
    repo: 'SKK-Migas-Hybrid-Physics-AI-VFM',
    role: {
      id: 'Kontributor',
      en: 'Contributor',
    },
    fallbackLanguage: 'Python',
    fallbackBranch: 'main',
  },
  {
    owner: 'fhhmiii',
    repo: 'FP-PSDA',
    role: {
      id: 'Kontributor',
      en: 'Contributor',
    },
    fallbackLanguage: 'TypeScript',
    fallbackBranch: 'main',
  },
];

export function findCollaborationConfig(
  owner: string,
  repo: string
): CollaborationRepoConfig | undefined {
  const o = owner.toLowerCase();
  const r = repo.toLowerCase();
  return COLLABORATION_REPOS.find(
    (item) => item.owner.toLowerCase() === o && item.repo.toLowerCase() === r
  );
}
