(() => {
  'use strict';

  const MAP_WIDTH = 2864;
  const MAP_HEIGHT = 2560;
  const MAX_GUILDS = 8;
  const STORAGE_KEY = 'siege_war_map_state_v1';

  const PRESET_COLORS = [
    '#e63946', // Red
    '#2563eb', // Blue
    '#16a34a', // Green
    '#d97706', // Amber
    '#9333ea', // Purple
    '#0891b2', // Cyan
    '#db2777', // Pink
    '#4f46e5', // Indigo
  ];

  // Exact white rectangle coordinates (x, y, w=199, h=34) detected from 攻城戰地圖.png (2864x2560)
  // kx, ky represent the castle center for SVG road lines and clickable hitboxes
  const NODES = [
    { id: 'high',   name: '高級據點',   tier: 'high', rect: { x: 1366, y: 977,  w: 199, h: 34 }, kx: 1465, ky: 1135 },
    { id: 'mid1',   name: '中級據點1',  tier: 'mid',  rect: { x: 998,  y: 757,  w: 199, h: 34 }, kx: 1097, ky: 895  },
    { id: 'mid2',   name: '中級據點2',  tier: 'mid',  rect: { x: 886,  y: 1392, w: 199, h: 34 }, kx: 985,  ky: 1530 },
    { id: 'mid3',   name: '中級據點3',  tier: 'mid',  rect: { x: 1669, y: 1424, w: 199, h: 34 }, kx: 1768, ky: 1562 },
    { id: 'mid4',   name: '中級據點4',  tier: 'mid',  rect: { x: 1810, y: 863,  w: 199, h: 34 }, kx: 1909, ky: 1001 },
    { id: 'low1',   name: '低級據點1',  tier: 'low',  rect: { x: 1033, y: 98,   w: 199, h: 34 }, kx: 1132, ky: 222  },
    { id: 'low2',   name: '低級據點2',  tier: 'low',  rect: { x: 363,  y: 367,  w: 199, h: 34 }, kx: 462,  ky: 491  },
    { id: 'low3',   name: '低級據點3',  tier: 'low',  rect: { x: 496,  y: 729,  w: 199, h: 34 }, kx: 595,  ky: 853  },
    { id: 'low4',   name: '低級據點4',  tier: 'low',  rect: { x: 164,  y: 1143, w: 199, h: 34 }, kx: 263,  ky: 1267 },
    { id: 'low5',   name: '低級據點5',  tier: 'low',  rect: { x: 407,  y: 1543, w: 199, h: 34 }, kx: 506,  ky: 1667 },
    { id: 'low6',   name: '低級據點6',  tier: 'low',  rect: { x: 628,  y: 1974, w: 199, h: 34 }, kx: 727,  ky: 2098 },
    { id: 'low7',   name: '低級據點7',  tier: 'low',  rect: { x: 1201, y: 1719, w: 199, h: 34 }, kx: 1300, ky: 1843 },
    { id: 'low8',   name: '低級據點8',  tier: 'low',  rect: { x: 1077, y: 2128, w: 199, h: 34 }, kx: 1176, ky: 2252 },
    { id: 'low9',   name: '低級據點9',  tier: 'low',  rect: { x: 1621, y: 2349, w: 199, h: 34 }, kx: 1720, ky: 2468 },
    { id: 'low10',  name: '低級據點10', tier: 'low',  rect: { x: 1936, y: 1834, w: 199, h: 34 }, kx: 2035, ky: 1958 },
    { id: 'low11',  name: '低級據點11', tier: 'low',  rect: { x: 2086, y: 1212, w: 199, h: 34 }, kx: 2185, ky: 1336 },
    { id: 'low12',  name: '低級據點12', tier: 'low',  rect: { x: 2458, y: 1042, w: 199, h: 34 }, kx: 2557, ky: 1166 },
    { id: 'low13',  name: '低級據點13', tier: 'low',  rect: { x: 2557, y: 663,  w: 199, h: 34 }, kx: 2656, ky: 787  },
    { id: 'low14',  name: '低級據點14', tier: 'low',  rect: { x: 2174, y: 444,  w: 199, h: 34 }, kx: 2273, ky: 568  },
    { id: 'low15',  name: '低級據點15', tier: 'low',  rect: { x: 1935, y: 128,  w: 199, h: 34 }, kx: 2034, ky: 252  },
    { id: 'low16',  name: '低級據點16', tier: 'low',  rect: { x: 1489, y: 346,  w: 199, h: 34 }, kx: 1588, ky: 470  },
  ];

  // Verified undirected road connections from 攻城戰地圖.png
  const EDGES = [
    ['high', 'mid1'],
    ['high', 'mid2'],
    ['high', 'mid3'],
    ['high', 'mid4'],
    ['mid1', 'low2'],
    ['mid1', 'low3'],
    ['mid1', 'low16'],
    ['mid2', 'low3'],
    ['mid2', 'low6'],
    ['mid2', 'low7'],
    ['mid3', 'low7'],
    ['mid3', 'low10'],
    ['mid3', 'low11'],
    ['mid4', 'low11'],
    ['mid4', 'low13'],
    ['mid4', 'low16'],
    ['low1', 'low2'],
    ['low1', 'low16'],
    ['low3', 'low4'],
    ['low4', 'low5'],
    ['low5', 'low6'],
    ['low6', 'low7'],
    ['low6', 'low8'],
    ['low7', 'low8'],
    ['low8', 'low9'],
    ['low8', 'low10'],
    ['low9', 'low10'],
    ['low11', 'low12'],
    ['low12', 'low13'],
    ['low13', 'low14'],
    ['low14', 'low15'],
    ['low14', 'low16'],
    ['low15', 'low16'],
  ];

  const NODE_MAP = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const ADJACENCY = Object.fromEntries(NODES.map((n) => [n.id, []]));
  EDGES.forEach(([a, b]) => {
    ADJACENCY[a].push(b);
    ADJACENCY[b].push(a);
  });

  const TIER_LABEL = {
    high: '高級據點',
    mid: '中級據點',
    low: '低級據點',
  };

  // Application State
  let state = {
    guilds: [], // { id, name, color }
    occupations: {}, // nodeId -> guildId
    strategyArrows: [], // { id, guildId, fromId: string|null, toId: string }
    selectedNodeId: null,
    mode: 'inspect', // 'inspect' | 'paint' | 'arrow'
    paintGuildId: null, // null = 空選（清除佔領）, or guildId
    arrowSourceId: null,
    pendingAirdropTargetId: null,
    showEdges: true,
    calcHighlight: null, // { pathEdges: Array<[string,string]>, highlightNodes: Set<string> }
    annihilationPlan: null, // { days: Array<{day, actions}>, currentDay: number, targetNodes: Set, timerId: number|null }
  };

  // Pan & Zoom State
  const view = {
    scale: 1,
    panX: 0,
    panY: 0,
    baseWidth: 800,
    baseHeight: 715,
    isDragging: false,
    dragMoved: false,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
  };

  // DOM Elements
  const mapViewport = document.getElementById('mapViewport');
  const mapStage = document.getElementById('mapStage');
  const mapSvg = document.getElementById('mapSvg');
  const mapNodesLayer = document.getElementById('mapNodesLayer');
  const mapHint = document.getElementById('mapHint');
  const zoomLabel = document.getElementById('zoomLabel');

  const btnModeInspect = document.getElementById('btnModeInspect');
  const btnModePaint = document.getElementById('btnModePaint');
  const btnModeArrow = document.getElementById('btnModeArrow');
  const chkShowEdges = document.getElementById('chkShowEdges');

  const btnZoomIn = document.getElementById('btnZoomIn');
  const btnZoomOut = document.getElementById('btnZoomOut');
  const btnZoomReset = document.getElementById('btnZoomReset');

  const addGuildForm = document.getElementById('addGuildForm');
  const guildColorInput = document.getElementById('guildColorInput');
  const guildNameInput = document.getElementById('guildNameInput');
  const btnAddGuild = document.getElementById('btnAddGuild');
  const guildCountBadge = document.getElementById('guildCountBadge');
  const guildListEl = document.getElementById('guildList');
  const btnLoadSample = document.getElementById('btnLoadSample');

  const selectedTierBadge = document.getElementById('selectedTierBadge');
  const nodeInspectorBody = document.getElementById('nodeInspectorBody');
  const statsBody = document.getElementById('statsBody');
  const btnClearOccupations = document.getElementById('btnClearOccupations');

  const btnExportPng = document.getElementById('btnExportPng');
  const btnExportJson = document.getElementById('btnExportJson');
  const btnImportJson = document.getElementById('btnImportJson');
  const fileImportJson = document.getElementById('fileImportJson');
  const toastEl = document.getElementById('toast');

  const arrowCountBadge = document.getElementById('arrowCountBadge');
  const btnClearArrows = document.getElementById('btnClearArrows');
  const arrowListEl = document.getElementById('arrowList');

  const airdropModal = document.getElementById('airdropModal');
  const btnCloseAirdropModal = document.getElementById('btnCloseAirdropModal');
  const airdropModalDesc = document.getElementById('airdropModalDesc');
  const airdropGuildList = document.getElementById('airdropGuildList');

  const btnClearCalc = document.getElementById('btnClearCalc');
  const tabCalcSingle = document.getElementById('tabCalcSingle');
  const tabCalcAnnihilate = document.getElementById('tabCalcAnnihilate');
  const calcSinglePane = document.getElementById('calcSinglePane');
  const calcAnnihilatePane = document.getElementById('calcAnnihilatePane');
  const calcSingleGuild = document.getElementById('calcSingleGuild');
  const calcSingleTarget = document.getElementById('calcSingleTarget');
  const btnRunSingleCalc = document.getElementById('btnRunSingleCalc');
  const calcSingleResult = document.getElementById('calcSingleResult');
  const calcRuleLimit = document.getElementById('calcRuleLimit');
  const chkIncludeNeutral = document.getElementById('chkIncludeNeutral');
  const calcAllyCheckboxes = document.getElementById('calcAllyCheckboxes');
  const calcEnemyCheckboxes = document.getElementById('calcEnemyCheckboxes');
  const btnRunAnnihilateCalc = document.getElementById('btnRunAnnihilateCalc');
  const calcAnnihilateResult = document.getElementById('calcAnnihilateResult');

  // Helpers
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function getContrastTextColor(hex) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? '#0f172a' : '#ffffff';
  }

  function getGuildById(id) {
    return state.guilds.find((g) => g.id === id) || null;
  }

  function nextPresetColor() {
    const used = new Set(state.guilds.map((g) => g.color.toLowerCase()));
    return PRESET_COLORS.find((c) => !used.has(c.toLowerCase())) || PRESET_COLORS[state.guilds.length % PRESET_COLORS.length];
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          guilds: state.guilds,
          occupations: state.occupations,
          strategyArrows: state.strategyArrows,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.guilds)) {
        state.guilds = parsed.guilds.slice(0, MAX_GUILDS);
      }
      if (parsed.occupations && typeof parsed.occupations === 'object') {
        state.occupations = parsed.occupations;
      }
      if (Array.isArray(parsed.strategyArrows)) {
        state.strategyArrows = parsed.strategyArrows;
      }
    } catch {
      // Ignore malformed storage
    }
  }

  // Fit map stage into viewport while preserving exact 2864:2560 ratio
  function fitMapStage() {
    const vw = mapViewport.clientWidth;
    const vh = mapViewport.clientHeight;
    if (!vw || !vh) return;

    const padding = 16;
    const availW = Math.max(200, vw - padding * 2);
    const availH = Math.max(200, vh - padding * 2);
    const ratio = MAP_WIDTH / MAP_HEIGHT;

    let w = availW;
    let h = w / ratio;
    if (h > availH) {
      h = availH;
      w = h * ratio;
    }

    view.baseWidth = w;
    view.baseHeight = h;
    applyTransform();
  }

  function getVisualCharLength(text) {
    let units = 0;
    for (const ch of text) {
      units += ch.charCodeAt(0) > 255 ? 1.0 : 0.6;
    }
    return Math.max(1, units);
  }

  function updateLabelFontSizes() {
    const scaledWidth = view.baseWidth * view.scale;
    const scaledHeight = view.baseHeight * view.scale;
    const boxPixelW = (199 / MAP_WIDTH) * scaledWidth;
    const boxPixelH = (34 / MAP_HEIGHT) * scaledHeight;
    const maxByHeight = Math.max(5, (boxPixelH - 3) * 0.82);

    const boxes = mapNodesLayer.querySelectorAll('.node-label-box');
    boxes.forEach((el) => {
      const text = el.textContent || '';
      const maxByWidth = Math.max(5, (boxPixelW - 6) / getVisualCharLength(text));
      const fontSize = Math.min(maxByHeight, maxByWidth);
      el.style.fontSize = `${fontSize.toFixed(1)}px`;
    });
  }

  function applyTransform() {
    mapStage.style.width = `${view.baseWidth * view.scale}px`;
    mapStage.style.height = `${view.baseHeight * view.scale}px`;
    mapStage.style.transform = `translate(${view.panX}px, ${view.panY}px)`;
    zoomLabel.textContent = `${Math.round(view.scale * 100)}%`;
    updateLabelFontSizes();
  }

  function resetView() {
    view.scale = 1;
    view.panX = 0;
    view.panY = 0;
    applyTransform();
  }

  function getArrowEndpoints(arrow) {
    const to = NODE_MAP[arrow.toId];
    if (!to) return null;
    if (!arrow.fromId) {
      // 0-node guild declaring war on a low-tier node
      const x1 = to.kx;
      const y1 = Math.max(24, to.ky - 175);
      const x2 = to.kx;
      const y2 = to.ky - 58;
      return { x1, y1, x2, y2 };
    }
    const from = NODE_MAP[arrow.fromId];
    if (!from) return null;
    const dx = to.kx - from.kx;
    const dy = to.ky - from.ky;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const padStart = 55;
    const padEnd = 62;
    return {
      x1: from.kx + ux * padStart,
      y1: from.ky + uy * padStart,
      x2: to.kx - ux * padEnd,
      y2: to.ky - uy * padEnd,
    };
  }

  function buildArrowHeadPoints(x1, y1, x2, y2, size = 28) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const a1 = angle - Math.PI / 6;
    const a2 = angle + Math.PI / 6;
    const p1x = x2 - size * Math.cos(a1);
    const p1y = y2 - size * Math.sin(a1);
    const p2x = x2 - size * Math.cos(a2);
    const p2y = y2 - size * Math.sin(a2);
    return { p1x, p1y, p2x, p2y, angle };
  }

  function drawSvgArrow(lines, pts, color, options = {}) {
    const {
      opacity = 1,
      arrowId = null,
      title = '',
      glow = true,
      headSize = 34,
    } = options;
    const { x1, y1, x2, y2 } = pts;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const segCount = Math.max(2, Math.min(5, Math.floor(len / 95)));
    const step = 1 / segCount;

    const hitAttrs = arrowId
      ? `class="strategy-arrow-hit" data-arrow-id="${arrowId}"`
      : '';
    const filterAttr = glow ? 'filter="url(#arrowGlow)"' : '';

    let inner = '';
    if (arrowId) {
      inner += `<title>${escapeHtml(title)}（點擊可撤銷）</title>`;
      inner += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="transparent" stroke-width="44" stroke-linecap="round" />`;
    }

    for (let i = 0; i < segCount; i++) {
      const tStart = i * step + step * 0.1;
      const tEnd = (i + 1) * step - step * 0.06;
      const sx = x1 + dx * tStart;
      const sy = y1 + dy * tStart;
      const ex = x1 + dx * tEnd;
      const ey = y1 + dy * tEnd;

      const head = buildArrowHeadPoints(sx, sy, ex, ey, headSize);
      const baseX = ex - headSize * 0.58 * Math.cos(head.angle);
      const baseY = ey - headSize * 0.58 * Math.sin(head.angle);

      inner +=
        `<line x1="${sx}" y1="${sy}" x2="${baseX}" y2="${baseY}" stroke="rgba(15,23,42,0.92)" stroke-width="18" stroke-linecap="round" />` +
        `<line x1="${sx}" y1="${sy}" x2="${baseX}" y2="${baseY}" stroke="#ffffff" stroke-width="12" stroke-linecap="round" />` +
        `<line x1="${sx}" y1="${sy}" x2="${baseX}" y2="${baseY}" stroke="${color}" stroke-width="7" stroke-linecap="round" />` +
        `<polygon points="${ex},${ey} ${head.p1x},${head.p1y} ${head.p2x},${head.p2y}" fill="${color}" stroke="#ffffff" stroke-width="3.5" stroke-linejoin="round" />`;
    }

    lines.push(`<g ${hitAttrs} ${filterAttr} opacity="${opacity}">${inner}</g>`);
  }

  // Render SVG Connections, Strategy Arrows, and Calculator Highlights
  function renderSvg() {
    const selectedId = state.selectedNodeId;
    const neighborSet = selectedId ? new Set(ADJACENCY[selectedId]) : new Set();

    const lines = [
      `<defs>
        <filter id="arrowGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="#ffffff" flood-opacity="0.85" />
          <feDropShadow dx="0" dy="0" stdDeviation="10" flood-color="#facc15" flood-opacity="0.45" />
        </filter>
      </defs>`,
    ];

    if (state.showEdges || selectedId) {
      EDGES.forEach(([aId, bId]) => {
        const a = NODE_MAP[aId];
        const b = NODE_MAP[bId];
        const isHighlighted = selectedId && (aId === selectedId || bId === selectedId);

        if (!state.showEdges && !isHighlighted) return;

        let stroke = 'rgba(255, 255, 255, 0.25)';
        let strokeWidth = 5;
        let dash = '10,8';

        if (isHighlighted) {
          stroke = '#38bdf8';
          strokeWidth = 9;
          dash = 'none';
        }

        lines.push(
          `<line x1="${a.kx}" y1="${a.ky}" x2="${b.kx}" y2="${b.ky}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-dasharray="${dash}" stroke-linecap="round" />`
        );
      });
    }

    // Independent Annihilation Calc Map Mode (hides strategyArrows while active)
    if (state.annihilationPlan) {
      const plan = state.annihilationPlan;
      plan.targetNodes.forEach((nId) => {
        const n = NODE_MAP[nId];
        if (!n) return;
        lines.push(
          `<circle cx="${n.kx}" cy="${n.ky}" r="${n.tier === 'high' ? 132 : n.tier === 'mid' ? 102 : 84}" fill="rgba(239,68,68,0.14)" stroke="#f87171" stroke-width="6" stroke-dasharray="14,8" />`
        );
      });

      // Draw day-by-day advancement arrows in each guild's color
      plan.days.forEach((dayObj) => {
        if (plan.currentDay > 0 && dayObj.day > plan.currentDay) return;
        const isCurrent = plan.currentDay === 0 || dayObj.day === plan.currentDay;
        const opacity = isCurrent ? 1 : 0.35;

        dayObj.actions.forEach((act) => {
          const guild = getGuildById(act.guildId);
          if (!guild) return;
          const pts = getArrowEndpoints({ fromId: act.fromId, toId: act.toId });
          if (!pts) return;
          drawSvgArrow(lines, pts, guild.color, { opacity, glow: isCurrent, headSize: 32 });
        });
      });
    } else {
      // Single-target calculator path highlight (NOT exported to PNG)
      if (state.calcHighlight) {
        state.calcHighlight.pathEdges.forEach(([aId, bId]) => {
          const a = NODE_MAP[aId];
          const b = NODE_MAP[bId];
          if (!a || !b) return;
          lines.push(
            `<line x1="${a.kx}" y1="${a.ky}" x2="${b.kx}" y2="${b.ky}" stroke="#a855f7" stroke-width="14" stroke-linecap="round" opacity="0.88" />`
          );
        });
        state.calcHighlight.highlightNodes.forEach((nId) => {
          const n = NODE_MAP[nId];
          if (!n) return;
          lines.push(
            `<circle cx="${n.kx}" cy="${n.ky}" r="${n.tier === 'high' ? 132 : n.tier === 'mid' ? 102 : 84}" fill="rgba(168,85,247,0.16)" stroke="#c084fc" stroke-width="8" />`
          );
        });
      }

      // Strategy Arrows (hidden during Annihilation Calc mode; exported to PNG)
      state.strategyArrows.forEach((arrow) => {
        const guild = getGuildById(arrow.guildId);
        if (!guild) return;
        const pts = getArrowEndpoints(arrow);
        if (!pts) return;
        const fromName = arrow.fromId ? NODE_MAP[arrow.fromId]?.name : '空降宣戰';
        const toName = NODE_MAP[arrow.toId]?.name || '';
        drawSvgArrow(lines, pts, guild.color, {
          opacity: 1,
          arrowId: arrow.id,
          title: `${guild.name}：${fromName} ➔ ${toName}`,
          glow: true,
          headSize: 34,
        });
      });
    }

    // Arrow source selection ring in Arrow mode
    if (state.mode === 'arrow' && state.arrowSourceId) {
      const src = NODE_MAP[state.arrowSourceId];
      if (src) {
        lines.push(
          `<circle cx="${src.kx}" cy="${src.ky}" r="${src.tier === 'high' ? 132 : src.tier === 'mid' ? 102 : 84}" fill="none" stroke="#f97316" stroke-width="9" />`
        );
      }
    }

    // Highlight selected / neighbor rings around castles
    if (selectedId) {
      const sel = NODE_MAP[selectedId];
      lines.push(
        `<circle cx="${sel.kx}" cy="${sel.ky}" r="${sel.tier === 'high' ? 125 : sel.tier === 'mid' ? 95 : 78}" fill="none" stroke="#facc15" stroke-width="8" />`
      );
      neighborSet.forEach((nbId) => {
        const nb = NODE_MAP[nbId];
        lines.push(
          `<circle cx="${nb.kx}" cy="${nb.ky}" r="${nb.tier === 'high' ? 120 : nb.tier === 'mid' ? 90 : 74}" fill="none" stroke="#38bdf8" stroke-width="6" stroke-dasharray="12,8" />`
        );
      });
    }

    mapSvg.innerHTML = lines.join('');
  }

  // Render Nodes (White Rectangle Labels + Castle Hitboxes)
  function renderNodes() {
    const selectedId = state.selectedNodeId;
    const neighborSet = selectedId ? new Set(ADJACENCY[selectedId]) : new Set();

    mapNodesLayer.innerHTML = '';

    NODES.forEach((node) => {
      const guildId = state.occupations[node.id];
      const guild = guildId ? getGuildById(guildId) : null;

      // White rectangle overlay
      const box = document.createElement('div');
      box.className = 'node-label-box';
      box.dataset.nodeId = node.id;
      box.style.left = `${(node.rect.x / MAP_WIDTH) * 100}%`;
      box.style.top = `${(node.rect.y / MAP_HEIGHT) * 100}%`;
      box.style.width = `${(node.rect.w / MAP_WIDTH) * 100}%`;
      box.style.height = `${(node.rect.h / MAP_HEIGHT) * 100}%`;

      if (guild) {
        box.classList.add('occupied');
        box.style.background = guild.color;
        box.style.color = getContrastTextColor(guild.color);
        box.textContent = guild.name;
        box.title = `${node.name}（${TIER_LABEL[node.tier]}）- 佔領公會：${guild.name}`;
      } else {
        box.textContent = '未佔領';
        box.title = `${node.name}（${TIER_LABEL[node.tier]}）- 尚未佔領`;
      }

      if (selectedId === node.id) box.classList.add('is-selected');
      else if (neighborSet.has(node.id)) box.classList.add('is-neighbor');

      box.addEventListener('click', (e) => {
        e.stopPropagation();
        handleNodeClick(node.id);
      });

      mapNodesLayer.appendChild(box);

      // Castle hitbox for easier clicking
      const hitbox = document.createElement('div');
      hitbox.className = 'node-castle-hitbox';
      hitbox.style.left = `${(node.kx / MAP_WIDTH) * 100}%`;
      hitbox.style.top = `${(node.ky / MAP_HEIGHT) * 100}%`;
      const sizePct = node.tier === 'high' ? 8.5 : node.tier === 'mid' ? 6.5 : 5.5;
      hitbox.style.width = `${sizePct}%`;
      hitbox.style.height = `${sizePct * (MAP_WIDTH / MAP_HEIGHT)}%`;
      hitbox.title = box.title;
      hitbox.addEventListener('click', (e) => {
        e.stopPropagation();
        handleNodeClick(node.id);
      });

      mapNodesLayer.appendChild(hitbox);
    });

    updateLabelFontSizes();
  }

  function handleNodeClick(nodeId) {
    if (view.dragMoved) return;

    if (state.mode === 'paint') {
      if (state.paintGuildId === null) {
        delete state.occupations[nodeId];
      } else {
        state.occupations[nodeId] = state.paintGuildId;
      }
      state.selectedNodeId = nodeId;
      saveState();
      renderAll();
      return;
    }

    if (state.mode === 'arrow') {
      handleArrowNodeClick(nodeId);
      return;
    }

    state.selectedNodeId = state.selectedNodeId === nodeId ? null : nodeId;
    renderAll();
  }

  function openAirdropModal(targetNodeId) {
    if (!state.guilds.length) {
      showToast('請先在右側新增至少一個公會');
      return;
    }
    const targetNode = NODE_MAP[targetNodeId];
    state.pendingAirdropTargetId = targetNodeId;
    airdropModalDesc.textContent = `對「${targetNode.name}」進行空降宣戰，請選擇進攻公會：`;
    airdropGuildList.innerHTML = '';

    // Sort guilds with 0 nodes first for convenience
    const sorted = [...state.guilds].sort((a, b) => {
      const ca = NODES.filter((n) => state.occupations[n.id] === a.id).length;
      const cb = NODES.filter((n) => state.occupations[n.id] === b.id).length;
      return ca - cb;
    });

    sorted.forEach((g) => {
      const ownedCnt = NODES.filter((n) => state.occupations[n.id] === g.id).length;
      const btn = document.createElement('button');
      btn.className = 'assign-btn';
      btn.innerHTML = `<span class="neighbor-dot" style="background:${g.color};flex-shrink:0"></span><span>${escapeHtml(g.name)} (${ownedCnt})</span>`;
      btn.addEventListener('click', () => {
        const dup = state.strategyArrows.some(
          (a) => a.guildId === g.id && a.fromId === null && a.toId === targetNodeId
        );
        if (dup) {
          showToast('此空降宣戰指示已存在');
          closeAirdropModal();
          return;
        }
        state.strategyArrows.push({
          id: `arr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          guildId: g.id,
          fromId: null,
          toId: targetNodeId,
        });
        closeAirdropModal();
        saveState();
        renderAll();
        showToast(`已新增空降宣戰：${g.name} ➔ ${targetNode.name}`);
      });
      airdropGuildList.appendChild(btn);
    });

    airdropModal.classList.remove('hidden');
  }

  function closeAirdropModal() {
    state.pendingAirdropTargetId = null;
    airdropModal.classList.add('hidden');
  }

  function handleArrowNodeClick(nodeId) {
    const clickedNode = NODE_MAP[nodeId];
    const clickedOwnerId = state.occupations[nodeId] || null;

    // Step 1: Selecting source node (or clicking unoccupied low-tier node for airdrop)
    if (!state.arrowSourceId) {
      if (!clickedOwnerId) {
        if (clickedNode.tier === 'low') {
          openAirdropModal(nodeId);
        } else {
          showToast('所選據點無所屬公會，該次指標建立無效（僅低級空地可空降宣戰）');
        }
        return;
      }
      state.arrowSourceId = nodeId;
      renderAll();
      return;
    }

    // Clicking the same node cancels source selection
    if (state.arrowSourceId === nodeId) {
      state.arrowSourceId = null;
      renderAll();
      return;
    }

    const srcGuildId = state.occupations[state.arrowSourceId] || null;
    if (!srcGuildId) {
      state.arrowSourceId = null;
      renderAll();
      showToast('起點據點無所屬公會，該次指標建立無效');
      return;
    }

    // Same guild -> invalid
    if (clickedOwnerId === srcGuildId) {
      state.arrowSourceId = null;
      renderAll();
      showToast('先、後據點屬於同公會，該次指標建立無效');
      return;
    }

    if (!ADJACENCY[state.arrowSourceId].includes(nodeId)) {
      showToast('目標據點必須與起點據點相鄰連通');
      return;
    }

    const dup = state.strategyArrows.some(
      (a) => a.guildId === srcGuildId && a.fromId === state.arrowSourceId && a.toId === nodeId
    );
    if (dup) {
      showToast('此戰略指示箭頭已存在');
      state.arrowSourceId = null;
      renderAll();
      return;
    }

    const fromNode = NODE_MAP[state.arrowSourceId];
    const srcGuild = getGuildById(srcGuildId);
    state.strategyArrows.push({
      id: `arr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      guildId: srcGuildId,
      fromId: state.arrowSourceId,
      toId: nodeId,
    });
    state.arrowSourceId = null;
    saveState();
    renderAll();
    showToast(`已新增戰略指示（${srcGuild?.name || ''}）：${fromNode.name} ➔ ${clickedNode.name}`);
  }

  // Render Guild List
  function renderGuilds() {
    guildCountBadge.textContent = `${state.guilds.length} / ${MAX_GUILDS}`;
    const atLimit = state.guilds.length >= MAX_GUILDS;
    btnAddGuild.disabled = atLimit;
    guildNameInput.disabled = atLimit;
    guildNameInput.placeholder = atLimit ? '已達上限 8 個公會' : '輸入公會名稱（最多12字）';

    guildListEl.innerHTML = '';

    // Empty / Unoccupied ("空選") paint option
    const emptyCard = document.createElement('div');
    emptyCard.className = 'guild-card';
    if (state.mode === 'paint' && state.paintGuildId === null) {
      emptyCard.classList.add('is-paint-active');
    }
    emptyCard.innerHTML = `
      <span class="guild-color-dot" style="background:#f8fafc;cursor:default" title="空選（未佔領）"></span>
      <div class="guild-info">
        <div class="guild-name">空選（未佔領）</div>
        <div class="guild-meta">塗色時可清除據點佔領</div>
      </div>
    `;
    const emptyActions = document.createElement('div');
    emptyActions.className = 'guild-actions';
    const btnEmptyPaint = document.createElement('button');
    btnEmptyPaint.className = `btn btn-xs ${state.mode === 'paint' && state.paintGuildId === null ? 'btn-primary' : ''}`;
    btnEmptyPaint.textContent = '空選塗色';
    btnEmptyPaint.title = '切換為空選塗色（點擊據點清除佔領）';
    btnEmptyPaint.addEventListener('click', () => {
      state.mode = 'paint';
      state.paintGuildId = null;
      updateModeUI();
      renderAll();
    });
    emptyActions.appendChild(btnEmptyPaint);
    emptyCard.appendChild(emptyActions);
    guildListEl.appendChild(emptyCard);

    if (!state.guilds.length) {
      const hint = document.createElement('p');
      hint.className = 'empty-hint';
      hint.textContent = '尚未新增公會。請輸入名稱新增（最多 8 個），或點擊右上角「載入範例」。';
      guildListEl.appendChild(hint);
      return;
    }

    state.guilds.forEach((guild) => {
      const ownedNodes = NODES.filter((n) => state.occupations[n.id] === guild.id);
      const highCnt = ownedNodes.filter((n) => n.tier === 'high').length;
      const midCnt = ownedNodes.filter((n) => n.tier === 'mid').length;
      const lowCnt = ownedNodes.filter((n) => n.tier === 'low').length;

      const card = document.createElement('div');
      card.className = 'guild-card';
      if (state.mode === 'paint' && state.paintGuildId === guild.id) {
        card.classList.add('is-paint-active');
      }

      const colorInput = document.createElement('input');
      colorInput.type = 'color';
      colorInput.value = guild.color;
      colorInput.className = 'guild-color-dot';
      colorInput.title = '更改公會顏色';
      colorInput.style.background = guild.color;
      colorInput.addEventListener('input', (e) => {
        guild.color = e.target.value;
        saveState();
        renderNodes();
        renderInspector();
        renderStats();
      });

      const info = document.createElement('div');
      info.className = 'guild-info';
      info.innerHTML = `
        <div class="guild-name" title="${escapeHtml(guild.name)}">${escapeHtml(guild.name)}</div>
        <div class="guild-meta">佔領 ${ownedNodes.length} 座（高${highCnt} · 中${midCnt} · 低${lowCnt}）</div>
      `;

      const actions = document.createElement('div');
      actions.className = 'guild-actions';

      const btnPaint = document.createElement('button');
      btnPaint.className = `btn btn-xs ${state.mode === 'paint' && state.paintGuildId === guild.id ? 'btn-primary' : ''}`;
      btnPaint.textContent = '塗色';
      btnPaint.title = `切換為快速塗色模式（${guild.name}）`;
      btnPaint.addEventListener('click', () => {
        state.mode = 'paint';
        state.paintGuildId = guild.id;
        updateModeUI();
        renderAll();
      });

      const btnDel = document.createElement('button');
      btnDel.className = 'btn btn-xs btn-danger-ghost';
      btnDel.textContent = '✕';
      btnDel.title = `刪除公會「${guild.name}」`;
      btnDel.addEventListener('click', () => {
        state.guilds = state.guilds.filter((g) => g.id !== guild.id);
        Object.keys(state.occupations).forEach((nId) => {
          if (state.occupations[nId] === guild.id) {
            delete state.occupations[nId];
          }
        });
        if (state.paintGuildId === guild.id) {
          state.paintGuildId = state.guilds[0]?.id ?? null;
        }
        saveState();
        renderAll();
        showToast(`已刪除公會「${guild.name}」`);
      });

      actions.appendChild(btnPaint);
      actions.appendChild(btnDel);

      card.appendChild(colorInput);
      card.appendChild(info);
      card.appendChild(actions);
      guildListEl.appendChild(card);
    });
  }

  // Render Node Inspector
  function renderInspector() {
    const nodeId = state.selectedNodeId;
    if (!nodeId || !NODE_MAP[nodeId]) {
      selectedTierBadge.className = 'tier-badge hidden';
      nodeInspectorBody.innerHTML = `<p class="empty-hint">請點擊地圖上的任意據點或白格欄位，查看連通關係並設定佔領公會。</p>`;
      return;
    }

    const node = NODE_MAP[nodeId];
    const currentGuildId = state.occupations[nodeId] || null;
    const neighbors = ADJACENCY[nodeId].map((id) => NODE_MAP[id]);

    selectedTierBadge.textContent = TIER_LABEL[node.tier];
    selectedTierBadge.className = `tier-badge ${node.tier}`;

    nodeInspectorBody.innerHTML = `
      <div class="inspector-title-row">
        <span class="inspector-node-name">${node.name}</span>
        <button id="btnDeselectNode" class="btn btn-xs" title="取消選取（空選）">空選</button>
      </div>
      <div class="inspector-coords">白格座標 (${node.rect.x}, ${node.rect.y})</div>
      <div>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;">設定佔領公會：</div>
        <div class="assign-grid" id="assignGrid"></div>
      </div>
      <div>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;">連通據點（共 ${neighbors.length} 個）：</div>
        <div class="neighbor-list" id="neighborList"></div>
      </div>
    `;

    document.getElementById('btnDeselectNode').addEventListener('click', () => {
      state.selectedNodeId = null;
      renderAll();
    });

    const assignGrid = document.getElementById('assignGrid');

    // Clear / Unoccupied button
    const clearBtn = document.createElement('button');
    clearBtn.className = `assign-btn ${!currentGuildId ? 'active' : ''}`;
    clearBtn.innerHTML = `<span class="neighbor-dot" style="background:#cbd5e1"></span><span>未佔領</span>`;
    clearBtn.addEventListener('click', () => {
      delete state.occupations[nodeId];
      saveState();
      renderAll();
    });
    assignGrid.appendChild(clearBtn);

    state.guilds.forEach((g) => {
      const btn = document.createElement('button');
      btn.className = `assign-btn ${currentGuildId === g.id ? 'active' : ''}`;
      btn.innerHTML = `<span class="neighbor-dot" style="background:${g.color}"></span><span>${escapeHtml(g.name)}</span>`;
      btn.addEventListener('click', () => {
        state.occupations[nodeId] = g.id;
        saveState();
        renderAll();
      });
      assignGrid.appendChild(btn);
    });

    const neighborList = document.getElementById('neighborList');
    neighbors.forEach((nb) => {
      const nbGuild = state.occupations[nb.id] ? getGuildById(state.occupations[nb.id]) : null;
      const chip = document.createElement('button');
      chip.className = 'neighbor-chip';
      chip.innerHTML = `
        <span class="neighbor-dot" style="background:${nbGuild ? nbGuild.color : '#64748b'}"></span>
        <span>${nb.name}</span>
      `;
      chip.title = nbGuild ? `佔領：${nbGuild.name}` : '未佔領';
      chip.addEventListener('click', () => {
        state.selectedNodeId = nb.id;
        renderAll();
      });
      neighborList.appendChild(chip);
    });
  }

  // Render Territory Summary Stats
  function renderStats() {
    const total = NODES.length;
    const occupiedCount = Object.keys(state.occupations).filter((id) => getGuildById(state.occupations[id])).length;
    const neutralCount = total - occupiedCount;

    const rows = state.guilds
      .map((g) => {
        const count = NODES.filter((n) => state.occupations[n.id] === g.id).length;
        return { guild: g, count };
      })
      .sort((a, b) => b.count - a.count);

    if (!rows.length) {
      statsBody.innerHTML = `<p class="empty-hint">總計 21 座據點，目前全部未佔領。</p>`;
      return;
    }

    statsBody.innerHTML = rows
      .map(({ guild, count }) => {
        const pct = ((count / total) * 100).toFixed(0);
        return `
          <div class="stat-row">
            <div class="stat-row-top">
              <span>${escapeHtml(guild.name)}</span>
              <span>${count} / ${total} (${pct}%)</span>
            </div>
            <div class="stat-bar-bg">
              <div class="stat-bar-fill" style="width:${pct}%;background:${guild.color}"></div>
            </div>
          </div>
        `;
      })
      .join('') +
      `
        <div class="stat-row" style="margin-top:2px;opacity:0.75">
          <div class="stat-row-top">
            <span>未佔領</span>
            <span>${neutralCount} / ${total}</span>
          </div>
        </div>
      `;
  }

  function renderArrowPanel() {
    // Clean up orphaned arrows
    state.strategyArrows = state.strategyArrows.filter((a) => getGuildById(a.guildId) && NODE_MAP[a.toId]);
    arrowCountBadge.textContent = String(state.strategyArrows.length);

    if (!state.strategyArrows.length) {
      arrowListEl.innerHTML = `<p class="empty-hint">切換至「🏹 戰略指示」模式後，直接點擊起點據點再點目標據點即可畫箭頭（點擊空地低級據點可空降宣戰；點擊地圖箭頭可直接撤銷）。</p>`;
      return;
    }

    arrowListEl.innerHTML = '';
    // Group arrows by guild
    state.guilds.forEach((guild) => {
      const guildArrows = state.strategyArrows.filter((a) => a.guildId === guild.id);
      if (!guildArrows.length) return;

      const groupEl = document.createElement('div');
      groupEl.className = 'arrow-guild-group';
      groupEl.innerHTML = `
        <div class="arrow-guild-header">
          <span class="neighbor-dot" style="background:${guild.color};flex-shrink:0"></span>
          <span>${escapeHtml(guild.name)}（${guildArrows.length}）</span>
        </div>
      `;

      guildArrows.forEach((arrow) => {
        const toNode = NODE_MAP[arrow.toId];
        const fromName = arrow.fromId ? NODE_MAP[arrow.fromId]?.name : '空降宣戰';

        const item = document.createElement('div');
        item.className = 'arrow-item';
        item.innerHTML = `
          <div class="arrow-item-main">
            <span class="arrow-item-text" title="${fromName} ➔ ${toNode.name}">
              ${fromName} ➔ ${toNode.name}
            </span>
          </div>
        `;

        const delBtn = document.createElement('button');
        delBtn.className = 'btn btn-xs btn-danger-ghost';
        delBtn.textContent = '✕';
        delBtn.title = '刪除此戰略指示';
        delBtn.addEventListener('click', () => {
          state.strategyArrows = state.strategyArrows.filter((a) => a.id !== arrow.id);
          saveState();
          renderAll();
        });

        item.appendChild(delBtn);
        groupEl.appendChild(item);
      });

      arrowListEl.appendChild(groupEl);
    });
  }

  function renderCalcSelectors() {
    const prevSingleGuild = calcSingleGuild.value;
    const prevSingleTarget = calcSingleTarget.value;
    const prevAllies = new Set(
      Array.from(calcAllyCheckboxes.querySelectorAll('input:checked')).map((el) => el.value)
    );
    const prevEnemies = new Set(
      Array.from(calcEnemyCheckboxes.querySelectorAll('input:checked')).map((el) => el.value)
    );

    // Single guild select
    calcSingleGuild.innerHTML = '';
    if (!state.guilds.length) {
      calcSingleGuild.innerHTML = '<option value="">請先新增公會</option>';
    } else {
      state.guilds.forEach((g) => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.name;
        calcSingleGuild.appendChild(opt);
      });
      if (prevSingleGuild && getGuildById(prevSingleGuild)) {
        calcSingleGuild.value = prevSingleGuild;
      }
    }

    // Single target node select (non-guild nodes)
    const activeGuildId = calcSingleGuild.value;
    calcSingleTarget.innerHTML = '';
    NODES.filter((n) => state.occupations[n.id] !== activeGuildId).forEach((n) => {
      const opt = document.createElement('option');
      opt.value = n.id;
      opt.textContent = `${n.name}（${TIER_LABEL[n.tier]}）`;
      calcSingleTarget.appendChild(opt);
    });
    if (prevSingleTarget && Array.from(calcSingleTarget.options).some((o) => o.value === prevSingleTarget)) {
      calcSingleTarget.value = prevSingleTarget;
    }

    // Ally & Enemy checkboxes
    calcAllyCheckboxes.innerHTML = '';
    calcEnemyCheckboxes.innerHTML = '';
    if (!state.guilds.length) {
      calcAllyCheckboxes.innerHTML = '<span class="empty-hint">無公會</span>';
      calcEnemyCheckboxes.innerHTML = '<span class="empty-hint">無公會</span>';
      return;
    }

    state.guilds.forEach((g) => {
      const allyLabel = document.createElement('label');
      allyLabel.className = 'calc-check-chip';
      allyLabel.innerHTML = `
        <input type="checkbox" value="${g.id}" ${prevAllies.has(g.id) ? 'checked' : ''} />
        <span class="neighbor-dot" style="background:${g.color};flex-shrink:0"></span>
        <span>${escapeHtml(g.name)}</span>
      `;
      calcAllyCheckboxes.appendChild(allyLabel);

      const enemyLabel = document.createElement('label');
      enemyLabel.className = 'calc-check-chip';
      enemyLabel.innerHTML = `
        <input type="checkbox" value="${g.id}" ${prevEnemies.has(g.id) ? 'checked' : ''} />
        <span class="neighbor-dot" style="background:${g.color};flex-shrink:0"></span>
        <span>${escapeHtml(g.name)}</span>
      `;
      calcEnemyCheckboxes.appendChild(enemyLabel);
    });
  }

  // BFS shortest path from guild's territory (or any low-tier node if guild has 0 nodes)
  function computeSingleTargetSteps() {
    const guildId = calcSingleGuild.value;
    const targetId = calcSingleTarget.value;
    if (!guildId || !targetId) {
      showToast('請選擇進攻公會與目標據點');
      return;
    }

    const ownedIds = NODES.filter((n) => state.occupations[n.id] === guildId).map((n) => n.id);
    const parent = {};
    const dist = {};
    const queue = [];

    if (ownedIds.length > 0) {
      ownedIds.forEach((id) => {
        dist[id] = 0;
        parent[id] = null;
        queue.push(id);
      });
    } else {
      // 0 nodes: Turn 1 can declare war on any low-tier node (cost 1 step)
      NODES.filter((n) => n.tier === 'low').forEach((n) => {
        dist[n.id] = 1;
        parent[n.id] = null;
        queue.push(n.id);
      });
    }

    while (queue.length > 0) {
      const cur = queue.shift();
      if (cur === targetId) break;
      ADJACENCY[cur].forEach((nb) => {
        if (dist[nb] === undefined) {
          dist[nb] = dist[cur] + 1;
          parent[nb] = cur;
          queue.push(nb);
        }
      });
    }

    const steps = dist[targetId];
    if (steps === undefined) {
      calcSingleResult.innerHTML = `<div class="calc-result-box">無法到達目標據點。</div>`;
      return;
    }

    // Reconstruct path
    const path = [];
    let curr = targetId;
    while (curr !== null && curr !== undefined) {
      path.unshift(curr);
      curr = parent[curr];
    }

    const pathEdges = [];
    for (let i = 0; i < path.length - 1; i++) {
      pathEdges.push([path[i], path[i + 1]]);
    }

    stopAnnihilationPlayback();
    state.annihilationPlan = null;
    state.calcHighlight = {
      pathEdges,
      highlightNodes: new Set(path),
    };
    renderSvg();

    const guild = getGuildById(guildId);
    const targetNode = NODE_MAP[targetId];
    const pathText =
      ownedIds.length === 0
        ? `（無據點空降宣戰）➔ ${path.map((id) => NODE_MAP[id].name).join(' ➔ ')}`
        : path.map((id) => NODE_MAP[id].name).join(' ➔ ');

    calcSingleResult.innerHTML = `
      <div class="calc-result-box">
        <div class="calc-result-highlight">最少需要 ${steps} 天</div>
        <div>從「${escapeHtml(guild.name)}」推進至「${targetNode.name}」</div>
        <div style="margin-top:4px;color:var(--text-muted);font-size:11.5px;">建議路線：${pathText}</div>
      </div>
    `;
  }

  function stopAnnihilationPlayback() {
    if (state.annihilationPlan?.timerId) {
      clearInterval(state.annihilationPlan.timerId);
      state.annihilationPlan.timerId = null;
    }
  }

  function renderAnnihilationResultBox() {
    const plan = state.annihilationPlan;
    if (!plan) return;
    const totalDays = plan.days.length;
    const ruleLabel = plan.limitPerDay === 2 ? '預賽（每日上限 2）' : '正式賽（每日上限 3）';
    const neutralLabel = plan.includeNeutral ? '含未佔領據點' : '排除未佔領據點';
    const dayLabel = plan.currentDay === 0 ? `全部（共 ${totalDays} 天）` : `第 ${plan.currentDay} / ${totalDays} 天`;

    calcAnnihilateResult.innerHTML = `
      <div class="calc-result-box">
        <div class="calc-result-highlight">
          ${plan.unreachable ? `無法完全殲滅（已推進 ${totalDays} 天）` : `最少需要 ${totalDays} 天殲滅敵方（共 ${plan.targetNodes.size} 座）`}
        </div>
        <div style="font-size:11.5px;color:var(--text-muted)">${ruleLabel} · ${neutralLabel} · 戰略箭頭已暫時隱藏</div>
        <div class="playback-bar">
          <div class="playback-controls">
            <button id="btnPlayPrev" class="btn btn-xs" title="上一天">◀</button>
            <button id="btnPlayToggle" class="btn btn-xs btn-primary" title="自動播放">${plan.timerId ? '⏸' : '▶'}</button>
            <button id="btnPlayNext" class="btn btn-xs" title="下一天">▶|</button>
            <button id="btnPlayAll" class="btn btn-xs" title="顯示全部天數">全部</button>
          </div>
          <span class="playback-day-label">${dayLabel}</span>
        </div>
        <ol class="calc-turn-list">
          ${plan.days
            .map(
              (d) =>
                `<li class="${plan.currentDay === d.day ? 'is-active-day' : ''}" data-day="${d.day}" style="cursor:pointer">${escapeHtml(d.summary)}</li>`
            )
            .join('')}
        </ol>
      </div>
    `;

    document.getElementById('btnPlayPrev').addEventListener('click', () => {
      stopAnnihilationPlayback();
      plan.currentDay = plan.currentDay <= 1 ? totalDays : plan.currentDay - 1;
      renderAnnihilationResultBox();
      renderSvg();
    });

    document.getElementById('btnPlayNext').addEventListener('click', () => {
      stopAnnihilationPlayback();
      plan.currentDay = plan.currentDay >= totalDays ? 1 : plan.currentDay + 1;
      renderAnnihilationResultBox();
      renderSvg();
    });

    document.getElementById('btnPlayAll').addEventListener('click', () => {
      stopAnnihilationPlayback();
      plan.currentDay = 0;
      renderAnnihilationResultBox();
      renderSvg();
    });

    document.getElementById('btnPlayToggle').addEventListener('click', () => {
      if (plan.timerId) {
        stopAnnihilationPlayback();
        renderAnnihilationResultBox();
        return;
      }
      if (plan.currentDay === 0 || plan.currentDay >= totalDays) {
        plan.currentDay = 1;
      }
      renderSvg();
      plan.timerId = setInterval(() => {
        if (!state.annihilationPlan) return;
        if (plan.currentDay >= totalDays) {
          stopAnnihilationPlayback();
          renderAnnihilationResultBox();
          return;
        }
        plan.currentDay += 1;
        renderAnnihilationResultBox();
        renderSvg();
      }, 1200);
      renderAnnihilationResultBox();
    });

    calcAnnihilateResult.querySelectorAll('li[data-day]').forEach((li) => {
      li.addEventListener('click', () => {
        stopAnnihilationPlayback();
        plan.currentDay = Number(li.dataset.day);
        renderAnnihilationResultBox();
        renderSvg();
      });
    });
  }

  const TIER_WEIGHT = {
    high: 5,
    mid: 3,
    low: 1,
  };

  // Multi-guild annihilation minimum days simulation with tier weights & encirclement-first logic
  function computeAnnihilationMinTurns() {
    const allyIds = Array.from(calcAllyCheckboxes.querySelectorAll('input:checked')).map((el) => el.value);
    const enemyIds = Array.from(calcEnemyCheckboxes.querySelectorAll('input:checked')).map((el) => el.value);
    const limitPerDay = Number(calcRuleLimit.value) || 2;
    const captureAllNeutral = chkIncludeNeutral.checked;

    if (!allyIds.length || !enemyIds.length) {
      showToast('請至少各選取 1 個我方同盟公會與敵對公會');
      return;
    }
    const overlap = allyIds.filter((id) => enemyIds.includes(id));
    if (overlap.length) {
      showToast('同一公會不能同時為同盟與敵對');
      return;
    }

    const allySet = new Set(allyIds);
    const enemySet = new Set(enemyIds);

    // Target nodes: all enemy nodes, plus all unoccupied nodes if captureAllNeutral is checked.
    // Even if captureAllNeutral is unchecked, unoccupied nodes can still be captured as stepping stones / encirclement points.
    const enemyNodes = new Set(
      NODES.filter((n) => enemySet.has(state.occupations[n.id])).map((n) => n.id)
    );
    const targetNodes = new Set(
      NODES.filter((n) => {
        const owner = state.occupations[n.id] || null;
        if (enemySet.has(owner)) return true;
        if (!owner && captureAllNeutral) return true;
        return false;
      }).map((n) => n.id)
    );

    stopAnnihilationPlayback();
    state.calcHighlight = null;

    if (targetNodes.size === 0) {
      state.annihilationPlan = null;
      renderSvg();
      calcAnnihilateResult.innerHTML = `<div class="calc-result-box"><div class="calc-result-highlight">0 天（目前無須攻佔任何目標據點）</div></div>`;
      return;
    }

    // Track each allied guild's owned node set
    const allyTerritories = {};
    allyIds.forEach((gId) => {
      allyTerritories[gId] = new Set(
        NODES.filter((n) => state.occupations[n.id] === gId).map((n) => n.id)
      );
    });

    const isOwnedByAlly = (nodeId) => allyIds.some((gId) => allyTerritories[gId].has(nodeId));

    // Unoccupied nodes are ALWAYS attackable/capturable (for advancing frontline or sealing escape routes).
    // Nodes owned by non-enemy third-party guilds are strictly impassable!
    const isAttackableNode = (nodeId) => {
      if (isOwnedByAlly(nodeId)) return false;
      const owner = state.occupations[nodeId] || null;
      if (!owner) return true;
      return enemySet.has(owner);
    };

    const isUnoccupiedNow = (nodeId) => !isOwnedByAlly(nodeId) && !state.occupations[nodeId];

    // BFS distance through attackable nodes only to nearest remaining target node
    const distToNearestTarget = (startId, remainingTargets) => {
      if (remainingTargets.has(startId)) return 0;
      const visited = new Set([startId]);
      const q = [[startId, 0]];
      while (q.length) {
        const [cur, d] = q.shift();
        for (const nb of ADJACENCY[cur]) {
          if (visited.has(nb)) continue;
          if (!isAttackableNode(nb) && !isOwnedByAlly(nb)) continue;
          if (remainingTargets.has(nb)) return d + 1;
          visited.add(nb);
          q.push([nb, d + 1]);
        }
      }
      return Infinity;
    };

    // Count how many unoccupied escape nodes are reachable from remaining enemies
    const countEnemyEscapeReach = (remainingEnemySet, extraBlockedId = null) => {
      const visited = new Set();
      const q = [];
      remainingEnemySet.forEach((eId) => {
        visited.add(eId);
        q.push(eId);
      });
      let escapeCount = 0;
      while (q.length) {
        const cur = q.shift();
        for (const nb of ADJACENCY[cur]) {
          if (visited.has(nb) || nb === extraBlockedId) continue;
          if (isUnoccupiedNow(nb)) {
            visited.add(nb);
            escapeCount++;
            q.push(nb);
          }
        }
      }
      return escapeCount;
    };

    const remaining = new Set(targetNodes);
    const remainingEnemies = new Set(enemyNodes);
    const days = [];
    let dayCount = 0;
    const MAX_DAYS = 25;

    while (remaining.size > 0 && dayCount < MAX_DAYS) {
      dayCount++;
      const dayActions = [];
      const dayTextParts = [];
      const claimedThisDay = new Set();

      const baseEscapeReach = countEnemyEscapeReach(remainingEnemies);

      allyIds.forEach((gId) => {
        const owned = allyTerritories[gId];
        let candidates = [];

        if (owned.size === 0) {
          candidates = NODES.filter(
            (n) => n.tier === 'low' && isAttackableNode(n.id) && !claimedThisDay.has(n.id)
          ).map((n) => ({ nodeId: n.id, fromId: null }));
        } else {
          const seen = new Set();
          owned.forEach((srcId) => {
            ADJACENCY[srcId].forEach((nbId) => {
              if (isAttackableNode(nbId) && !claimedThisDay.has(nbId) && !seen.has(nbId)) {
                seen.add(nbId);
                candidates.push({ nodeId: nbId, fromId: srcId });
              }
            });
          });
        }

        // Score candidates:
        // 1. Must be able to reach at least one remaining target (d < Infinity)
        // 2. Encirclement & escape-route sealing: unoccupied nodes adjacent to enemies or that cut enemy escape reach
        // 3. Distance to nearest remaining target
        // 4. Node tier weight (high=5, mid=3, low=1) + strategic target value
        const scored = candidates
          .map((cand) => {
            const d = distToNearestTarget(cand.nodeId, remaining);
            if (d === Infinity) return null;

            const node = NODE_MAP[cand.nodeId];
            const tierW = TIER_WEIGHT[node.tier] || 1;
            const adjEnemyCnt = ADJACENCY[cand.nodeId].filter((nb) => remainingEnemies.has(nb)).length;
            const isNeutralEscapeSeal = isUnoccupiedNow(cand.nodeId) && adjEnemyCnt > 0;
            const escapeReduction = isUnoccupiedNow(cand.nodeId)
              ? baseEscapeReach - countEnemyEscapeReach(remainingEnemies, cand.nodeId)
              : 0;

            // Encirclement bonus: sealing enemy escape routes & choke points first before collapsing inward
            const encirclementScore =
              (isNeutralEscapeSeal ? 8 + adjEnemyCnt * 4 : 0) +
              escapeReduction * 3;

            // Target priority: enemy nodes with escape routes sealed or inner targets
            const isTarget = remaining.has(cand.nodeId) ? 1 : 0;
            const distScore = -d * 10;
            const totalScore = encirclementScore + distScore + tierW * 2.5 + isTarget * 4;

            return { cand, totalScore, isNeutralEscapeSeal };
          })
          .filter(Boolean)
          .sort((a, b) => b.totalScore - a.totalScore);

        const picks = [];
        for (const item of scored) {
          if (picks.length >= limitPerDay) break;
          picks.push(item);
          claimedThisDay.add(item.cand.nodeId);
        }

        if (picks.length) {
          const g = getGuildById(gId);
          picks.forEach(({ cand }) => {
            owned.add(cand.nodeId);
            remaining.delete(cand.nodeId);
            remainingEnemies.delete(cand.nodeId);
            dayActions.push({ guildId: gId, fromId: cand.fromId, toId: cand.nodeId });
          });
          const labelList = picks
            .map(({ cand, isNeutralEscapeSeal }) =>
              isNeutralEscapeSeal ? `${NODE_MAP[cand.nodeId].name}(封鎖)` : NODE_MAP[cand.nodeId].name
            )
            .join('、');
          dayTextParts.push(`${g.name} 攻佔 ${labelList}`);
        }
      });

      if (!dayActions.length) break;
      days.push({
        day: dayCount,
        actions: dayActions,
        summary: `第 ${dayCount} 天：${dayTextParts.join('；')}`,
      });
    }

    state.annihilationPlan = {
      days,
      currentDay: days.length > 0 ? 1 : 0,
      targetNodes,
      limitPerDay,
      includeNeutral: captureAllNeutral,
      unreachable: remaining.size > 0,
      timerId: null,
    };

    renderAnnihilationResultBox();
    renderSvg();
  }

  function updateModeUI() {
    btnModeInspect.classList.toggle('active', state.mode === 'inspect');
    btnModePaint.classList.toggle('active', state.mode === 'paint');
    btnModeArrow.classList.toggle('active', state.mode === 'arrow');
    mapViewport.classList.toggle('paint-cursor', state.mode === 'paint' || state.mode === 'arrow');

    if (state.mode === 'paint') {
      const g = state.paintGuildId ? getGuildById(state.paintGuildId) : null;
      mapHint.textContent = g
        ? `快速塗色中：點擊據點指派給「${g.name}」`
        : '快速塗色中（空選）：點擊據點將清除佔領狀態';
    } else if (state.mode === 'arrow') {
      if (!state.arrowSourceId) {
        mapHint.textContent = '戰略指示：點擊已佔領據點為起點（或點低級空地空降宣戰；點箭頭可撤銷）';
      } else {
        const srcNode = NODE_MAP[state.arrowSourceId];
        const srcGuild = getGuildById(state.occupations[state.arrowSourceId]);
        mapHint.textContent = `戰略指示（${srcNode.name} · ${srcGuild?.name || ''}）：請點擊相鄰的非同公會據點`;
      }
    } else {
      mapHint.textContent = '滾輪縮放、拖曳平移 · 點擊據點查看詳細資訊，點擊空白處可空選';
    }
  }

  function renderAll() {
    renderSvg();
    renderNodes();
    renderGuilds();
    renderInspector();
    renderStats();
    renderArrowPanel();
    renderCalcSelectors();
    updateModeUI();
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Export Map as PNG using Canvas (with right-side Strategy Report)
  function exportMapAsPng() {
    const img = document.getElementById('mapImage');
    if (!img.complete) {
      showToast('地圖圖片尚未載入完成');
      return;
    }

    const REPORT_WIDTH = 760;
    const canvas = document.createElement('canvas');
    canvas.width = MAP_WIDTH + REPORT_WIDTH;
    canvas.height = MAP_HEIGHT;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, MAP_WIDTH, MAP_HEIGHT);

    // Draw guild names into the 21 white rectangles
    NODES.forEach((node) => {
      const guildId = state.occupations[node.id];
      const guild = guildId ? getGuildById(guildId) : null;
      if (!guild) return;

      const { x, y, w, h } = node.rect;
      ctx.fillStyle = guild.color;
      ctx.fillRect(x, y, w, h);

      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);

      ctx.fillStyle = getContrastTextColor(guild.color);
      ctx.font = 'bold 21px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(guild.name, x + w / 2, y + h / 2 + 1, w - 12);
    });

    // Draw multi-segment glowing strategy arrows onto exported PNG (calcHighlight/annihilationPlan are excluded)
    state.strategyArrows.forEach((arrow) => {
      const guild = getGuildById(arrow.guildId);
      if (!guild) return;
      const pts = getArrowEndpoints(arrow);
      if (!pts) return;
      const { x1, y1, x2, y2 } = pts;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const segCount = Math.max(2, Math.min(5, Math.floor(len / 95)));
      const step = 1 / segCount;
      const headSize = 34;

      ctx.save();
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 14;

      for (let i = 0; i < segCount; i++) {
        const tStart = i * step + step * 0.1;
        const tEnd = (i + 1) * step - step * 0.06;
        const sx = x1 + dx * tStart;
        const sy = y1 + dy * tStart;
        const ex = x1 + dx * tEnd;
        const ey = y1 + dy * tEnd;

        const head = buildArrowHeadPoints(sx, sy, ex, ey, headSize);
        const baseX = ex - headSize * 0.58 * Math.cos(head.angle);
        const baseY = ey - headSize * 0.58 * Math.sin(head.angle);

        // Outer dark stroke
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.lineWidth = 18;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(baseX, baseY);
        ctx.stroke();

        // White halo
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(baseX, baseY);
        ctx.stroke();

        // Inner colored stroke
        ctx.strokeStyle = guild.color;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(baseX, baseY);
        ctx.stroke();

        // Arrowhead
        ctx.fillStyle = guild.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(head.p1x, head.p1y);
        ctx.lineTo(head.p2x, head.p2y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    });

    // Draw right-side Strategy Report panel
    const rx = MAP_WIDTH;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(rx, 0, REPORT_WIDTH, MAP_HEIGHT);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rx + 2, 0);
    ctx.lineTo(rx + 2, MAP_HEIGHT);
    ctx.stroke();

    // Report Header
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 46px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('戰略宣戰報表', rx + 48, 56);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '26px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`匯出日期：${new Date().toISOString().slice(0, 10)}   ·   共 ${state.strategyArrows.length} 條指示`, rx + 48, 122);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rx + 48, 174);
    ctx.lineTo(rx + REPORT_WIDTH - 48, 174);
    ctx.stroke();

    let curY = 208;
    const grouped = state.guilds
      .map((g) => ({
        guild: g,
        arrows: state.strategyArrows.filter((a) => a.guildId === g.id),
      }))
      .filter((item) => item.arrows.length > 0);

    if (!grouped.length) {
      ctx.fillStyle = '#64748b';
      ctx.font = '28px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.fillText('（目前尚無戰略宣戰指示）', rx + 48, curY);
    } else {
      grouped.forEach(({ guild, arrows }) => {
        if (curY > MAP_HEIGHT - 120) return;

        // Guild header pill
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(rx + 44, curY, REPORT_WIDTH - 88, 58);

        ctx.fillStyle = guild.color;
        ctx.fillRect(rx + 44, curY, 12, 58);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 30px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${guild.name}（${arrows.length} 項）`, rx + 72, curY + 29, REPORT_WIDTH - 130);

        curY += 74;
        ctx.textBaseline = 'top';

        arrows.forEach((arrow) => {
          if (curY > MAP_HEIGHT - 60) return;
          const fromName = arrow.fromId ? NODE_MAP[arrow.fromId]?.name : '空降宣戰';
          const toName = NODE_MAP[arrow.toId]?.name || '';
          ctx.fillStyle = '#e2e8f0';
          ctx.font = '27px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
          ctx.fillText(`•  ${fromName}  ➔  ${toName}`, rx + 68, curY, REPORT_WIDTH - 116);
          curY += 46;
        });

        curY += 24;
      });
    }

    try {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `攻城戰戰略圖_${new Date().toISOString().slice(0, 10)}.png`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('已匯出戰略地圖與宣戰報表 PNG');
      }, 'image/png');
    } catch {
      showToast('瀏覽器安全性限制無法匯出畫布（請透過本機伺服器開啟）');
    }
  }

  // Event Listeners
  addGuildForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.guilds.length >= MAX_GUILDS) {
      showToast(`最多只能新增 ${MAX_GUILDS} 個公會`);
      return;
    }
    const name = guildNameInput.value.trim();
    if (!name) return;

    const newGuild = {
      id: `g_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      color: guildColorInput.value,
    };
    state.guilds.push(newGuild);
    state.paintGuildId = newGuild.id;
    guildNameInput.value = '';
    guildColorInput.value = nextPresetColor();
    saveState();
    renderAll();
    showToast(`已新增公會「${name}」`);
  });

  btnModeInspect.addEventListener('click', () => {
    state.mode = 'inspect';
    state.arrowSourceId = null;
    renderAll();
  });

  btnModePaint.addEventListener('click', () => {
    state.mode = 'paint';
    state.arrowSourceId = null;
    renderAll();
  });

  btnModeArrow.addEventListener('click', () => {
    state.mode = 'arrow';
    state.arrowSourceId = null;
    renderAll();
  });

  mapSvg.addEventListener('click', (e) => {
    const hit = e.target.closest?.('.strategy-arrow-hit');
    if (!hit || view.dragMoved) return;
    e.stopPropagation();
    const arrowId = hit.dataset.arrowId;
    const target = state.strategyArrows.find((a) => a.id === arrowId);
    if (!target) return;
    state.strategyArrows = state.strategyArrows.filter((a) => a.id !== arrowId);
    saveState();
    renderAll();
    const toName = NODE_MAP[target.toId]?.name || '';
    showToast(`已撤銷戰略指示（➔ ${toName}）`);
  });

  btnCloseAirdropModal.addEventListener('click', closeAirdropModal);
  airdropModal.addEventListener('click', (e) => {
    if (e.target === airdropModal) closeAirdropModal();
  });

  btnClearArrows.addEventListener('click', () => {
    state.strategyArrows = [];
    state.arrowSourceId = null;
    saveState();
    renderAll();
    showToast('已清除所有戰略指示箭頭');
  });

  btnClearCalc.addEventListener('click', () => {
    stopAnnihilationPlayback();
    state.annihilationPlan = null;
    state.calcHighlight = null;
    calcSingleResult.innerHTML = '';
    calcAnnihilateResult.innerHTML = '';
    renderSvg();
  });

  tabCalcSingle.addEventListener('click', () => {
    stopAnnihilationPlayback();
    state.annihilationPlan = null;
    tabCalcSingle.classList.add('active');
    tabCalcAnnihilate.classList.remove('active');
    calcSinglePane.classList.remove('hidden');
    calcAnnihilatePane.classList.add('hidden');
    renderSvg();
  });

  tabCalcAnnihilate.addEventListener('click', () => {
    state.calcHighlight = null;
    tabCalcAnnihilate.classList.add('active');
    tabCalcSingle.classList.remove('active');
    calcAnnihilatePane.classList.remove('hidden');
    calcSinglePane.classList.add('hidden');
    renderSvg();
  });

  calcSingleGuild.addEventListener('change', () => {
    renderCalcSelectors();
  });

  btnRunSingleCalc.addEventListener('click', computeSingleTargetSteps);
  btnRunAnnihilateCalc.addEventListener('click', computeAnnihilationMinTurns);

  chkShowEdges.addEventListener('change', () => {
    state.showEdges = chkShowEdges.checked;
    renderSvg();
  });

  btnClearOccupations.addEventListener('click', () => {
    state.occupations = {};
    saveState();
    renderAll();
    showToast('已清除所有據點佔領狀態');
  });

  btnLoadSample.addEventListener('click', () => {
    state.guilds = [
      { id: 'g_1', name: '阿戈爾深海獵人', color: '#2563eb' },
      { id: 'g_2', name: '大炎禁衛軍', color: '#e63946' },
      { id: 'g_3', name: '卡西米爾騎士團', color: '#16a34a' },
      { id: 'g_4', name: '烏薩斯內衛', color: '#d97706' },
    ];
    state.occupations = {
      low1: 'g_1',
      low2: 'g_1',
      low3: 'g_1',
      mid1: 'g_1',
      low4: 'g_2',
      low5: 'g_2',
      low6: 'g_2',
      mid2: 'g_2',
      low8: 'g_3',
      low9: 'g_3',
      low10: 'g_3',
      mid3: 'g_3',
      low13: 'g_4',
      low14: 'g_4',
      low15: 'g_4',
      mid4: 'g_4',
      high: 'g_1',
    };
    state.paintGuildId = 'g_1';
    guildColorInput.value = nextPresetColor();
    saveState();
    renderAll();
    showToast('已載入範例公會與佔領配置');
  });

  btnExportPng.addEventListener('click', exportMapAsPng);

  btnExportJson.addEventListener('click', () => {
    const data = JSON.stringify(
      {
        guilds: state.guilds,
        occupations: state.occupations,
        strategyArrows: state.strategyArrows,
      },
      null,
      2
    );
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `攻城戰配置_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已匯出 JSON 配置檔');
  });

  btnImportJson.addEventListener('click', () => fileImportJson.click());
  fileImportJson.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.guilds) || typeof parsed.occupations !== 'object') {
          throw new Error('Invalid format');
        }
        state.guilds = parsed.guilds.slice(0, MAX_GUILDS);
        state.occupations = parsed.occupations;
        state.strategyArrows = Array.isArray(parsed.strategyArrows) ? parsed.strategyArrows : [];
        state.paintGuildId = state.guilds[0]?.id ?? null;
        saveState();
        renderAll();
        showToast('已成功匯入配置檔');
      } catch {
        showToast('匯入失敗：JSON 格式不正確');
      }
      fileImportJson.value = '';
    };
    reader.readAsText(file);
  });

  // Pan & Zoom interactions
  btnZoomIn.addEventListener('click', () => {
    view.scale = Math.min(3.5, view.scale + 0.25);
    applyTransform();
  });

  btnZoomOut.addEventListener('click', () => {
    view.scale = Math.max(0.6, view.scale - 0.25);
    applyTransform();
  });

  btnZoomReset.addEventListener('click', resetView);

  mapViewport.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.15 : -0.15;
      const nextScale = Math.min(3.5, Math.max(0.6, view.scale + delta));
      view.scale = nextScale;
      applyTransform();
    },
    { passive: false }
  );

  mapViewport.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    view.isDragging = true;
    view.dragMoved = false;
    view.startX = e.clientX;
    view.startY = e.clientY;
    view.startPanX = view.panX;
    view.startPanY = view.panY;
    mapViewport.classList.add('is-panning');
  });

  window.addEventListener('mousemove', (e) => {
    if (!view.isDragging) return;
    const dx = e.clientX - view.startX;
    const dy = e.clientY - view.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      view.dragMoved = true;
    }
    view.panX = view.startPanX + dx;
    view.panY = view.startPanY + dy;
    applyTransform();
  });

  window.addEventListener('mouseup', () => {
    if (!view.isDragging) return;
    view.isDragging = false;
    mapViewport.classList.remove('is-panning');
    setTimeout(() => {
      view.dragMoved = false;
    }, 30);
  });

  mapViewport.addEventListener('click', () => {
    if (view.dragMoved) return;
    if (state.selectedNodeId !== null) {
      state.selectedNodeId = null;
      renderAll();
    }
  });

  window.addEventListener('resize', fitMapStage);

  // Initialize
  loadState();
  guildColorInput.value = nextPresetColor();
  fitMapStage();
  renderAll();
})();
