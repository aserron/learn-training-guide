import { DOMAIN_META, RESOURCE_TYPE_META, type DomainId, type ResourceTypeId } from '../lib/taxonomy';

type StudyStatus = '' | 'to-try' | 'in-progress' | 'practiced';
type GroupMode = 'type' | 'domain' | 'none';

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
  group: GroupMode;
}

const USER_STATE_KEY = 'learndir-user-state';
const GROUP_MODE_KEY = 'learndir-group-mode';

function isGroupMode(value: string | null): value is GroupMode {
  return value === 'type' || value === 'domain' || value === 'none';
}

function loadGroupMode(urlParam: string | null): GroupMode {
  if (isGroupMode(urlParam)) return urlParam;
  try {
    const stored = localStorage.getItem(GROUP_MODE_KEY);
    if (isGroupMode(stored)) return stored;
  } catch {
    // Ignore storage access errors.
  }
  return 'type';
}

function saveGroupMode(mode: GroupMode): void {
  try {
    localStorage.setItem(GROUP_MODE_KEY, mode);
  } catch {
    // Ignore storage access errors.
  }
}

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
  const flatGrid = document.getElementById('flat-grid');
  const groupedContainer = document.getElementById('grouped-container');

  const domainTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-domain]'));
  const presetBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-preset]'));
  const groupBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-group-mode]'));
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
    group: loadGroupMode(params.get('group')),
  };

  let renderedGroupMode: GroupMode | null = null;
  let groupSections: Array<{
    key: string;
    details: HTMLDetailsElement;
    countEl: HTMLElement;
    cards: HTMLElement[];
  }> = [];

  function mountGroupLayout(mode: GroupMode): void {
    if (renderedGroupMode === mode) return;
    renderedGroupMode = mode;

    if (mode === 'none' || !groupedContainer || !flatGrid) {
      if (flatGrid) {
        const frag = document.createDocumentFragment();
        for (const card of cards) frag.appendChild(card);
        flatGrid.appendChild(frag);
        flatGrid.hidden = false;
      }
      if (groupedContainer) {
        groupedContainer.innerHTML = '';
        groupedContainer.hidden = true;
      }
      groupSections = [];
      return;
    }

    const definitions =
      mode === 'type'
        ? (Object.entries(RESOURCE_TYPE_META) as [ResourceTypeId, (typeof RESOURCE_TYPE_META)[ResourceTypeId]][]).map(
            ([key, meta]) => ({ key, title: meta.groupTitle, description: meta.description })
          )
        : (Object.entries(DOMAIN_META) as [DomainId, (typeof DOMAIN_META)[DomainId]][]).map(([key, meta]) => ({
            key,
            title: meta.label,
            description: meta.description,
          }));

    const buckets = new Map<string, HTMLElement[]>();
    for (const def of definitions) buckets.set(def.key, []);

    for (const card of cards) {
      const key = mode === 'type' ? (card.dataset.type ?? '') : (card.dataset.domain ?? '');
      const list = buckets.get(key);
      if (list) list.push(card);
    }

    groupedContainer.innerHTML = '';
    groupSections = [];
    const containerFrag = document.createDocumentFragment();

    for (const def of definitions) {
      const groupCards = buckets.get(def.key) ?? [];
      if (groupCards.length === 0) continue;

      const details = document.createElement('details');
      details.className = 'resource-group';
      details.open = true;
      details.dataset.groupKey = def.key;

      const summary = document.createElement('summary');
      summary.className = 'resource-group-header';

      const headingWrap = document.createElement('div');
      headingWrap.className = 'resource-group-heading';

      const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      chevron.setAttribute('width', '16');
      chevron.setAttribute('height', '16');
      chevron.setAttribute('viewBox', '0 0 24 24');
      chevron.setAttribute('fill', 'none');
      chevron.setAttribute('stroke', 'currentColor');
      chevron.setAttribute('stroke-width', '2');
      chevron.setAttribute('stroke-linecap', 'round');
      chevron.setAttribute('stroke-linejoin', 'round');
      chevron.setAttribute('aria-hidden', 'true');
      chevron.classList.add('resource-group-chevron');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'm9 18 6-6-6-6');
      chevron.appendChild(path);

      const textWrap = document.createElement('div');
      const titleEl = document.createElement('h2');
      titleEl.className = 'resource-group-title';
      titleEl.textContent = def.title;

      const descEl = document.createElement('p');
      descEl.className = 'resource-group-desc';
      descEl.textContent = def.description;

      textWrap.append(titleEl, descEl);
      headingWrap.append(chevron, textWrap);

      const countEl = document.createElement('span');
      countEl.className = 'resource-group-count';

      summary.append(headingWrap, countEl);

      const grid = document.createElement('div');
      grid.className = 'resource-group-grid';
      const gridFrag = document.createDocumentFragment();
      for (const card of groupCards) gridFrag.appendChild(card);
      grid.appendChild(gridFrag);

      details.append(summary, grid);
      containerFrag.appendChild(details);
      groupSections.push({ key: def.key, details, countEl, cards: groupCards });
    }

    groupedContainer.appendChild(containerFrag);
    flatGrid.hidden = true;
    groupedContainer.hidden = false;
  }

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
    if (filters.group !== 'type') next.set('group', filters.group);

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

    for (const btn of groupBtns) {
      btn.setAttribute('aria-pressed', (btn.dataset.groupMode ?? '') === filters.group ? 'true' : 'false');
    }
  }

  function applyFilters(): void {
    mountGroupLayout(filters.group);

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

    if (filters.group !== 'none' && groupedContainer) {
      for (const section of groupSections) {
        let groupVisible = 0;
        for (const card of section.cards) {
          if (!card.hidden) groupVisible += 1;
        }
        section.details.hidden = groupVisible === 0;
        section.countEl.textContent =
          groupVisible === section.cards.length
            ? `${groupVisible}`
            : `${groupVisible} / ${section.cards.length}`;
      }
      groupedContainer.hidden = visible === 0;
    } else if (flatGrid) {
      flatGrid.hidden = visible === 0;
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

  // Grouping mode switcher (By Type / By Domain / Flat Grid)
  for (const btn of groupBtns) {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.groupMode ?? null;
      if (!isGroupMode(mode) || filters.group === mode) return;
      filters.group = mode;
      saveGroupMode(mode);
      applyFilters();
    });
  }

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
