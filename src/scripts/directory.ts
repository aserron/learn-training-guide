type StudyStatus = '' | 'to-try' | 'in-progress' | 'practiced';

interface UserState {
  bookmarks: string[];
  statuses: Record<string, Exclude<StudyStatus, ''>>;
}

interface FilterState {
  q: string;
  domain: string;
  type: string;
  difficulty: string;
  pricing: string;
  bestFor: string;
  status: string;
  saved: boolean;
  preset: string;
}

const USER_STATE_KEY = 'learndir-user-state';

function loadUserState(): UserState {
  try {
    const raw = localStorage.getItem(USER_STATE_KEY);
    if (!raw) return { bookmarks: [], statuses: {} };
    const parsed = JSON.parse(raw) as Partial<UserState>;
    const bookmarks = Array.isArray(parsed.bookmarks)
      ? parsed.bookmarks.filter((item): item is string => typeof item === 'string')
      : [];
    const statuses: Record<string, Exclude<StudyStatus, ''>> = {};
    if (parsed.statuses && typeof parsed.statuses === 'object') {
      for (const [slug, val] of Object.entries(parsed.statuses)) {
        if (val === 'to-try' || val === 'in-progress' || val === 'practiced') {
          statuses[slug] = val;
        }
      }
    }
    return { bookmarks: Array.from(new Set(bookmarks)), statuses };
  } catch {
    return { bookmarks: [], statuses: {} };
  }
}

