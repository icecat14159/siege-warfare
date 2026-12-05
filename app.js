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
    selectedNodeId: null,
    mode: 'inspect', // 'inspect' | 'paint'
    paintGuildId: null, // null = 空選（清除佔領）, or guildId
    showEdges: true,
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

  function updateLabelFontSizes() {
    const scaledHeight = view.baseHeight * view.scale;
    const labelPixelH = (34 / MAP_HEIGHT) * scaledHeight;
    const fontSize = Math.max(8, Math.min(28, labelPixelH * 0.62));
    const boxes = mapNodesLayer.querySelectorAll('.node-label-box');
    boxes.forEach((el) => {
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

  // Render SVG Connections
  function renderSvg() {
    const selectedId = state.selectedNodeId;
    const neighborSet = selectedId ? new Set(ADJACENCY[selectedId]) : new Set();

    const lines = [];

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

    state.selectedNodeId = state.selectedNodeId === nodeId ? null : nodeId;
    renderAll();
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

  function updateModeUI() {
    btnModeInspect.classList.toggle('active', state.mode === 'inspect');
    btnModePaint.classList.toggle('active', state.mode === 'paint');
    mapViewport.classList.toggle('paint-cursor', state.mode === 'paint');

    if (state.mode === 'paint') {
      const g = state.paintGuildId ? getGuildById(state.paintGuildId) : null;
      mapHint.textContent = g
        ? `快速塗色中：點擊據點指派給「${g.name}」`
        : '快速塗色中（空選）：點擊據點將清除佔領狀態';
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
    updateModeUI();
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Export Map as PNG using Canvas
  function exportMapAsPng() {
    const img = document.getElementById('mapImage');
    if (!img.complete) {
      showToast('地圖圖片尚未載入完成');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = MAP_WIDTH;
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

    try {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `攻城戰戰略圖_${new Date().toISOString().slice(0, 10)}.png`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('已匯出戰略地圖 PNG');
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
    renderAll();
  });

  btnModePaint.addEventListener('click', () => {
    state.mode = 'paint';
    renderAll();
  });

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
    const data = JSON.stringify({ guilds: state.guilds, occupations: state.occupations }, null, 2);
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
