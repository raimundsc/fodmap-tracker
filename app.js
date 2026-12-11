(() => {
  const STORAGE_KEY = 'fodmap_daily_v1';

  // --- Date helpers (always local timezone, never UTC-shifted) ---
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(key, delta) {
    const dt = parseDateKey(key);
    dt.setDate(dt.getDate() + delta);
    return toDateKey(dt);
  }

  function formatDateHeading(key) {
    const todayKey = toDateKey(new Date());
    const yesterdayKey = addDays(todayKey, -1);
    const dt = parseDateKey(key);
    const shortFull = dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    if (key === todayKey) return { main: 'Today', sub: shortFull };
    if (key === yesterdayKey) return { main: 'Yesterday', sub: shortFull };
    return {
      main: dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
      sub: String(dt.getFullYear())
    };
  }

  // --- Realistic 14-day sample data so correlations are immediately visible ---
  function buildSampleData() {
    const today = toDateKey(new Date());
    const pattern = [
      // offsetDays, feeling, symptoms, foods, note
      [-13, 4, [], ['eggs', 'rice', 'chicken', 'spinach', 'berries'], 'Simple low-FODMAP day, felt light.'],
      [-12, 2, ['bloating', 'gas'], ['garlic', 'onion', 'wheat-bread', 'chicken'], 'Pasta with garlic sauce at dinner.'],
      [-11, 3, ['bloating'], ['oats', 'rice', 'fish', 'carrot'], 'Still slightly bloated in the morning.'],
      [-10, 5, [], ['eggs', 'potato', 'fish', 'cucumber', 'citrus'], 'Great energy and zero discomfort.'],
      [-9, 2, ['bloating', 'cramping', 'gas'], ['garlic', 'wheat-bread', 'milk', 'apple'], 'Cappuccino + sandwich + apple snack.'],
      [-8, 3, ['fatigue'], ['rice', 'tofu-firm', 'zucchini', 'berries'], 'Recovered by evening.'],
      [-7, 4, [], ['eggs', 'gf-bread', 'hard-cheese', 'spinach', 'chicken'], 'Calm stomach all day.'],
      [-6, 1, ['bloating', 'cramping', 'urgency'], ['onion', 'garlic', 'beans', 'ice-cream'], 'Burrito bowl + ice cream — rough night.'],
      [-5, 2, ['bloating', 'fatigue'], ['sourdough', 'chicken', 'carrot', 'rice'], 'Hangover from yesterday’s dinner.'],
      [-4, 4, [], ['eggs', 'potato', 'fish', 'spinach', 'banana-unripe'], 'Back to baseline.'],
      [-3, 5, [], ['lactose-free-milk', 'rice', 'chicken', 'zucchini', 'berries'], 'Swapped to lactose-free milk, felt great.'],
      [-2, 2, ['bloating', 'gas'], ['garlic', 'onion', 'mushrooms', 'wheat-bread'], 'Mushroom garlic pasta out with friends.'],
      [-1, 4, [], ['eggs', 'rice', 'fish', 'cucumber', 'citrus'], 'Clean low-FODMAP reset day.'],
      [0, 4, [], ['eggs', 'lactose-free-milk', 'rice', 'berries'], 'Feeling steady today.']
    ];

    const logs = {};
    pattern.forEach(([offset, feeling, symptoms, foods, note]) => {
      logs[addDays(today, offset)] = { feeling, symptoms, foods, note };
    });

    return {
      isDemo: true,
      foods: window.DEFAULT_FOODS.map(f => ({ ...f, custom: false })),
      favorites: ['garlic', 'onion', 'wheat-bread', 'milk', 'rice', 'eggs', 'chicken', 'lactose-free-milk'],
      logs
    };
  }

  // --- State ---
  let state = loadState();
  let activeView = 'today';
  let selectedDate = toDateKey(new Date());
  let todayFilter = 'all';
  let todaySearch = '';
  let libraryFilter = 'all';
  let librarySearch = '';
  let insightsLag = 0; // 0 = same day, 1 = next day (+24h)
  let toastTimer = null;

  function mergeDefaultFoods(savedFoods) {
    const defaultMap = new Map(window.DEFAULT_FOODS.map(f => [f.id, f]));
    const seen = new Set();
    const merged = savedFoods.map(f => {
      seen.add(f.id);
      const def = defaultMap.get(f.id);
      if (!def) return f;
      return { ...f, emoji: def.emoji || f.emoji, icon: def.icon || f.icon };
    });
    window.DEFAULT_FOODS.forEach(def => {
      if (!seen.has(def.id)) {
        merged.push({ ...def, custom: false });
      }
    });
    return merged;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.foods) && parsed.logs) {
          return {
            isDemo: Boolean(parsed.isDemo),
            foods: mergeDefaultFoods(parsed.foods),
            favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
            logs: parsed.logs
          };
        }
      }
    } catch (err) {
      console.warn('Could not read localStorage, initializing sample state:', err);
    }
    const sample = buildSampleData();
    saveState(sample);
    return sample;
  }

  function renderFoodIcon(food, size = 'md') {
    const sizeCls = size === 'sm' ? ' sm' : '';
    if (food && food.icon) {
      return `<span class="food-icon-wrap${sizeCls}"><img class="food-icon" src="${escapeHtml(food.icon)}" alt="" aria-hidden="true" loading="lazy" /></span>`;
    }
    const fallback = (food && food.emoji) ? food.emoji : '🍽️';
    return `<span class="food-icon-wrap${sizeCls}"><span class="food-emoji" aria-hidden="true">${fallback}</span></span>`;
  }

  function saveState(next = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {
      showToast('Storage full — consider exporting backup');
    }
  }

  function getDayLog(dateKey) {
    return state.logs[dateKey] || { feeling: null, symptoms: [], foods: [], note: '' };
  }

  function updateDayLog(dateKey, updater) {
    const current = getDayLog(dateKey);
    const updated = updater({
      feeling: current.feeling,
      symptoms: [...current.symptoms],
      foods: [...current.foods],
      note: current.note || ''
    });

    const isEmpty =
      updated.feeling === null &&
      updated.symptoms.length === 0 &&
      updated.foods.length === 0 &&
      !updated.note.trim();

    if (isEmpty) {
      delete state.logs[dateKey];
    } else {
      state.logs[dateKey] = updated;
    }
    saveState();
  }

  function getFoodMap() {
    const map = new Map();
    state.foods.forEach(f => map.set(f.id, f));
    return map;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  // --- Header & View Switching ---
  const VIEW_META = {
    today: { title: 'Today', subtitle: 'Daily FODMAP & gut check' },
    insights: { title: 'Insights', subtitle: 'Food-to-feeling correlations' },
    history: { title: 'History', subtitle: 'Your daily timeline' },
    foods: { title: 'Foods', subtitle: 'Pin frequent foods & add custom' }
  };

  function switchView(view) {
    activeView = view;
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${view}`).classList.add('active');

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });

    document.getElementById('header-title').textContent = VIEW_META[view].title;
    document.getElementById('header-subtitle').textContent = VIEW_META[view].subtitle;

    renderActiveView();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function renderActiveView() {
    document.getElementById('demo-banner').classList.toggle('hidden', !state.isDemo);
    if (activeView === 'today') renderToday();
    if (activeView === 'insights') renderInsights();
    if (activeView === 'history') renderHistory();
    if (activeView === 'foods') renderFoodsLibrary();
  }

  // --- VIEW 1: TODAY ---
  function renderToday() {
    const todayKey = toDateKey(new Date());
    const heading = formatDateHeading(selectedDate);
    document.getElementById('current-date-label').textContent = heading.main;
    document.getElementById('current-date-sub').textContent = heading.sub;
    document.getElementById('next-day-btn').disabled = selectedDate >= todayKey;

    const log = getDayLog(selectedDate);
    const foodMap = getFoodMap();

    // Summary counts
    let high = 0, mod = 0, low = 0;
    log.foods.forEach(id => {
      const f = foodMap.get(id);
      if (!f) return;
      if (f.level === 'high') high++;
      else if (f.level === 'moderate') mod++;
      else low++;
    });
    document.getElementById('count-high').textContent = high;
    document.getElementById('count-moderate').textContent = mod;
    document.getElementById('count-low').textContent = low;

    const feelingPill = document.getElementById('summary-feeling-pill');
    const feelingStatus = document.getElementById('feeling-status-label');
    if (log.feeling) {
      const fObj = window.FEELING_LEVELS.find(x => x.value === log.feeling);
      feelingPill.textContent = `${fObj.emoji} ${fObj.label}`;
      feelingPill.style.background = fObj.bg;
      feelingPill.style.color = fObj.color;
      feelingPill.style.borderColor = fObj.color + '44';
      feelingStatus.textContent = `${fObj.value}/5 · ${fObj.label}`;
    } else {
      feelingPill.textContent = 'Not rated';
      feelingPill.style.background = '';
      feelingPill.style.color = '';
      feelingPill.style.borderColor = '';
      feelingStatus.textContent = 'Tap to rate';
    }

    // Feeling buttons
    const scaleEl = document.getElementById('feeling-scale');
    scaleEl.innerHTML = window.FEELING_LEVELS.map(level => {
      const isSelected = log.feeling === level.value;
      return `
        <button type="button"
          class="feeling-btn ${isSelected ? 'selected' : ''}"
          data-feeling="${level.value}"
          style="--sel-color:${level.color}; --sel-bg:${level.bg}"
          aria-pressed="${isSelected}">
          <span class="emoji">${level.emoji}</span>
          <span class="label">${level.label}</span>
        </button>
      `;
    }).join('');

    // Symptoms chips
    const symEl = document.getElementById('symptom-chips');
    symEl.innerHTML = window.SYMPTOMS.map(sym => {
      const isSelected = log.symptoms.includes(sym.id);
      return `
        <button type="button" class="symptom-chip ${isSelected ? 'selected' : ''}" data-symptom="${sym.id}">
          ${sym.label}
        </button>
      `;
    }).join('');

    // Note
    const noteInput = document.getElementById('daily-note-input');
    if (document.activeElement !== noteInput) {
      noteInput.value = log.note || '';
    }

    // Selected foods wrap
    const selectedWrap = document.getElementById('selected-foods-wrap');
    const selectedList = document.getElementById('selected-foods-list');
    if (log.foods.length > 0) {
      selectedWrap.classList.remove('hidden');
      selectedList.innerHTML = log.foods.map(id => {
        const f = foodMap.get(id);
        if (!f) return '';
        return `
          <button type="button" class="logged-chip ${f.level}" data-toggle-food="${f.id}">
            ${renderFoodIcon(f, 'sm')}
            <span>${escapeHtml(f.name)}</span>
            <span class="x-mark">✕</span>
          </button>
        `;
      }).join('');
    } else {
      selectedWrap.classList.add('hidden');
      selectedList.innerHTML = '';
    }

    // Food picker list (pinned favorites first, then High -> Moderate -> Low)
    const favSet = new Set(state.favorites);
    const levelOrder = { high: 0, moderate: 1, low: 2 };
    const q = todaySearch.trim().toLowerCase();

    const filtered = state.foods
      .filter(f => (todayFilter === 'all' ? true : f.level === todayFilter))
      .filter(f => !q || f.name.toLowerCase().includes(q) || f.group.toLowerCase().includes(q) || (f.category || '').toLowerCase().includes(q))
      .sort((a, b) => {
        const aFav = favSet.has(a.id) ? 0 : 1;
        const bFav = favSet.has(b.id) ? 0 : 1;
        if (aFav !== bFav) return aFav - bFav;
        if (levelOrder[a.level] !== levelOrder[b.level]) return levelOrder[a.level] - levelOrder[b.level];
        return a.name.localeCompare(b.name);
      });

    const listEl = document.getElementById('today-food-list');
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No matching foods. Tap <strong>+ Custom</strong> to add one.</div>`;
    } else {
      listEl.innerHTML = filtered.map(f => {
        const isLogged = log.foods.includes(f.id);
        const isFav = favSet.has(f.id);
        const meta = f.level === 'low' ? 'Low FODMAP' : `${f.group}`;
        return `
          <button type="button" class="food-row ${isLogged ? 'logged' : ''}" data-toggle-food="${f.id}">
            <div class="food-row-main">
              ${renderFoodIcon(f)}
              <div>
                <div class="food-name">${isFav ? '★ ' : ''}${escapeHtml(f.name)}</div>
                <div class="food-meta">${escapeHtml(meta)}</div>
              </div>
            </div>
            <div class="food-row-right">
              <span class="level-badge ${f.level}">${f.level === 'moderate' ? 'Mod' : f.level}</span>
              <span class="check-circle">${isLogged ? '✓' : ''}</span>
            </div>
          </button>
        `;
      }).join('');
    }
  }

  // --- VIEW 2: INSIGHTS & CORRELATIONS ---
  function renderInsights() {
    const foodMap = getFoodMap();
    const dates = Object.keys(state.logs).sort();
    const ratedDays = dates.filter(d => state.logs[d].feeling !== null);

    document.getElementById('insights-days-count').textContent = `${ratedDays.length} rated day${ratedDays.length === 1 ? '' : 's'}`;
    document.getElementById('lag-caption').textContent = insightsLag === 0
      ? 'Compares foods eaten with how you felt that same day.'
      : 'Compares foods eaten with how you felt the next day (+24h).';

    // Build paired observations: foodDay -> feelingDay (foodDay + lag)
    const pairs = [];
    dates.forEach(foodDate => {
      const feelingDate = insightsLag === 0 ? foodDate : addDays(foodDate, 1);
      const foodLog = state.logs[foodDate];
      const feelingLog = state.logs[feelingDate];
      if (!foodLog || !feelingLog || feelingLog.feeling === null) return;
      if (foodLog.foods.length === 0) return;

      let highCount = 0;
      let modCount = 0;
      const groups = new Set();
      foodLog.foods.forEach(id => {
        const f = foodMap.get(id);
        if (!f) return;
        if (f.level === 'high') highCount++;
        if (f.level === 'moderate') modCount++;
        if (f.level !== 'low' && f.group && f.group !== 'Low') groups.add(f.group);
      });

      pairs.push({
        foodDate,
        feelingDate,
        feeling: feelingLog.feeling,
        foods: foodLog.foods,
        highCount,
        modCount,
        groups: Array.from(groups)
      });
    });

    // 1. High vs Low FODMAP Impact
    const impactEl = document.getElementById('impact-content');
    const highDays = pairs.filter(p => p.highCount > 0);
    const lowOnlyDays = pairs.filter(p => p.highCount === 0);

    if (pairs.length < 2) {
      impactEl.innerHTML = `<div class="empty-state">Log foods and how you feel for at least 2 days to see High vs. Low FODMAP impact.</div>`;
    } else {
      const avgHigh = highDays.length ? avg(highDays.map(p => p.feeling)) : null;
      const avgLow = lowOnlyDays.length ? avg(lowOnlyDays.map(p => p.feeling)) : null;

      let callout = 'Keep logging both High and Low FODMAP days to measure the difference.';
      if (avgHigh !== null && avgLow !== null) {
        const diff = avgLow - avgHigh;
        const whenText = insightsLag === 0 ? 'on days you eat' : 'the day after eating';
        if (diff >= 0.4) {
          callout = `You feel <strong>${diff.toFixed(1)} points worse</strong> ${whenText} High FODMAP foods.`;
        } else if (diff <= -0.4) {
          callout = `So far, High FODMAP foods haven’t lowered your feeling score (${insightsLag === 0 ? 'same day' : 'next day'}).`;
        } else {
          callout = `Your feeling score is similar between High and Low FODMAP days (${diff >= 0 ? '-' : '+'}${Math.abs(diff).toFixed(1)} pts).`;
        }
      }

      impactEl.innerHTML = `
        <div class="impact-grid">
          <div class="impact-box high">
            <div class="impact-label">With High FODMAP</div>
            <div class="impact-score">${avgHigh !== null ? avgHigh.toFixed(1) : '—'}<span style="font-size:14px;font-weight:600;opacity:.7">/5</span></div>
            <div class="impact-sub">${highDays.length} day${highDays.length === 1 ? '' : 's'}</div>
          </div>
          <div class="impact-box low">
            <div class="impact-label">No High FODMAP</div>
            <div class="impact-score">${avgLow !== null ? avgLow.toFixed(1) : '—'}<span style="font-size:14px;font-weight:600;opacity:.7">/5</span></div>
            <div class="impact-sub">${lowOnlyDays.length} day${lowOnlyDays.length === 1 ? '' : 's'}</div>
          </div>
        </div>
        <div class="impact-callout">${callout}</div>
      `;
    }

    // 2. 14-Day Pattern SVG Chart
    renderTrendChart();

    // 3. Suspected Trigger Foods
    const triggerEl = document.getElementById('trigger-foods-list');
    const overallAvg = pairs.length ? avg(pairs.map(p => p.feeling)) : 3;
    const foodStats = [];

    state.foods.forEach(food => {
      const withFood = pairs.filter(p => p.foods.includes(food.id));
      if (withFood.length < 2) return;
      const withoutFood = pairs.filter(p => !p.foods.includes(food.id));
      const avgWith = avg(withFood.map(p => p.feeling));
      const avgWithout = withoutFood.length ? avg(withoutFood.map(p => p.feeling)) : overallAvg;
      const delta = avgWith - avgWithout; // negative = worse feeling when eaten
      foodStats.push({ food, count: withFood.length, avgWith, avgWithout, delta });
    });

    // Sort by biggest negative impact vs days without, then lowest avg feeling
    foodStats.sort((a, b) => a.delta - b.delta || a.avgWith - b.avgWith);

    const topTriggers = foodStats
      .filter(s => s.delta <= -0.25 || (s.food.level !== 'low' && s.avgWith <= 3.2))
      .slice(0, 6);
    if (topTriggers.length === 0) {
      triggerEl.innerHTML = `<div class="empty-state">No clear trigger patterns yet. Foods eaten on 2+ rated days appear here.</div>`;
    } else {
      triggerEl.innerHTML = topTriggers.map(item => {
        const badgeStyle = scorePillStyle(item.avgWith);
        const diffText = item.delta < -0.15
          ? `${item.delta.toFixed(1)} vs days without`
          : 'near baseline';
        return `
          <div class="trigger-row">
            <div class="food-row-main">
              ${renderFoodIcon(item.food)}
              <div>
                <div class="food-name">${escapeHtml(item.food.name)}</div>
                <div class="food-meta">${item.food.level === 'low' ? 'Low' : escapeHtml(item.food.group)} · ${item.count}× logged · ${diffText}</div>
              </div>
            </div>
            <span class="trigger-score-pill" style="${badgeStyle}">${item.avgWith.toFixed(1)} / 5</span>
          </div>
        `;
      }).join('');
    }

    // 4. FODMAP Group Sensitivity
    const groupEl = document.getElementById('group-sensitivity-list');
    const groupRows = window.FODMAP_GROUPS.map(g => {
      const matched = pairs.filter(p => p.groups.includes(g.id));
      return {
        ...g,
        count: matched.length,
        avgScore: matched.length ? avg(matched.map(p => p.feeling)) : null
      };
    }).filter(g => g.count > 0)
      .sort((a, b) => a.avgScore - b.avgScore);

    if (groupRows.length === 0) {
      groupEl.innerHTML = `<div class="empty-state">Log High or Moderate FODMAP foods to compare sensitivity across Fructans, Lactose, Fructose, GOS, and Polyols.</div>`;
    } else {
      groupEl.innerHTML = groupRows.map(g => {
        const pct = Math.max(12, Math.round((g.avgScore / 5) * 100));
        const barColor = g.avgScore <= 2.5 ? '#D64545' : g.avgScore <= 3.5 ? '#D98A24' : '#267A4D';
        return `
          <div class="group-bar-row">
            <div class="group-bar-head">
              <strong>${g.label} <span style="font-weight:400;color:var(--text-muted)">(${g.count}d)</span></strong>
              <span style="font-weight:700;color:${barColor}">${g.avgScore.toFixed(1)} / 5</span>
            </div>
            <div class="group-bar-track">
              <div class="group-bar-fill" style="width:${pct}%;background:${barColor}"></div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  function renderTrendChart() {
    const container = document.getElementById('trend-chart');
    const foodMap = getFoodMap();
    const today = toDateKey(new Date());
    const days = [];
    for (let i = 13; i >= 0; i--) {
      const key = addDays(today, -i);
      const log = state.logs[key];
      let highCount = 0;
      if (log && log.foods) {
        log.foods.forEach(id => {
          const f = foodMap.get(id);
          if (f && f.level === 'high') highCount++;
        });
      }
      const dt = parseDateKey(key);
      days.push({
        key,
        label: dt.getDate(),
        feeling: log ? log.feeling : null,
        highCount
      });
    }

    const W = 420, H = 156;
    const padL = 22, padR = 12, padT = 16, padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const step = plotW / days.length;
    const maxHigh = Math.max(3, ...days.map(d => d.highCount));

    // Horizontal grid lines for feeling 1..5
    let gridSvg = '';
    [1, 3, 5].forEach(val => {
      const y = padT + plotH - ((val - 1) / 4) * plotH;
      gridSvg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E5EAE4" stroke-dasharray="3 3" />`;
      gridSvg += `<text x="4" y="${y + 4}" font-size="10" fill="#7B8A80">${val}</text>`;
    });

    // Bars for High FODMAP count
    let barsSvg = '';
    let linePoints = [];
    let dotsSvg = '';
    let labelsSvg = '';

    days.forEach((d, idx) => {
      const cx = padL + idx * step + step / 2;
      if (d.highCount > 0) {
        const barH = (d.highCount / maxHigh) * (plotH * 0.85);
        const barW = Math.min(14, step * 0.52);
        barsSvg += `<rect x="${cx - barW / 2}" y="${padT + plotH - barH}" width="${barW}" height="${barH}" rx="4" fill="#F3B8B8" />`;
      }

      if (d.feeling !== null) {
        const y = padT + plotH - ((d.feeling - 1) / 4) * plotH;
        linePoints.push(`${cx},${y}`);
        const dotColor = d.feeling <= 2 ? '#D64545' : d.feeling === 3 ? '#C9971A' : '#2E5A44';
        dotsSvg += `<circle cx="${cx}" cy="${y}" r="4.2" fill="${dotColor}" stroke="#FFFFFF" stroke-width="1.8" />`;
      }

      if (idx % 2 === 0 || idx === days.length - 1) {
        labelsSvg += `<text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#6F7D74">${d.label}</text>`;
      }
    });

    const polylineSvg = linePoints.length >= 2
      ? `<polyline fill="none" stroke="#2E5A44" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" points="${linePoints.join(' ')}" />`
      : '';

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="14-day High FODMAP count vs daily feeling score">
        ${gridSvg}
        ${barsSvg}
        ${polylineSvg}
        ${dotsSvg}
        ${labelsSvg}
      </svg>
    `;
  }

  // --- VIEW 3: HISTORY ---
  function renderHistory() {
    const listEl = document.getElementById('history-list');
    const foodMap = getFoodMap();
    const dates = Object.keys(state.logs).sort().reverse();

    if (dates.length === 0) {
      listEl.innerHTML = `<div class="card"><div class="empty-state">No days logged yet. Start by rating how you feel and tapping foods in <strong>Today</strong>.</div></div>`;
      return;
    }

    listEl.innerHTML = dates.map(dateKey => {
      const log = state.logs[dateKey];
      const heading = formatDateHeading(dateKey);
      const feelingObj = log.feeling ? window.FEELING_LEVELS.find(x => x.value === log.feeling) : null;

      const foodTags = log.foods.map(id => {
        const f = foodMap.get(id);
        if (!f) return '';
        return `<span class="mini-tag ${f.level}">${renderFoodIcon(f, 'sm')}<span>${escapeHtml(f.name)}</span></span>`;
      }).join('');

      const symptomLabels = log.symptoms
        .map(id => window.SYMPTOMS.find(s => s.id === id)?.label)
        .filter(Boolean);

      return `
        <div class="history-card" data-jump-date="${dateKey}">
          <div class="history-head">
            <div class="history-date">${heading.main}${heading.main === 'Today' || heading.main === 'Yesterday' ? ` · <span style="font-weight:500;color:var(--text-muted)">${heading.sub}</span>` : ''}</div>
            ${feelingObj
              ? `<span class="history-feeling" style="background:${feelingObj.bg};color:${feelingObj.color}">${feelingObj.emoji} ${feelingObj.label}</span>`
              : `<span class="history-feeling" style="background:var(--surface-muted);color:var(--text-muted)">Not rated</span>`
            }
          </div>
          ${foodTags ? `<div class="history-foods">${foodTags}</div>` : `<div class="food-meta">No foods logged</div>`}
          ${symptomLabels.length ? `<div class="history-symptoms">Symptoms: ${symptomLabels.join(', ')}</div>` : ''}
          ${log.note ? `<div class="history-note">“${escapeHtml(log.note)}”</div>` : ''}
        </div>
      `;
    }).join('');
  }

  // --- VIEW 4: FOODS LIBRARY ---
  function renderFoodsLibrary() {
    const favSet = new Set(state.favorites);
    const q = librarySearch.trim().toLowerCase();
    const levelOrder = { high: 0, moderate: 1, low: 2 };

    const filtered = state.foods
      .filter(f => (libraryFilter === 'all' ? true : f.level === libraryFilter))
      .filter(f => !q || f.name.toLowerCase().includes(q) || f.group.toLowerCase().includes(q))
      .sort((a, b) => {
        const aFav = favSet.has(a.id) ? 0 : 1;
        const bFav = favSet.has(b.id) ? 0 : 1;
        if (aFav !== bFav) return aFav - bFav;
        if (levelOrder[a.level] !== levelOrder[b.level]) return levelOrder[a.level] - levelOrder[b.level];
        return a.name.localeCompare(b.name);
      });

    const listEl = document.getElementById('library-food-list');
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No foods match that filter.</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(f => {
      const isFav = favSet.has(f.id);
      const meta = f.level === 'low' ? 'Low FODMAP' : `${f.group}${f.custom ? ' · Custom' : ''}`;
      return `
        <div class="food-row" style="cursor:default">
          <div class="food-row-main">
            ${renderFoodIcon(f)}
            <div>
              <div class="food-name">${escapeHtml(f.name)}</div>
              <div class="food-meta">${escapeHtml(meta)}</div>
            </div>
          </div>
          <div class="food-row-right">
            <span class="level-badge ${f.level}">${f.level === 'moderate' ? 'Mod' : f.level}</span>
            <button type="button" class="star-btn ${isFav ? 'starred' : ''}" data-star-food="${f.id}" aria-label="Pin food">★</button>
            ${f.custom ? `<button type="button" class="delete-food-btn" data-delete-food="${f.id}" aria-label="Delete custom food">✕</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  // --- Utilities ---
  function avg(nums) {
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  }

  function scorePillStyle(score) {
    if (score <= 2.4) return 'background:#FCECEC;color:#D64545;';
    if (score <= 3.4) return 'background:#FDF3E3;color:#C97A16;';
    return 'background:#E7F5ED;color:#267A4D;';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // --- Modals ---
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  // --- Event Listeners ---
  function bindEvents() {
    // Bottom tab bar
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    // Date navigation
    document.getElementById('prev-day-btn').addEventListener('click', () => {
      selectedDate = addDays(selectedDate, -1);
      renderToday();
    });
    document.getElementById('next-day-btn').addEventListener('click', () => {
      const todayKey = toDateKey(new Date());
      if (selectedDate < todayKey) {
        selectedDate = addDays(selectedDate, 1);
        renderToday();
      }
    });
    document.getElementById('jump-today-btn').addEventListener('click', () => {
      selectedDate = toDateKey(new Date());
      renderToday();
    });

    // Feeling scale
    document.getElementById('feeling-scale').addEventListener('click', e => {
      const btn = e.target.closest('[data-feeling]');
      if (!btn) return;
      const val = Number(btn.dataset.feeling);
      updateDayLog(selectedDate, log => {
        log.feeling = log.feeling === val ? null : val;
        return log;
      });
      renderToday();
    });

    // Symptoms
    document.getElementById('symptom-chips').addEventListener('click', e => {
      const btn = e.target.closest('[data-symptom]');
      if (!btn) return;
      const sym = btn.dataset.symptom;
      updateDayLog(selectedDate, log => {
        const idx = log.symptoms.indexOf(sym);
        if (idx >= 0) log.symptoms.splice(idx, 1);
        else log.symptoms.push(sym);
        return log;
      });
      renderToday();
    });

    // Note input
    document.getElementById('daily-note-input').addEventListener('input', e => {
      const text = e.target.value;
      updateDayLog(selectedDate, log => {
        log.note = text;
        return log;
      });
    });

    // Toggle food on today view (both selected chips and list rows)
    const handleToggleFood = e => {
      const btn = e.target.closest('[data-toggle-food]');
      if (!btn) return;
      const foodId = btn.dataset.toggleFood;
      updateDayLog(selectedDate, log => {
        const idx = log.foods.indexOf(foodId);
        if (idx >= 0) log.foods.splice(idx, 1);
        else log.foods.push(foodId);
        return log;
      });
      renderToday();
    };
    document.getElementById('today-food-list').addEventListener('click', handleToggleFood);
    document.getElementById('selected-foods-list').addEventListener('click', handleToggleFood);

    // Today search & filter
    document.getElementById('today-food-search').addEventListener('input', e => {
      todaySearch = e.target.value;
      renderToday();
    });
    document.getElementById('today-level-filter').addEventListener('click', e => {
      const btn = e.target.closest('[data-level]');
      if (!btn) return;
      todayFilter = btn.dataset.level;
      document.querySelectorAll('#today-level-filter .filter-pill').forEach(b => b.classList.toggle('active', b === btn));
      renderToday();
    });

    // Insights lag toggle
    document.getElementById('lag-toggle').addEventListener('click', e => {
      const btn = e.target.closest('[data-lag]');
      if (!btn) return;
      insightsLag = Number(btn.dataset.lag);
      document.querySelectorAll('#lag-toggle .seg-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderInsights();
    });

    // History card jump
    document.getElementById('history-list').addEventListener('click', e => {
      const card = e.target.closest('[data-jump-date]');
      if (!card) return;
      selectedDate = card.dataset.jumpDate;
      switchView('today');
    });

    // Foods library search, filter, star, delete
    document.getElementById('library-food-search').addEventListener('input', e => {
      librarySearch = e.target.value;
      renderFoodsLibrary();
    });
    document.getElementById('library-level-filter').addEventListener('click', e => {
      const btn = e.target.closest('[data-level]');
      if (!btn) return;
      libraryFilter = btn.dataset.level;
      document.querySelectorAll('#library-level-filter .filter-pill').forEach(b => b.classList.toggle('active', b === btn));
      renderFoodsLibrary();
    });
    document.getElementById('library-food-list').addEventListener('click', e => {
      const starBtn = e.target.closest('[data-star-food]');
      if (starBtn) {
        const id = starBtn.dataset.starFood;
        const idx = state.favorites.indexOf(id);
        if (idx >= 0) state.favorites.splice(idx, 1);
        else state.favorites.push(id);
        saveState();
        renderFoodsLibrary();
        return;
      }
      const delBtn = e.target.closest('[data-delete-food]');
      if (delBtn) {
        const id = delBtn.dataset.deleteFood;
        state.foods = state.foods.filter(f => f.id !== id);
        state.favorites = state.favorites.filter(x => x !== id);
        saveState();
        renderFoodsLibrary();
        showToast('Custom food removed');
      }
    });

    // Add Custom Food modal
    const openAddFood = () => {
      document.getElementById('add-food-form').reset();
      document.getElementById('new-food-group-field').classList.remove('hidden');
      openModal('add-food-modal');
      setTimeout(() => document.getElementById('new-food-name').focus(), 50);
    };
    document.getElementById('quick-add-food-btn').addEventListener('click', openAddFood);
    document.getElementById('foods-add-btn').addEventListener('click', openAddFood);

    document.getElementById('new-food-level-group').addEventListener('change', e => {
      const isLow = e.target.value === 'low';
      document.getElementById('new-food-group-field').classList.toggle('hidden', isLow);
    });

    document.getElementById('add-food-form').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('new-food-name').value.trim();
      if (!name) return;
      const level = document.querySelector('input[name="foodLevel"]:checked').value;
      const group = level === 'low' ? 'Low' : document.getElementById('new-food-group').value;
      const id = 'custom-' + Date.now();

      state.foods.unshift({ id, name, level, group, category: 'Custom', custom: true });
      state.favorites.unshift(id);
      if (activeView === 'today') {
        updateDayLog(selectedDate, log => {
          log.foods.push(id);
          return log;
        });
      }
      saveState();
      closeModal('add-food-modal');
      renderActiveView();
      showToast(`Added "${name}"`);
    });

    // Settings modal
    document.getElementById('open-settings-btn').addEventListener('click', () => openModal('settings-modal'));

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });

    // Demo banner "Start fresh"
    document.getElementById('clear-demo-btn').addEventListener('click', () => {
      state.isDemo = false;
      state.logs = {};
      saveState();
      selectedDate = toDateKey(new Date());
      renderActiveView();
      showToast('Cleared sample data — ready for your own logs!');
    });

    // Settings actions
    document.getElementById('export-data-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fodmap-daily-backup-${toDateKey(new Date())}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup exported');
    });

    document.getElementById('import-data-input').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.foods) || !parsed.logs) {
            throw new Error('Invalid backup format');
          }
          state = {
            isDemo: false,
            foods: parsed.foods,
            favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
            logs: parsed.logs
          };
          saveState();
          closeModal('settings-modal');
          renderActiveView();
          showToast('Backup imported!');
        } catch (err) {
          showToast('Could not import file — invalid JSON');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('load-sample-btn').addEventListener('click', () => {
      state = buildSampleData();
      saveState();
      selectedDate = toDateKey(new Date());
      closeModal('settings-modal');
      renderActiveView();
      showToast('Loaded 14-day sample data');
    });

    document.getElementById('clear-all-btn').addEventListener('click', () => {
      if (!confirm('Clear all daily logs from this device?')) return;
      state.isDemo = false;
      state.logs = {};
      saveState();
      closeModal('settings-modal');
      renderActiveView();
      showToast('All logs cleared');
    });
  }

  // --- Boot ---
  bindEvents();
  renderActiveView();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
