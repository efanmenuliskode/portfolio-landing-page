type NavKey = 'home' | 'about' | 'skills' | 'experience' | 'projects' | 'contact';

interface ParallaxItem {
  el: HTMLElement;
  amount: number;
  lastY: number;
}

interface AnchorTween {
  startY: number;
  endY: number;
  startTime: number;
  duration: number;
}

const SECTION_MAP: ReadonlyArray<{ id: string; key: NavKey }> = [
  { id: 'about', key: 'about' },
  { id: 'skills', key: 'skills' },
  { id: 'experience', key: 'experience' },
  { id: 'projects', key: 'projects' },
  { id: 'collaborations', key: 'projects' },
  { id: 'contact', key: 'contact' },
];

const HASH_TO_NAV: Record<string, NavKey> = {
  '#top': 'home',
  '#about': 'about',
  '#skills': 'skills',
  '#experience': 'experience',
  '#projects': 'projects',
  '#collaborations': 'projects',
  '#contact': 'contact',
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

const normalizePath = (path: string): string => {
  const cleaned = path.replace(/\/+$/, '');
  return cleaned.length === 0 ? '/' : cleaned;
};

const getMaxScroll = (): number =>
  Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

const canInnerElementScroll = (target: EventTarget | null, deltaY: number): boolean => {
  let node = target instanceof HTMLElement ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    const isScrollable =
      (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
      node.scrollHeight > node.clientHeight + 2;

    if (isScrollable) {
      const atTop = node.scrollTop <= 0;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
        return true;
      }
    }
    node = node.parentElement;
  }
  return false;
};