function saveUserState(state: UserState): void {
  try {
    localStorage.setItem(USER_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy mode errors cleanly.
  }
}

export function initDirectory(): void {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-resource-card]'));
  if (cards.length === 0) return;

  const searchInput = document.getElementById('resource-search') as HTMLInputElement | null;
  const searchClear = document.getElementById('search-clear') as HTMLButtonElement | null;
  const typeSelect = document.getElementById('filter-type') as HTMLSelectElement | null;
  const difficultySelect = document.getElementById('filter-difficulty') as HTMLSelectElement | null;
  const pricingSelect = document.getElementById('filter-pricing') as HTMLSelectElement | null;
  const statusFilterSelect = document.getElementById('filter-status') as HTMLSelectElement | null;
  const savedToggle = document.getElementById('filter-saved') as HTMLButtonElement | null;
  const savedCountEl = document.getElementById('saved-count');
  const resetBtn = document.getElementById('reset-filters') as HTMLButtonElement | null;
  const emptyResetBtn = document.getElementById('empty-reset-btn') as HTMLButtonElement | null;
  const emptyState = document.getElementById('empty-state');
  const visibleCountEl = document.getElementById('visible-count');
  const totalCountEl = document.getElementById('total-count');

  const domainTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-domain]'));
  const presetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-preset]'));
  const topicChips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-topic-chip]'));
  const bookmarkBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-bookmark-btn]'));
  const statusSelects = Array.from(document.querySelectorAll<HTMLSelectElement>('[data-status-select]'));

  let userState = loadUserState();

  const params = new URLSearchParams(window.location.search);
  const filters: FilterState = {
    q: params.get('q') ?? '',
    domain: params.get('domain') ?? '',
    type: params.get('type') ?? '',
    difficulty: params.get('difficulty') ?? '',
    pricing: params.get('pricing') ?? '',
    bestFor: params.get('bestFor') ?? '',
    status: params.get('status') ?? '',
    saved: params.get('saved') === '1',
    preset: params.get('preset') ?? '',
  };

  function syncUrl(): void {
    const next = new URLSearchParams();
    if (filters.q.trim()) next.set('q', filters.q.trim());
    if (filters.domain) next.set('domain', filters.domain);
    if (filters.type) next.set('type', filters.type);
    if (filters.difficulty) next.set('difficulty', filters.difficulty);
    if (filters.pricing) next.set('pricing', filters.pricing);
    if (filters.bestFor) next.set('bestFor', filters.bestFor);
    if (filters.status) next.set('status', filters.status);
    if (filters.saved) next.set('saved', '1');
    if (filters.preset) next.set('preset', filters.preset);

    const qs = next.toString();
    const target = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', target);
  }

  function syncUserControls(): void {
    const bookmarkSet = new Set(userState.bookmarks);
    if (savedCountEl) {
      savedCountEl.textContent = `(${bookmarkSet.size})`;
    }

    for (const btn of bookmarkBtns) {
      const slug = btn.dataset.bookmarkBtn ?? '';
      const active = bookmarkSet.has(slug);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      const svg = btn.querySelector('svg');
      if (svg) svg.setAttribute('fill', active ? 'currentColor' : 'none');
    }

    for (const sel of statusSelects) {
      const slug = sel.dataset.statusSelect ?? '';
      const current = userState.statuses[slug] ?? '';
      sel.value = current;
      sel.dataset.state = current;
    }
  }

  function syncFilterControls(): void {
    if (searchInput && searchInput.value !== filters.q) {
      searchInput.value = filters.q;
    }
    if (searchClear) {
      searchClear.classList.toggle('visible', filters.q.length > 0);
    }
    if (typeSelect) typeSelect.value = filters.type;
    if (difficultySelect) difficultySelect.value = filters.difficulty;
    if (pricingSelect) pricingSelect.value = filters.pricing;
    if (statusFilterSelect) statusFilterSelect.value = filters.status;
    if (savedToggle) savedToggle.setAttribute('aria-pressed', filters.saved ? 'true' : 'false');

    for (const tab of domainTabs) {
      tab.setAttribute('aria-pressed', (tab.dataset.domain ?? '') === filters.domain ? 'true' : 'false');
    }

    for (const btn of presetBtns) {
      btn.setAttribute('aria-pressed', (btn.dataset.preset ?? '') === filters.preset ? 'true' : 'false');
    }
  }

  function applyFilters(): void {
    const queryTerms = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const bookmarkSet = new Set(userState.bookmarks);
    let visible = 0;

    for (const card of cards) {
      const slug = card.dataset.slug ?? '';
      const domain = card.dataset.domain ?? '';
      const type = card.dataset.type ?? '';
      const difficulty = card.dataset.difficulty ?? '';
      const pricing = card.dataset.pricing ?? '';
      const bestForList = (card.dataset.bestfor ?? '').split(',').filter(Boolean);
      const searchText = card.dataset.search ?? '';
      const cardStatus = userState.statuses[slug] ?? '';

      let match = true;

      if (filters.domain && domain !== filters.domain) match = false;
      if (match && filters.type && type !== filters.type) match = false;
      if (match && filters.difficulty && difficulty !== filters.difficulty && difficulty !== 'all-levels') {
        match = false;
      }
      if (match && filters.pricing && pricing !== filters.pricing) match = false;
      if (match && filters.bestFor && !bestForList.includes(filters.bestFor)) match = false;
      if (match && filters.status && cardStatus !== filters.status) match = false;
      if (match && filters.saved && !bookmarkSet.has(slug)) match = false;

      if (match && queryTerms.length > 0) {
        for (const term of queryTerms) {
          if (!searchText.includes(term)) {
            match = false;
            break;
          }
        }
      }

      card.hidden = !match;
      if (match) visible += 1;
    }

    if (visibleCountEl) visibleCountEl.textContent = String(visible);
    if (totalCountEl) totalCountEl.textContent = String(cards.length);
    if (emptyState) emptyState.hidden = visible > 0;

    syncFilterControls();
    syncUrl();
  }

  function resetAllFilters(): void {
    filters.q = '';
    filters.domain = '';
    filters.type = '';
    filters.difficulty = '';
    filters.pricing = '';
    filters.bestFor = '';
    filters.status = '';
    filters.saved = false;
    filters.preset = '';
    applyFilters();
  }

  // Search input listeners
  searchInput?.addEventListener('input', () => {
    filters.q = searchInput.value;
    applyFilters();
  });

  searchClear?.addEventListener('click', () => {
    filters.q = '';
    applyFilters();
    searchInput?.focus();
  });

  // Domain tabs
  for (const tab of domainTabs) {
    tab.addEventListener('click', () => {
      filters.domain = tab.dataset.domain ?? '';
      filters.preset = '';
      applyFilters();
    });
  }

  // Quick Prep Presets
  for (const btn of presetBtns) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.preset ?? '';
      if (filters.preset === id) {
        filters.preset = '';
        filters.domain = '';
        filters.bestFor = '';
        filters.pricing = '';
        filters.type = '';
      } else {
        filters.preset = id;
        filters.domain = btn.dataset.presetDomain ?? '';
        filters.bestFor = btn.dataset.presetBestfor ?? '';
        filters.pricing = btn.dataset.presetPricing ?? '';
        filters.type = btn.dataset.presetType ?? '';
      }
      applyFilters();
    });
  }

  // Facet dropdowns
  typeSelect?.addEventListener('change', () => {
    filters.type = typeSelect.value;
    filters.preset = '';
    applyFilters();
  });

  difficultySelect?.addEventListener('change', () => {
    filters.difficulty = difficultySelect.value;
    applyFilters();
  });

  pricingSelect?.addEventListener('change', () => {
    filters.pricing = pricingSelect.value;
    filters.preset = '';
    applyFilters();
  });

  statusFilterSelect?.addEventListener('change', () => {
    filters.status = statusFilterSelect.value;
    applyFilters();
  });

  savedToggle?.addEventListener('click', () => {
    filters.saved = !filters.saved;
    applyFilters();
  });

  resetBtn?.addEventListener('click', resetAllFilters);
  emptyResetBtn?.addEventListener('click', resetAllFilters);

  // Clicking a topic tag filters by that topic
  for (const chip of topicChips) {
    chip.addEventListener('click', () => {
      const topic = chip.dataset.topicChip ?? '';
      if (!topic) return;
      filters.q = topic;
      applyFilters();
      searchInput?.focus();
    });
  }

  // Bookmarks
  for (const btn of bookmarkBtns) {
    btn.addEventListener('click', () => {
      const slug = btn.dataset.bookmarkBtn ?? '';
      if (!slug) return;
      const set = new Set(userState.bookmarks);
      if (set.has(slug)) {
        set.delete(slug);
      } else {
        set.add(slug);
      }
      userState.bookmarks = Array.from(set);
      saveUserState(userState);
      syncUserControls();
      if (filters.saved) applyFilters();
    });
  }

  // Per-card status selector
  for (const sel of statusSelects) {
    sel.addEventListener('change', () => {
      const slug = sel.dataset.statusSelect ?? '';
      const val = sel.value as StudyStatus;
      if (!slug) return;
      if (val === 'to-try' || val === 'in-progress' || val === 'practiced') {
        userState.statuses[slug] = val;
      } else {
        delete userState.statuses[slug];
      }
      saveUserState(userState);
      syncUserControls();
      if (filters.status) applyFilters();
    });
  }

  // Keyboard shortcuts: "/" focuses search, "Escape" clears search when focused
  document.addEventListener('keydown', (event) => {
    const active = document.activeElement;
    const isTyping =
      active instanceof HTMLInputElement ||
      active instanceof HTMLTextAreaElement ||
      active instanceof HTMLSelectElement;

    if (event.key === '/' && !isTyping) {
      event.preventDefault();
      searchInput?.focus();
    } else if (event.key === 'Escape' && active === searchInput && filters.q) {
      filters.q = '';
      applyFilters();
    }
  });

  // Native <dialog> Backup & Restore modal
  const backupDialog = document.getElementById('backup-dialog') as HTMLDialogElement | null;
  const openBackupBtn = document.getElementById('open-backup-dialog');
  const backupTextarea = document.getElementById('backup-json') as HTMLTextAreaElement | null;
  const copyBackupBtn = document.getElementById('copy-backup-btn');
  const importBackupBtn = document.getElementById('import-backup-btn');
  const backupFeedback = document.getElementById('backup-feedback');

  function setFeedback(message: string): void {
    if (backupFeedback) backupFeedback.textContent = message;
  }

  openBackupBtn?.addEventListener('click', () => {
    if (!backupDialog) return;
    if (backupTextarea) {
      backupTextarea.value = JSON.stringify(userState, null, 2);
    }
    setFeedback('');
    backupDialog.showModal();
  });

  copyBackupBtn?.addEventListener('click', async () => {
    if (!backupTextarea) return;
    try {
      await navigator.clipboard.writeText(backupTextarea.value);
      setFeedback('Copied JSON to clipboard.');
    } catch {
      backupTextarea.select();
      setFeedback('Select and copy the JSON above.');
    }
  });

  importBackupBtn?.addEventListener('click', () => {
    if (!backupTextarea) return;
    try {
      const parsed = JSON.parse(backupTextarea.value) as Partial<UserState>;
      const bookmarks = Array.isArray(parsed.bookmarks)
        ? parsed.bookmarks.filter((item): item is string => typeof item === 'string')
        : [];
      const statuses: Record<string, Exclude<StudyStatus, ''>> = {};
      if (parsed.statuses && typeof parsed.statuses === 'object') {
        for (const [slug, val] of Object.entries(parsed.statuses)) {
          if (val === 'to-try' || val === 'in-progress' || val === 'practiced') {
            statuses[slug] = val;
          }
        }
      }
      userState = { bookmarks: Array.from(new Set(bookmarks)), statuses };
      saveUserState(userState);
      syncUserControls();
      applyFilters();
      setFeedback(`Imported ${userState.bookmarks.length} bookmarks and ${Object.keys(userState.statuses).length} statuses.`);
    } catch {
      setFeedback('Invalid JSON format. Check syntax and try again.');
    }
  });

  // Progressive fallback for light-dismiss on browsers without closedBy support (e.g. Safari)
  if (backupDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e: PointerEvent, dialog: HTMLDialogElement): boolean => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    backupDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, backupDialog);
    });
    backupDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, backupDialog)) backupDialog.close();
    });
  }

  backupDialog?.addEventListener('close', () => {
    backupDialog.returnValue = '';
  });

  // Initial sync
  syncUserControls();
  applyFilters();
}
