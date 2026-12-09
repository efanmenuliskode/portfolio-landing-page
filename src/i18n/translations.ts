export type Lang = 'id' | 'en';

export const DEFAULT_LANG: Lang = 'id';
export const SUPPORTED_LANGS: Lang[] = ['id', 'en'];

export function isValidLang(value: string | undefined): value is Lang {
  return value === 'id' || value === 'en';
}

export const SITE_CONFIG = {
  fullName: 'Zefanya Zachary Soelistiono',
  shortName: 'Zefanya',
  initials: 'ZZ',
  githubUsername: 'efanmenuliskode',
  email: 'zefanya0803@gmail.com',
  instagramHandle: 'zefanyazch',
  instagramUrl: 'https://instagram.com/zefanyazch',
  githubUrl: 'https://github.com/efanmenuliskode',
  linkedinUrl: 'https://www.linkedin.com/in/zefanya-zachary-soelistiono-bbb675250/',
  mailtoUrl: 'mailto:zefanya0803@gmail.com',
  location: 'Surabaya, Indonesia',
  university: 'ITS',
  halfMarathonKm: '21.1 KM',
} as const;

export const translations = {
  id: {
    meta: {
      title: 'Zefanya Zachary Soelistiono — Portfolio Sains Data',
      description:
        'Portfolio proyek GitHub dan profil Zefanya Zachary Soelistiono, Mahasiswa S1 Sains Data ITS dengan fokus Machine Learning, EDA, dan interpretasi data.',
      projectsTitle: 'Semua Proyek GitHub — Zefanya Zachary Soelistiono',
      projectDetailSuffix: 'Proyek GitHub — Zefanya',
    },
    nav: {
      home: '01_BERANDA',
      about: '02_TENTANG',
      skills: '03_KEAHLIAN',
      projects: '04_PROYEK',
      contact: '05_KONTAK',
      toggleTheme: 'Ganti mode gelap/terang',
      switchLang: 'Switch to English',
      connectCta: 'HUBUNGI',
    },
    hero: {
      badge: 'SAINS DATA · ITS SURABAYA',
      eyebrow: 'HALO, SAYA ZEFANYA ZACHARY SOELISTIONO',
      headlineLine1: 'MENEMUKAN',
      headlineLine2: 'POLA DI BALIK',
      headlineAccent: 'DATA.',
      subtitle:
        'Mahasiswa S1 Sains Data Institut Teknologi Sepuluh Nopember (ITS) yang mendalami Exploratory Data Analysis (EDA), interpretasi data, dan Machine Learning.',
      viewProjects: 'LIHAT PROYEK GITHUB',
      getInTouch: 'HUBUNGI SAYA',
      statusLabel: 'STATUS SAAT INI',
      statusValue: 'S1 Sains Data · ITS',
      runnerTag: 'PELARI · HALF MARATHON 21.1K',
      photoCaption: 'ZEFANYA ZACHARY SOELISTIONO // SURABAYA, ID',
      scrollHint: 'GULIR UNTUK EKSPLORASI',
    },
    stats: {
      publicRepos: 'REPO PUBLIK GITHUB',
      focusArea: 'FOKUS UTAMA',
      focusValue: 'EDA & ML',
      runningPb: 'REKOR LARI TERJAUH',
      runningSub: 'Half Marathon',
      campus: 'INSTITUSI',
      campusSub: 'S1 Sains Data',
    },
    about: {
      sectionNum: '01 /',
      sectionTitle: 'TENTANG SAYA',
      lead: 'Mengubah kumpulan data mentah menjadi cerita, pola, dan keputusan yang mudah dipahami.',
      p1: 'Saya Zefanya Zachary Soelistiono, mahasiswa S1 Sains Data di Institut Teknologi Sepuluh Nopember (ITS). Saya memiliki ketertarikan besar di dunia Data Science—terutama pada tahap Exploratory Data Analysis (EDA), interpretasi data, dan pengembangan model Machine Learning.',
      p2: 'Bagi saya, analisis data bukan sekadar menjalankan algoritma, tetapi memahami konteks di balik setiap angka agar insight yang dihasilkan benar-benar bermakna dan bisa ditindaklanjuti.',
      p3: 'Di luar dunia data dan baris kode, saya menekuni hobi berlari sebagai latihan konsistensi dan daya tahan—dengan pencapaian terjauh sejauh ini menuntaskan Half Marathon (21.1 km).',
      terminalTitle: 'profile.json',
      educationLabel: 'PENDIDIKAN',
      educationDegree: 'S1 Sains Data (Data Science)',
      educationSchool: 'Institut Teknologi Sepuluh Nopember (ITS)',
      educationStatus: 'Mahasiswa Aktif',
      hobbyLabel: 'DI LUAR LAYAR',
      hobbyTitle: 'Distance Runner — Half Marathon (21.1 km)',
      hobbyDesc:
        'Berlari melatih ritme, disiplin, dan ketahanan mental—nilai yang sama pentingnya saat mengeksplorasi dataset kompleks.',
    },
    skills: {
      sectionNum: '02 /',
      sectionTitle: 'KEAHLIAN & STACK',
      subtitle:
        'Fokus utama saya saat ini berada di area eksplorasi dan interpretasi data, selaras dengan proyek-proyek yang saya publikasikan di GitHub.',
      windowTitle: 'SKILLS.PY',
      githubLangTitle: 'BAHASA DI GITHUB.JSON',
      githubLangSubtitle: 'Terdeteksi otomatis dari repositori publik @efanmenuliskode',
      noLangFallback: 'Python, Jupyter Notebook & eksplorasi data',
      items: [
        {
          code: '01',
          title: 'Exploratory Data Analysis (EDA)',
          desc: 'Pembersihan data, analisis distribusi, deteksi anomali/outlier, korelasi antar variabel, dan penemuan pola awal pada dataset.',
          tags: ['Data Cleaning', 'Profiling', 'Statistical Summary'],
        },
        {
          code: '02',
          title: 'Interpretasi & Storytelling Data',
          desc: 'Menerjemahkan temuan statistik dan visualisasi menjadi narasi insight yang jernih, terstruktur, dan mudah dipahami.',
          tags: ['Data Interpretation', 'Visualization', 'Insight Reporting'],
        },
        {
          code: '03',
          title: 'Machine Learning',
          desc: 'Eksperimen pemodelan prediktif, rekayasa fitur dasar, serta evaluasi performa model pada kasus nyata.',
          tags: ['Supervised Learning', 'Feature Exploration', 'Evaluation'],
        },
        {
          code: '04',
          title: 'Workflow Reproducible & GitHub',
          desc: 'Mendokumentasikan proses analisis, notebook eksperimen, dan proyek kecil secara terbuka di repositori GitHub.',
          tags: ['Jupyter Notebook', 'Python', 'Git & GitHub'],
        },
      ],
    },
    projects: {
      sectionNum: '03 /',
      sectionTitle: 'PROYEK GITHUB',
      subtitle:
        'Kumpulan proyek kecil dan eksperimen data saya yang ditarik langsung secara real-time dari GitHub API.',
      githubCardLabel: 'PROFIL GITHUB TERHUBUNG',
      githubReposCount: 'Repositori Publik',
      githubFollowers: 'Pengikut',
      githubFollowing: 'Mengikuti',
      openGithubProfile: 'BUKA PROFIL GITHUB',
      viewAll: 'LIHAT SEMUA PROYEK',
      viewDetails: 'LIHAT DETAIL',
      noDescription: 'Belum ada deskripsi pada repositori ini. Klik untuk melihat README dan detail lengkapnya.',
      updatedPrefix: 'Diperbarui',
      forkBadge: 'FORK',
      emptyStateTitle: 'Belum ada repositori publik yang ditampilkan',
      emptyStateDesc:
        'Repositori publik dari @efanmenuliskode akan muncul otomatis di sini, atau GitHub API sedang mengalami batas akses sementara.',
      apiNotice:
        'Data diambil langsung dari GitHub REST API. Jika batas kuota sementara tercapai, coba muat ulang beberapa saat lagi.',
      allProjectsPageTitle: 'ARSIP PROYEK GITHUB',
      allProjectsSubtitle:
        'Jelajahi seluruh repositori publik @efanmenuliskode. Klik kartu proyek untuk membuka halaman detail, komposisi bahasa, daftar file, dan README lengkap.',
      searchPlaceholder: 'Cari nama repo, deskripsi, atau topik...',
      allLanguages: 'Semua Bahasa',
      showingCount: 'Menampilkan',
      ofCount: 'dari',
      reposWord: 'repositori',
      noMatch: 'Tidak ada repositori yang cocok dengan pencarian/filter Anda.',
      resetFilter: 'Reset Filter',
      personalSectionLabel: 'REPOSITORI PRIBADI (@efanmenuliskode)',
      collabSectionNum: '04 /',
      collabSectionTitle: 'PROYEK KOLABORASI',
      collabSubtitle:
        'Repositori tim dan proyek kolaboratif di GitHub tempat saya berperan sebagai kontributor.',
      collabBadge: 'KOLABORASI',
      collabContributor: 'KONTRIBUTOR',
      collabOwnerPrefix: 'Repo milik',
      collabEmpty: 'Belum ada repositori kolaborasi yang dapat dimuat saat ini.',
      contributorsTitle: 'KONTRIBUTOR',
      repoOwnerTitle: 'PEMILIK REPO',
      commitsWord: 'kontribusi',
    },
    projectDetail: {
      backToProjects: 'KEMBALI KE PROYEK',
      backToHome: 'BERANDA',
      openOnGithub: 'BUKA DI GITHUB',
      liveDemo: 'LIVE DEMO',
      stars: 'Stars',
      forks: 'Forks',
      watchers: 'Watchers',
      size: 'Ukuran',
      branch: 'Branch Utama',
      updated: 'Terakhir Update',
      created: 'Dibuat',
      license: 'Lisensi',
      noLicense: 'Tanpa lisensi',
      languagesTitle: 'KOMPOSISI BAHASA',
      noLanguages: 'Tidak ada statistik bahasa terdeteksi.',
      filesTitle: 'STRUKTUR FILE ROOT',
      noFiles: 'Tidak dapat memuat daftar file.',
      readmeTitle: 'README.MD',
      noReadme:
        'Repositori ini belum memiliki file README.md. Anda dapat menelusuri kode dan notebook langsung di halaman GitHub.',
      notFoundTitle: 'Repositori Tidak Ditemukan',
      notFoundDesc:
        'Repositori yang Anda cari tidak ditemukan di akun @efanmenuliskode atau GitHub API sedang membatasi permintaan.',
      metadataTitle: 'METADATA REPO',
    },
    contact: {
      sectionNum: '05 /',
      sectionTitle: 'MARI TERHUBUNG',
      headline: 'TERBUKA UNTUK DISKUSI DATA, KOLABORASI & PROYEK.',
      subtitle:
        'Klik salah satu kanal di bawah ini untuk langsung diarahkan ke email, Instagram, GitHub, atau LinkedIn saya.',
      emailLabel: 'KIRIM EMAIL LANGSUNG',
      emailAction: 'Buka Aplikasi Email',
      copyEmail: 'Salin Email',
      copiedEmail: 'Tersalin!',
      instagramLabel: 'INSTAGRAM',
      instagramAction: 'Kunjungi Profil IG',
      githubLabel: 'GITHUB',
      githubAction: 'Jelajahi Repositori',
      linkedinLabel: 'LINKEDIN',
      linkedinAction: 'Terhubung di LinkedIn',
    },
    footer: {
      builtWith: 'Dibangun dengan Astro & GitHub API · Siap di Vercel',
      rights: 'Hak cipta dilindungi.',
      backToTop: 'KE ATAS',
    },
  },
  en: {
    meta: {
      title: 'Zefanya Zachary Soelistiono — Data Science Portfolio',
      description:
        'GitHub project portfolio and profile of Zefanya Zachary Soelistiono, Data Science undergraduate at ITS focusing on Machine Learning, EDA, and data interpretation.',
      projectsTitle: 'All GitHub Projects — Zefanya Zachary Soelistiono',
      projectDetailSuffix: 'GitHub Project — Zefanya',
    },
    nav: {
      home: '01_HOME',
      about: '02_ABOUT',
      skills: '03_SKILLS',
      projects: '04_PROJECTS',
      contact: '05_CONTACT',
      toggleTheme: 'Toggle dark/light theme',
      switchLang: 'Ganti ke Bahasa Indonesia',
      connectCta: 'CONNECT',
    },
    hero: {
      badge: 'DATA SCIENCE · ITS SURABAYA',
      eyebrow: "HELLO, I'M ZEFANYA ZACHARY SOELISTIONO",
      headlineLine1: 'TURNING',
      headlineLine2: 'RAW DATA INTO',
      headlineAccent: 'CLARITY.',
      subtitle:
        'Undergraduate Data Science student at Institut Teknologi Sepuluh Nopember (ITS) exploring Exploratory Data Analysis (EDA), data interpretation, and Machine Learning.',
      viewProjects: 'VIEW GITHUB PROJECTS',
      getInTouch: 'GET IN TOUCH',
      statusLabel: 'CURRENTLY',
      statusValue: 'B.Sc. Data Science · ITS',
      runnerTag: 'RUNNER · 21.1K HALF MARATHON',
      photoCaption: 'ZEFANYA ZACHARY SOELISTIONO // SURABAYA, ID',
      scrollHint: 'SCROLL TO EXPLORE',
    },
    stats: {
      publicRepos: 'PUBLIC GITHUB REPOS',
      focusArea: 'CORE FOCUS',
      focusValue: 'EDA & ML',
      runningPb: 'LONGEST RUN',
      runningSub: 'Half Marathon',
      campus: 'INSTITUTION',
      campusSub: 'B.Sc. Data Science',
    },
    about: {
      sectionNum: '01 /',
      sectionTitle: 'ABOUT ME',
      lead: 'Translating raw datasets into clear stories, patterns, and actionable insights.',
      p1: "I'm Zefanya Zachary Soelistiono, an undergraduate Data Science student at Institut Teknologi Sepuluh Nopember (ITS). My main passion lies in Data Science—especially Exploratory Data Analysis (EDA), data interpretation, and Machine Learning.",
      p2: 'To me, working with data is more than running models; it is about questioning the numbers, understanding the context, and communicating insights clearly.',
      p3: "Outside notebooks and datasets, I'm an active distance runner—with a Half Marathon (21.1 km) as my longest milestone so far.",
      terminalTitle: 'profile.json',
      educationLabel: 'EDUCATION',
      educationDegree: 'B.Sc. in Data Science (S1 Sains Data)',
      educationSchool: 'Institut Teknologi Sepuluh Nopember (ITS)',
      educationStatus: 'Current Undergraduate',
      hobbyLabel: 'OFF THE KEYBOARD',
      hobbyTitle: 'Distance Runner — Half Marathon (21.1 km)',
      hobbyDesc:
        'Long-distance running builds pacing, discipline, and endurance—the exact same mindset I bring into messy datasets.',
    },
    skills: {
      sectionNum: '02 /',
      sectionTitle: 'SKILLS & STACK',
      subtitle:
        'My current focus centers on exploratory analysis and data interpretation, backed by the projects published in my GitHub repositories.',
      windowTitle: 'SKILLS.PY',
      githubLangTitle: 'GITHUB_LANGUAGES.JSON',
      githubLangSubtitle: 'Automatically detected from @efanmenuliskode public repositories',
      noLangFallback: 'Python, Jupyter Notebook & data exploration',
      items: [
        {
          code: '01',
          title: 'Exploratory Data Analysis (EDA)',
          desc: 'Data cleaning, distribution profiling, outlier detection, correlation analysis, and uncovering patterns in raw datasets.',
          tags: ['Data Cleaning', 'Profiling', 'Statistical Summary'],
        },
        {
          code: '02',
          title: 'Data Interpretation & Storytelling',
          desc: 'Turning statistical findings and visual charts into clear, structured narratives that make sense to people.',
          tags: ['Data Interpretation', 'Visualization', 'Insight Reporting'],
        },
        {
          code: '03',
          title: 'Machine Learning',
          desc: 'Experimenting with predictive modeling, feature exploration, and evaluating model behavior on real datasets.',
          tags: ['Supervised Learning', 'Feature Exploration', 'Evaluation'],
        },
        {
          code: '04',
          title: 'Reproducible Code & GitHub',
          desc: 'Documenting experiments, analytical notebooks, and small projects openly across GitHub repositories.',
          tags: ['Jupyter Notebook', 'Python', 'Git & GitHub'],
        },
      ],
    },
    projects: {
      sectionNum: '03 /',
      sectionTitle: 'GITHUB PROJECTS',
      subtitle:
        'A live showcase of my small projects and data experiments pulled directly from the GitHub API.',
      githubCardLabel: 'CONNECTED GITHUB PROFILE',
      githubReposCount: 'Public Repos',
      githubFollowers: 'Followers',
      githubFollowing: 'Following',
      openGithubProfile: 'OPEN GITHUB PROFILE',
      viewAll: 'VIEW ALL PROJECTS',
      viewDetails: 'VIEW DETAILS',
      noDescription: 'No repository description yet. Click to inspect the full README and project details.',
      updatedPrefix: 'Updated',
      forkBadge: 'FORK',
      emptyStateTitle: 'No public repositories displayed yet',
      emptyStateDesc:
        'Public repositories from @efanmenuliskode appear here automatically, or the GitHub API rate limit may have been temporarily reached.',
      apiNotice:
        'Data is fetched directly from the GitHub REST API. If rate limits occur temporarily, please refresh shortly.',
      allProjectsPageTitle: 'GITHUB PROJECT ARCHIVE',
      allProjectsSubtitle:
        'Browse all public repositories from @efanmenuliskode. Click any project card to open its dedicated detail page with language breakdown, file tree, and full README.',
      searchPlaceholder: 'Search repo name, description, or topic...',
      allLanguages: 'All Languages',
      showingCount: 'Showing',
      ofCount: 'of',
      reposWord: 'repositories',
      noMatch: 'No repositories match your current search or language filter.',
      resetFilter: 'Reset Filter',
      personalSectionLabel: 'PERSONAL REPOSITORIES (@efanmenuliskode)',
      collabSectionNum: '04 /',
      collabSectionTitle: 'COLLABORATION PROJECTS',
      collabSubtitle:
        'Team and collaborative GitHub repositories where I contribute alongside other builders.',
      collabBadge: 'COLLABORATION',
      collabContributor: 'CONTRIBUTOR',
      collabOwnerPrefix: 'Hosted by',
      collabEmpty: 'No collaboration repositories could be loaded right now.',
      contributorsTitle: 'CONTRIBUTORS',
      repoOwnerTitle: 'REPO OWNER',
      commitsWord: 'commits',
    },
    projectDetail: {
      backToProjects: 'BACK TO PROJECTS',
      backToHome: 'HOME',
      openOnGithub: 'OPEN ON GITHUB',
      liveDemo: 'LIVE DEMO',
      stars: 'Stars',
      forks: 'Forks',
      watchers: 'Watchers',
      size: 'Size',
      branch: 'Default Branch',
      updated: 'Last Updated',
      created: 'Created',
      license: 'License',
      noLicense: 'No license',
      languagesTitle: 'LANGUAGE BREAKDOWN',
      noLanguages: 'No language statistics detected.',
      filesTitle: 'ROOT FILE TREE',
      noFiles: 'Unable to load file tree.',
      readmeTitle: 'README.MD',
      noReadme:
        'This repository does not have a README.md yet. You can explore the source files and notebooks directly on GitHub.',
      notFoundTitle: 'Repository Not Found',
      notFoundDesc:
        'The repository you requested could not be found under @efanmenuliskode, or the GitHub API is temporarily rate-limited.',
      metadataTitle: 'REPO METADATA',
    },
    contact: {
      sectionNum: '05 /',
      sectionTitle: "LET'S CONNECT",
      headline: 'OPEN FOR DATA DISCUSSIONS, COLLABORATION & PROJECTS.',
      subtitle:
        'Click any channel below to be redirected straight to my email, Instagram, GitHub, or LinkedIn profile.',
      emailLabel: 'SEND DIRECT EMAIL',
      emailAction: 'Open Mail Client',
      copyEmail: 'Copy Email',
      copiedEmail: 'Copied!',
      instagramLabel: 'INSTAGRAM',
      instagramAction: 'Visit IG Profile',
      githubLabel: 'GITHUB',
      githubAction: 'Explore Repositories',
      linkedinLabel: 'LINKEDIN',
      linkedinAction: 'Connect on LinkedIn',
    },
    footer: {
      builtWith: 'Built with Astro & GitHub API · Powered by Vercel',
      rights: 'All rights reserved.',
      backToTop: 'TOP',
    },
  },
} as const;

export type Translations = (typeof translations)[Lang];

export function getTranslations(lang: Lang): Translations {
  return translations[lang];
}

export function getAlternateLang(lang: Lang): Lang {
  return lang === 'id' ? 'en' : 'id';
}

export function switchPathLang(pathname: string, targetLang: Lang): string {
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const replaced = cleanPath.replace(/^\/(id|en)(\/|$)/, `/${targetLang}$2`);
  if (replaced === cleanPath && !cleanPath.startsWith(`/${targetLang}`)) {
    return `/${targetLang}${cleanPath === '/' ? '' : cleanPath}`;
  }
  return replaced;
}