export function initPortfolioMotion(): void {
  const docEl = document.documentElement;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const desktopNav = document.querySelector<HTMLElement>('[data-desktop-nav]');
  const navIndicator = document.querySelector<HTMLElement>('[data-nav-indicator]');
  const desktopNavLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  const mobileNavLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('[data-mobile-nav-link]')
  );
  const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
  const langSwitcher = document.querySelector<HTMLAnchorElement>('[data-lang-switcher]');
  const techDotSurfaces = Array.from(document.querySelectorAll<HTMLElement>('.bg-tech-dots'));

  // Discover home sections present on this page
  const trackedSections = SECTION_MAP.map((entry) => {
    const el = document.getElementById(entry.id);
    return el ? { id: entry.id, key: entry.key, el } : null;
  }).filter((item): item is { id: string; key: NavKey; el: HTMLElement } => item !== null);

  const isHomePage =
    trackedSections.some((s) => s.id === 'about') &&
    trackedSections.some((s) => s.id === 'skills') &&
    trackedSections.some((s) => s.id === 'contact');

  const defaultNav =
    (desktopNav?.getAttribute('data-active-nav-default') as NavKey | null) || 'home';

  let currentActiveNav: NavKey = defaultNav;
  let lockedNavKey: NavKey | null = null;
  let indicatorInitialized = false;

  const getHeaderOffset = (): number => (header ? header.offsetHeight : 64) + 8;

  // ==================== SLIDING BLUE NAV INDICATOR & ACTIVE STATE ====================
  const syncNavIndicator = (animate: boolean): void => {
    if (!desktopNav || !navIndicator) return;
    const activeLink = desktopNavLinks.find(
      (link) => link.getAttribute('data-nav-key') === currentActiveNav
    );
    if (!activeLink) return;

    const width = activeLink.offsetWidth;
    const left = activeLink.offsetLeft;

    if (width === 0) return;

    if (!animate || !indicatorInitialized) {
      navIndicator.style.transition = 'none';
      navIndicator.style.width = `${width}px`;
      navIndicator.style.transform = `translate3d(${left}px, 0, 0)`;
      navIndicator.style.opacity = '1';
      void navIndicator.offsetWidth;
      navIndicator.style.transition =
        'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), width 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease';
      desktopNav.setAttribute('data-indicator-ready', 'true');
      indicatorInitialized = true;
    } else {
      navIndicator.style.width = `${width}px`;
      navIndicator.style.transform = `translate3d(${left}px, 0, 0)`;
      navIndicator.style.opacity = '1';
    }
  };

  const setActiveNav = (key: NavKey, animate = true): void => {
    const changed = currentActiveNav !== key;
    currentActiveNav = key;

    desktopNavLinks.forEach((link) => {
      const isActive = link.getAttribute('data-nav-key') === key;
      link.setAttribute('data-nav-active', isActive ? 'true' : 'false');
      link.classList.toggle('nav-link-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    mobileNavLinks.forEach((link) => {
      const isActive = link.getAttribute('data-nav-key') === key;
      link.setAttribute('data-nav-active', isActive ? 'true' : 'false');
      link.classList.toggle('mobile-nav-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (changed || !indicatorInitialized) {
      syncNavIndicator(animate);
    }
  };

  const resolveActiveSection = (scrollY: number): NavKey => {
    if (!isHomePage) return defaultNav;

    const maxScroll = getMaxScroll();
    if (maxScroll > 0 && scrollY >= maxScroll - 48) {
      return 'contact';
    }

    const headerHeight = header ? header.offsetHeight : 64;
    const triggerY = scrollY + headerHeight + Math.min(window.innerHeight * 0.28, 220);

    let resolved: NavKey = 'home';
    for (const section of trackedSections) {
      const sectionTop = section.el.getBoundingClientRect().top + window.scrollY;
      if (triggerY >= sectionTop) {
        resolved = section.key;
      }
    }
    return resolved;
  };

  // ==================== RIGID DIRECTIONAL REVEALS (ZERO STRETCH / ZERO SKEW) ====================
  const revealElements = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  const settleTimers = new WeakMap<HTMLElement, number>();

  const revealElement = (el: HTMLElement): void => {
    if (el.classList.contains('is-revealed')) return;
    el.classList.remove('is-rearmed');
    el.removeAttribute('data-reveal-dir');
    el.classList.add('is-revealed');

    const prevTimer = settleTimers.get(el);
    if (prevTimer !== undefined) {
      window.clearTimeout(prevTimer);
    }

    const delayMs = parseFloat(el.style.getPropertyValue('--reveal-delay') || '0') || 0;
    const timer = window.setTimeout(() => {
      if (el.classList.contains('is-revealed')) {
        el.classList.add('is-settled');
      }
      settleTimers.delete(el);
    }, Math.min(580 + delayMs, 950));
    settleTimers.set(el, timer);
  };

  const rearmElement = (el: HTMLElement, dir: 'from-top' | 'from-bottom'): void => {
    if (!el.classList.contains('is-revealed')) {
      el.setAttribute('data-reveal-dir', dir);
      return;
    }
    const prevTimer = settleTimers.get(el);
    if (prevTimer !== undefined) {
      window.clearTimeout(prevTimer);
      settleTimers.delete(el);
    }
    el.classList.remove('is-revealed', 'is-settled');
    el.classList.add('is-rearmed');
    el.setAttribute('data-reveal-dir', dir);
  };

  const checkReveals = (allowRearm = false): void => {
    const vh = window.innerHeight;
    const enterBottomLine = vh * 0.96;
    const enterTopLine = 24;
    const rearmMargin = 160;

    for (const el of revealElements) {
      if (el.offsetParent === null) continue;
      const rect = el.getBoundingClientRect();

      const isInViewport = rect.top <= enterBottomLine && rect.bottom >= enterTopLine;
      if (isInViewport) {
        revealElement(el);
        continue;
      }

      if (allowRearm && !prefersReducedMotion) {
        // Only re-arm when element is completely far outside the viewport
        if (rect.bottom < -rearmMargin) {
          rearmElement(el, 'from-top');
        } else if (rect.top > vh + rearmMargin) {
          rearmElement(el, 'from-bottom');
        }
      } else if (!el.classList.contains('is-revealed') && rect.bottom < 0) {
        // On initial hash jump / load below top, keep already-passed elements cleanly visible
        revealElement(el);
      }
    }
  };

  if (prefersReducedMotion) {
    revealElements.forEach((el) => {
      el.classList.add('is-revealed', 'is-settled');
    });
  } else {
    docEl.classList.add('motion-ready');
  }

  // ==================== CONTAINED INTERNAL PARALLAX ONLY (INSIDE OVERFLOW-HIDDEN FRAMES) ====================
  const parallaxItems: ParallaxItem[] = prefersReducedMotion
    ? []
    : Array.from(document.querySelectorAll<HTMLElement>('[data-inner-parallax]')).map((el) => ({
        el,
        amount: parseFloat(el.getAttribute('data-inner-parallax') || '0') || 0,
        lastY: 0,
      }));

  // ==================== SMOOTH INERTIAL SCROLL ENGINE ====================
  const useWheelInertia = !prefersReducedMotion && !isCoarsePointer;
  if (useWheelInertia) {
    docEl.classList.add('smooth-scroll-active');
  }

  let currentY = window.scrollY;
  let targetY = window.scrollY;
  let lastWheelTime = 0;
  let wheelStiffness = 6.4;
  let lastWrittenY = window.scrollY;
  let lastWriteTime = 0;
  let activeTween: AnchorTween | null = null;
  let rafId: number | null = null;
  let lastFrameTime = performance.now();

  const writeWindowScroll = (y: number): void => {
    lastWrittenY = y;
    lastWriteTime = performance.now();
    window.scrollTo(0, y);
  };

  const updateProgressBar = (scrollY: number): void => {
    if (!progressBar) return;
    const maxScroll = getMaxScroll();
    const ratio = maxScroll > 0 ? clamp(scrollY / maxScroll, 0, 1) : 0;
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };

  const applyContainedEffects = (scrollY: number): void => {
    if (prefersReducedMotion) return;

    const vh = window.innerHeight;
    const halfVh = vh * 0.5;

    // 1. Subtle contained parallax strictly for decorative elements inside overflow-hidden boxes
    for (const item of parallaxItems) {
      const { el, amount } = item;
      if (el.offsetParent === null || amount === 0) continue;

      const rect = el.getBoundingClientRect();
      const baseTop = rect.top - item.lastY;
      const baseBottom = baseTop + rect.height;

      if (baseBottom < -180 || baseTop > vh + 180) {
        continue;
      }

      const baseCenter = baseTop + rect.height * 0.5;
      const progress = clamp((baseCenter - halfVh) / halfVh, -1.2, 1.2);
      const nextY = progress * amount;

      el.style.transform = `translate3d(0, ${nextY.toFixed(2)}px, 0)`;
      item.lastY = nextY;
    }

    // 2. Subtle internal dot-grid drift on locked .bg-tech-dots panels (border stays 100% fixed)
    if (techDotSurfaces.length > 0) {
      const dotOffset = ((scrollY * 0.08) % 18).toFixed(2);
      for (const surface of techDotSurfaces) {
        surface.style.backgroundPosition = `0px ${dotOffset}px`;
      }
    }
  };

  const ensureLoopRunning = (): void => {
    if (rafId !== null) return;
    lastFrameTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  };

  const tick = (now: number): void => {
    const dt = clamp((now - lastFrameTime) / 1000, 0.008, 0.05);
    lastFrameTime = now;

    const maxScroll = getMaxScroll();
    targetY = clamp(targetY, 0, maxScroll);

    // 1. Advance programmatic anchor glide OR silky wheel inertia
    if (activeTween) {
      const elapsed = now - activeTween.startTime;
      const t = clamp(elapsed / activeTween.duration, 0, 1);
      // Fast-launch, velvety deceleration easeOutQuart
      const eased = 1 - Math.pow(1 - t, 3.8);
      currentY = activeTween.startY + (activeTween.endY - activeTween.startY) * eased;
      targetY = currentY;

      writeWindowScroll(currentY);

      if (t >= 1) {
        currentY = activeTween.endY;
        targetY = activeTween.endY;
        writeWindowScroll(currentY);
        activeTween = null;
        lockedNavKey = null;
      }
    } else if (useWheelInertia) {
      const diff = targetY - currentY;
      if (Math.abs(diff) > 0.35) {
        const factor = 1 - Math.exp(-wheelStiffness * dt);
        currentY += diff * factor;
        writeWindowScroll(currentY);
      } else if (Math.abs(diff) > 0) {
        currentY = targetY;
        writeWindowScroll(currentY);
      }
    } else {
      currentY = window.scrollY;
      targetY = currentY;
    }

    // 2. Drive crisp progress bar, directional reveals, contained accents, and active nav spy
    updateProgressBar(currentY);
    checkReveals(true);
    applyContainedEffects(currentY);

    if (isHomePage && lockedNavKey === null) {
      const resolved = resolveActiveSection(currentY);
      if (resolved !== currentActiveNav) {
        setActiveNav(resolved, true);
      }
    }

    // 3. Continue rAF smoothly until inertia fully settles
    const hasScrollDelta = Math.abs(targetY - currentY) > 0.35;
    if (activeTween || hasScrollDelta) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  // ==================== INPUT HANDLERS ====================
  const cancelAnchorGlide = (): void => {
    if (activeTween) {
      activeTween = null;
      lockedNavKey = null;
    }
  };

  if (useWheelInertia) {
    window.addEventListener(
      'wheel',
      (e: WheelEvent) => {
        if (e.ctrlKey || e.metaKey) return;
        if (document.querySelector('dialog[open]')) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        if (canInnerElementScroll(e.target, e.deltaY)) return;

        e.preventDefault();
        cancelAnchorGlide();

        let delta = e.deltaY;
        if (e.deltaMode === 1) delta *= 34;
        else if (e.deltaMode === 2) delta *= window.innerHeight * 0.85;

        const now = performance.now();
        const sinceLastWheel = now - lastWheelTime;
        lastWheelTime = now;

        const isFineTrackpad = e.deltaMode === 0 && Math.abs(e.deltaY) < 42 && sinceLastWheel < 40;
        wheelStiffness = isFineTrackpad ? 9.2 : 6.4;

        const multiplier = isFineTrackpad ? 1.05 : 1.18;
        targetY = clamp(targetY + delta * multiplier, 0, getMaxScroll());

        ensureLoopRunning();
      },
      { passive: false }
    );
  }

  // Native scroll sync (handles scrollbar drag, touch swipe, keyboard scroll, find-in-page)
  window.addEventListener(
    'scroll',
    () => {
      const nativeY = window.scrollY;
      if (Math.abs(nativeY - lastWrittenY) <= 2 && performance.now() - lastWriteTime < 140) {
        return;
      }
      currentY = nativeY;
      targetY = nativeY;
      if (activeTween) {
        cancelAnchorGlide();
      }
      ensureLoopRunning();
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerdown',
    (e: PointerEvent) => {
      if (e.clientX >= document.documentElement.clientWidth) {
        currentY = window.scrollY;
        targetY = currentY;
      }
      cancelAnchorGlide();
    },
    { passive: true }
  );

  window.addEventListener(
    'touchstart',
    () => {
      currentY = window.scrollY;
      targetY = currentY;
      cancelAnchorGlide();
    },
    { passive: true }
  );

  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (
      e.key === 'ArrowDown' ||
      e.key === 'ArrowUp' ||
      e.key === 'PageDown' ||
      e.key === 'PageUp' ||
      e.key === 'Home' ||
      e.key === 'End' ||
      (e.key === ' ' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement))
    ) {
      currentY = window.scrollY;
      targetY = currentY;
      cancelAnchorGlide();
    }
  });

  // ==================== SMOOTH ANCHOR SCROLLING + INSTANT BLUE HIGHLIGHT ====================
  const smoothScrollTo = (destY: number, navKey?: NavKey): void => {
    const clampedDest = clamp(destY, 0, getMaxScroll());

    if (navKey && isHomePage) {
      lockedNavKey = navKey;
      setActiveNav(navKey, true);
    }

    if (prefersReducedMotion) {
      writeWindowScroll(clampedDest);
      currentY = clampedDest;
      targetY = clampedDest;
      lockedNavKey = null;
      updateProgressBar(clampedDest);
      return;
    }

    const startY = window.scrollY;
    const distance = Math.abs(clampedDest - startY);

    if (distance < 4) {
      lockedNavKey = null;
      return;
    }

    const duration = clamp(540 + distance * 0.2, 580, 1080);
    currentY = startY;
    targetY = clampedDest;
    activeTween = {
      startY,
      endY: clampedDest,
      startTime: performance.now(),
      duration,
    };
    ensureLoopRunning();
  };

  document.addEventListener('click', (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    const target = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!target) return;

    const rawHref = target.getAttribute('href');
    if (!rawHref || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(target.href, window.location.href);
    } catch {
      return;
    }

    if (parsedUrl.origin !== window.location.origin) return;

    const isSamePath = normalizePath(parsedUrl.pathname) === normalizePath(window.location.pathname);
    if (!isSamePath) return;

    const hash = parsedUrl.hash;
    const isHomeTopTrigger =
      !hash &&
      isHomePage &&
      (target.getAttribute('data-nav-key') === 'home' || target.hasAttribute('data-home-top-link'));

    if (isHomeTopTrigger) {
      e.preventDefault();
      if (window.location.hash) {
        history.replaceState(null, '', parsedUrl.pathname);
      }
      smoothScrollTo(0, 'home');
      return;
    }

    if (!hash) return;

    if (hash === '#top') {
      e.preventDefault();
      if (window.location.hash) {
        history.replaceState(null, '', parsedUrl.pathname);
      }
      smoothScrollTo(0, isHomePage ? 'home' : undefined);
      return;
    }

    const sectionId = decodeURIComponent(hash.slice(1));
    const sectionEl = document.getElementById(sectionId);
    if (!sectionEl) return;

    e.preventDefault();
    const mappedKey = HASH_TO_NAV[hash.toLowerCase()];
    const sectionTop = sectionEl.getBoundingClientRect().top + window.scrollY;
    const destY = sectionTop - getHeaderOffset();

    history.replaceState(null, '', `${parsedUrl.pathname}${hash}`);
    smoothScrollTo(destY, mappedKey);
  });

  if (langSwitcher && isHomePage) {
    langSwitcher.addEventListener('click', () => {
      if (window.location.hash) {
        const baseHref = langSwitcher.getAttribute('href')?.split('#')[0] || '';
        if (baseHref) {
          langSwitcher.setAttribute('href', `${baseHref}${window.location.hash}`);
        }
      }
    });
  }

  // ==================== INITIALIZATION, HASH LANDING & RESIZE ====================
  const handleResize = (): void => {
    targetY = clamp(targetY, 0, getMaxScroll());
    syncNavIndicator(false);
    checkReveals(false);
    updateProgressBar(window.scrollY);
    applyContainedEffects(window.scrollY);
  };

  window.addEventListener('resize', handleResize, { passive: true });

  if (typeof ResizeObserver !== 'undefined') {
    const bodyObserver = new ResizeObserver(() => {
      targetY = clamp(targetY, 0, getMaxScroll());
      checkReveals(false);
      updateProgressBar(window.scrollY);
    });
    bodyObserver.observe(document.body);
  }

  const initialHash = window.location.hash.toLowerCase();
  if (isHomePage && initialHash && HASH_TO_NAV[initialHash]) {
    const targetNav = HASH_TO_NAV[initialHash];
    setActiveNav(targetNav, false);

    const sectionEl = document.getElementById(initialHash.slice(1));
    if (sectionEl) {
      window.requestAnimationFrame(() => {
        const sectionTop = sectionEl.getBoundingClientRect().top + window.scrollY;
        const adjustedY = clamp(sectionTop - getHeaderOffset(), 0, getMaxScroll());
        writeWindowScroll(adjustedY);
        currentY = adjustedY;
        targetY = adjustedY;
        setActiveNav(targetNav, false);
        checkReveals(false);
        updateProgressBar(adjustedY);
        applyContainedEffects(adjustedY);
      });
    }
  } else {
    const initialKey = isHomePage ? resolveActiveSection(window.scrollY) : defaultNav;
    setActiveNav(initialKey, false);
    window.requestAnimationFrame(() => {
      checkReveals(false);
      updateProgressBar(window.scrollY);
      applyContainedEffects(window.scrollY);
    });
  }

  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    document.fonts.ready.then(() => {
      syncNavIndicator(false);
    });
  }

  window.addEventListener('hashchange', () => {
    if (!isHomePage) return;
    const hash = window.location.hash.toLowerCase();
    const mapped = HASH_TO_NAV[hash];
    if (mapped) {
      setActiveNav(mapped, true);
    } else if (!hash) {
      setActiveNav('home', true);
    }
  });
}
