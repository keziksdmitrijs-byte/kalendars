(function () {
  'use strict';

  const { CAL, UI } = window.I18N;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = (tag, attrs = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(c => c != null && el.append(c.nodeType ? c : document.createTextNode(c)));
    return el;
  };

  /* ---------- Šabloni ---------- */
  const TEMPLATES = [
    { id: 'classic', name: 'Classic', accent: '#c8102e', desc: 'Balts, tīrs, kā fotokalendārs' },
    { id: 'latvia', name: 'Latvija', accent: '#9e3039', desc: 'Karmīnsarkans, Lielvārdes josta' },
    { id: 'winter', name: 'Ziema', accent: '#1f5fa8', desc: 'Zils, sniegpārslas' },
    { id: 'botanic', name: 'Botānika', accent: '#5b7f4a', desc: 'Salvijas zaļš, serif' },
    { id: 'minimal', name: 'Minimal', accent: '#111111', desc: 'Melnbalts, bez līnijām' },
    { id: 'kids', name: 'Bērnu', accent: '#ff6b6b', desc: 'Pasteļi, apaļas šūnas' },
    { id: 'night', name: 'Nakts', accent: '#e2b553', desc: 'Tumšs fons, zelts' },
  ];

  const LAYOUTS = ['none', '1', '2h', '2v', '3', '3l', '4', '5'];
  const LAYOUT_SLOTS = { none: 0, '1': 1, '2h': 2, '2v': 2, '3': 3, '3l': 3, '4': 4, '5': 5 };

  const DECORS = ['blob', 'circle', 'ring', 'heart', 'star', 'flower', 'none'];
  const STICKERS = ['', '🎂', '🎈', '🎁', '💐', '💍', '❤️', '⭐', '🎉', '👶', '🐶', '⚽', '✈️', '🎓', '🕯️'];
  const HSTYLES = ['color', 'icon', 'badge', 'ribbon'];

  /* ---------- SVG dekori ---------- */
  const SVG = {
    blob: c => `<svg viewBox="0 0 100 100"><path fill="${c}" fill-opacity=".38" d="M52 6c18 1 36 12 40 30s-3 38-18 49-37 12-52 2S1 60 4 42 22 5 52 6z"/><path fill="${c}" fill-opacity=".22" d="M30 18c16-8 44-4 54 14s2 44-18 52-42 2-50-14 0-44 14-52z"/></svg>`,
    circle: c => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="${c}" fill-opacity=".85"/></svg>`,
    ring: c => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="6"/></svg>`,
    heart: c => `<svg viewBox="0 0 100 100"><path fill="${c}" fill-opacity=".55" d="M50 88S8 62 8 34C8 18 20 8 33 8c8 0 14 4 17 10 3-6 9-10 17-10 13 0 25 10 25 26 0 28-42 54-42 54z"/></svg>`,
    star: c => `<svg viewBox="0 0 100 100"><path fill="${c}" fill-opacity=".55" d="M50 4l13 30 33 3-25 22 8 33-29-17-29 17 8-33L4 37l33-3z"/></svg>`,
    flower: c => `<svg viewBox="0 0 100 100"><g fill="${c}" fill-opacity=".45">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="26" rx="17" ry="24" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="10" fill="${c}" fill-opacity=".8"/></svg>`,
    none: () => '',
    flag: () => `<svg viewBox="0 0 50 25" class="flag"><rect width="50" height="25" fill="#9e3039"/><rect y="10" width="50" height="5" fill="#fff"/></svg>`,
  };

  /* ---------- Stāvoklis ---------- */
  const today = new Date();
  const DEFAULT = () => ({
    v: 1,
    title: 'Mūsu gads',
    year: today.getMonth() >= 8 ? today.getFullYear() + 1 : today.getFullYear(),
    startMonth: 0,
    lang: 'lv',
    weekStart: 1,
    format: 'A3',
    template: 'classic',
    accent: '#c8102e',
    weekendRed: true,
    adjacent: true,
    footer: true,
    holidays: { show: true, memorial: false, names: true, style: 'icon', memColor: '#6b7280', flag: true, hidden: [] },
    events: [],
    pages: {}, // key -> { layout, photos: [dataURL], text }
  });

  let state = DEFAULT();
  let uiLang = 'lv';
  let current = 'cover';
  let editingDecor = 'blob';
  let editingSticker = '';

  const t = k => (UI[uiLang] && UI[uiLang][k]) || UI.lv[k] || k;

  /* ---------- Krātuve (IndexedDB, rezerves variants localStorage) ---------- */
  const DB = {
    db: null,
    open() {
      return new Promise(res => {
        try {
          const r = indexedDB.open('kalendars', 1);
          r.onupgradeneeded = () => r.result.createObjectStore('kv');
          r.onsuccess = () => { this.db = r.result; res(); };
          r.onerror = () => res();
        } catch (e) { res(); }
      });
    },
    get(key) {
      return new Promise(res => {
        if (!this.db) { try { res(JSON.parse(localStorage.getItem(key))); } catch (e) { res(null); } return; }
        const r = this.db.transaction('kv').objectStore('kv').get(key);
        r.onsuccess = () => res(r.result || null);
        r.onerror = () => res(null);
      });
    },
    set(key, val) {
      return new Promise(res => {
        if (!this.db) {
          try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { toast(t('storageFull')); }
          return res();
        }
        const tx = this.db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(val, key);
        tx.oncomplete = () => res();
        tx.onerror = () => { toast(t('storageFull')); res(); };
      });
    },
  };

  let saveTimer;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => DB.set('project', state), 400);
  }

  /* ---------- Palīgfunkcijas ---------- */
  const pageKeys = () => ['cover', ...Array.from({ length: 12 }, (_, i) => String(i))];
  function monthOf(key) {
    const i = Number(key);
    const m = (state.startMonth + i) % 12;
    const y = state.year + Math.floor((state.startMonth + i) / 12);
    return { y, m };
  }
  function page(key) {
    if (!state.pages[key]) state.pages[key] = { layout: key === 'cover' ? '5' : '3', photos: [], text: '' };
    return state.pages[key];
  }
  function pageLabel(key) {
    if (key === 'cover') return t('cover');
    const { y, m } = monthOf(key);
    return `${CAL.months[state.lang][m]} ${y}`;
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 10);

  const holidayCache = {};
  function holidaysFor(y) {
    if (!holidayCache[y]) holidayCache[y] = window.LVHolidays.getLatvianDays(y);
    return holidayCache[y];
  }
  function dayInfo(y, m, d) {
    const H = state.holidays;
    const hol = H.show
      ? holidaysFor(y).filter(x => x.m === m && x.d === d && !H.hidden.includes(x.key) && (x.kind !== 'memorial' || H.memorial))
      : [];
    const ev = state.events.filter(e => e.m === m && e.d === d && (e.yearly || e.y === y));
    return { hol, ev };
  }

  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg; el.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => (el.hidden = true), 2400);
  }

  /* ---------- Lapu renderēšana ---------- */
  /* ---------- Foto: rāmji un attēla novietojums ----------
   * p.slots[i] = {x,y,w,h}  rāmis % no foto laukuma (izkārtojums 'custom')
   * p.box[i]   = {cx,cy,w,r} attēla centrs % no rāmja, platums % no rāmja platuma, pagrieziens grādos
   * p.photoH   = foto laukuma augstums cqw
   */
  function boxFromCrop(c) {
    const W = 10000 / c.w, H = 10000 / c.h;
    return { cx: -c.x / c.w * 100 + W / 2, cy: -c.y / c.h * 100 + H / 2, w: W, r: 0 };
  }
  function getBox(p, i) {
    if (p.box && p.box[i]) return p.box[i];
    if (p.crops && p.crops[i]) return boxFromCrop(p.crops[i]);
    return null;
  }
  function photoHeight(key, p) {
    const max = key === 'cover' ? 120 : 110;
    if (p.photoH) return Math.min(max, p.photoH);
    if (p.layout === 'custom' && p.ratio) return Math.min(key === 'cover' ? 110 : 80, 91 * p.ratio);
    return null;
  }

  function renderPhotos(key, interactive) {
    const p = page(key);
    const custom = p.layout === 'custom' && Array.isArray(p.slots);
    const n = custom ? p.slots.length : (LAYOUT_SLOTS[p.layout] || 0);
    if (!n) return null;
    const wrap = h('div', { class: `photos lay-${p.layout}`, 'data-key': key });
    const ph = photoHeight(key, p);
    if (ph) wrap.style.flex = `0 0 ${ph.toFixed(2)}cqw`;
    for (let i = 0; i < n; i++) {
      const src = p.photos[i];
      const box = src ? getBox(p, i) : null;
      let img = null;
      if (src && box) {
        img = h('img', {
          src, alt: '', class: 'boxed', draggable: 'false',
          style: `left:${box.cx}%;top:${box.cy}%;width:${box.w}%;transform:translate(-50%,-50%) rotate(${box.r || 0}deg)`,
        });
      } else if (src) {
        img = h('img', { src, alt: '', draggable: 'false', style: `object-position:${(p.pos && p.pos[i]) || '50% 50%'}` });
      }
      const sl = custom ? p.slots[i] : null;
      const isSel = interactive && selected && selected.key === key && selected.i === i;
      const slot = h('div', {
        class: 'slot' + (src ? '' : ' empty') + (isSel ? ' sel' : ''), 'data-slot': i,
        style: sl ? `left:${sl.x}%;top:${sl.y}%;width:${sl.w}%;height:${sl.h}%` : null,
      }, img || h('span', {}, '＋'));
      if (interactive) {
        if (isSel) {
          ['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'].forEach(d => slot.append(h('div', { class: 'hdl hdl-' + d, 'data-h': d })));
          slot.append(h('div', { class: 'hdl-move', 'data-h': 'move', title: '✥' }, '✥'));
        }
        slot.addEventListener('pointerdown', e => onSlotDown(e, key, i, slot));
        slot.addEventListener('wheel', e => onSlotWheel(e, key, i, slot), { passive: false });
      }
      wrap.append(slot);
    }
    return wrap;
  }

  function splitHandle(key, wrap) {
    const hd = h('div', { class: 'split', title: '↕' }, h('span', {}, '⇕'));
    hd.addEventListener('pointerdown', e => {
      e.preventDefault();
      const pageEl = wrap.closest('.page');
      const pw = pageEl.getBoundingClientRect().width;
      const top = wrap.getBoundingClientRect().top;
      const max = key === 'cover' ? 120 : 110;
      let val = null;
      const move = ev => {
        val = Math.max(15, Math.min(max, (ev.clientY - top) / pw * 100));
        wrap.style.flex = `0 0 ${val}cqw`;
      };
      const up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        if (val == null) return;
        const all = $('#apply-layout-all').checked && key !== 'cover';
        (all ? pageKeys().slice(1) : [key]).forEach(k => (page(k).photoH = +val.toFixed(2)));
        changed();
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
    return hd;
  }

  /* ---------- Foto rediģēšana ---------- */
  let selected = null; // { key, i }

  function slotSize(slotEl) {
    const r = slotEl.getBoundingClientRect();
    return { w: r.width, h: r.height };
  }
  function ensureBox(p, i, slotEl) {
    p.box = p.box || [];
    if (p.box[i]) return p.box[i];
    const b = getBox(p, i);
    if (b) { p.box[i] = Object.assign({}, b); return p.box[i]; }
    const img = slotEl.querySelector('img');
    const { w, h: hh } = slotSize(slotEl);
    const imgAR = img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : 1;
    const W = 100 * Math.max(1, imgAR / (w / hh));
    const pos = ((p.pos && p.pos[i]) || '50% 50%').split(' ').map(parseFloat);
    // object-position → centrs
    const H = W * (w / hh) / imgAR; // attēla augstums % no rāmja augstuma
    p.box[i] = { cx: 50 + (W - 100) * (0.5 - pos[0] / 100), cy: 50 + (H - 100) * (0.5 - pos[1] / 100), w: W, r: 0 };
    return p.box[i];
  }
  function applyBox(slotEl, b) {
    const img = slotEl.querySelector('img');
    if (!img) return;
    img.className = 'boxed';
    img.style.cssText = `left:${b.cx}%;top:${b.cy}%;width:${b.w}%;transform:translate(-50%,-50%) rotate(${b.r || 0}deg)`;
  }

  // Fiksēta izkārtojuma rāmjus pārvērš brīvos (custom), saglabājot to pašreizējo novietojumu
  function toCustom(key, wrap) {
    const p = page(key);
    if (p.layout === 'custom' && p.slots) return;
    const wr = wrap.getBoundingClientRect();
    const pw = wrap.closest('.page').getBoundingClientRect().width;
    p.slots = [...wrap.querySelectorAll('.slot')].map(el => {
      const r = el.getBoundingClientRect();
      return { x: (r.left - wr.left) / wr.width * 100, y: (r.top - wr.top) / wr.height * 100, w: r.width / wr.width * 100, h: r.height / wr.height * 100 };
    });
    p.photoH = p.photoH || +(wr.height / pw * 100).toFixed(2);
    p.layout = 'custom';
    wrap.className = 'photos lay-custom';
    wrap.style.flex = `0 0 ${p.photoH}cqw`;
    [...wrap.querySelectorAll('.slot')].forEach((el, j) => {
      const s = p.slots[j];
      el.style.cssText = `left:${s.x}%;top:${s.y}%;width:${s.w}%;height:${s.h}%`;
    });
  }

  function select(key, i) {
    selected = i == null ? null : { key, i };
    renderStage();
  }

  function onSlotDown(e, key, i, slotEl) {
    const p = page(key);
    if (!p.photos[i] && !e.target.dataset.h) {
      select(key, i);
      pickSlot(key, i);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    const isSel = selected && selected.key === key && selected.i === i;
    if (!isSel) { select(key, i); return; }

    const wrap = slotEl.parentElement;
    const mode = e.target.dataset.h || 'pan';
    const sx = e.clientX, sy = e.clientY;
    let moved = false;

    if (mode === 'pan') {
      if (!p.photos[i]) return;
      const b = ensureBox(p, i, slotEl);
      const { w, h: hh } = slotSize(slotEl);
      const b0 = Object.assign({}, b);
      const move = ev => {
        moved = true;
        b.cx = b0.cx + (ev.clientX - sx) / w * 100;
        b.cy = b0.cy + (ev.clientY - sy) / hh * 100;
        applyBox(slotEl, b);
      };
      return drag(move, () => moved && commit());
    }

    // rāmja pārvietošana / izmēra maiņa
    toCustom(key, wrap);
    slotEl = wrap.querySelectorAll('.slot')[i];
    const wr = wrap.getBoundingClientRect();
    const s = p.slots[i];
    const s0 = Object.assign({}, s);
    // lai attēls paliktu uz vietas (apgriešana), atceramies tā absolūto novietojumu
    let abs = null;
    if (p.photos[i]) {
      const b = ensureBox(p, i, slotEl);
      const fw = s0.w / 100 * wr.width, fh = s0.h / 100 * wr.height;
      abs = { cx: s0.x / 100 * wr.width + b.cx / 100 * fw, cy: s0.y / 100 * wr.height + b.cy / 100 * fh, w: b.w / 100 * fw };
    }
    const move = ev => {
      moved = true;
      const dx = (ev.clientX - sx) / wr.width * 100, dy = (ev.clientY - sy) / wr.height * 100;
      if (mode === 'move') {
        s.x = Math.max(-s0.w + 5, Math.min(95, s0.x + dx));
        s.y = Math.max(-s0.h + 5, Math.min(95, s0.y + dy));
      } else {
        let { x, y, w, h: hh } = s0;
        if (mode.includes('e')) w = Math.max(5, s0.w + dx);
        if (mode.includes('s')) hh = Math.max(5, s0.h + dy);
        if (mode.includes('w')) { w = Math.max(5, s0.w - dx); x = s0.x + s0.w - w; }
        if (mode.includes('n')) { hh = Math.max(5, s0.h - dy); y = s0.y + s0.h - hh; }
        Object.assign(s, { x, y, w, h: hh });
      }
      slotEl.style.left = s.x + '%'; slotEl.style.top = s.y + '%';
      slotEl.style.width = s.w + '%'; slotEl.style.height = s.h + '%';
      if (abs && mode !== 'move') {
        const fw = s.w / 100 * wr.width, fh = s.h / 100 * wr.height;
        const b = p.box[i];
        b.cx = (abs.cx - s.x / 100 * wr.width) / fw * 100;
        b.cy = (abs.cy - s.y / 100 * wr.height) / fh * 100;
        b.w = abs.w / fw * 100;
        applyBox(slotEl, b);
      }
    };
    drag(move, () => commit());
  }

  function drag(move, end) {
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      end();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }
  function commit() { persist(); renderStage(); }

  function onSlotWheel(e, key, i, slotEl) {
    if (!selected || selected.key !== key || selected.i !== i || !page(key).photos[i]) return;
    e.preventDefault();
    const b = ensureBox(page(key), i, slotEl);
    b.w = Math.max(10, Math.min(1000, b.w * (e.deltaY < 0 ? 1.06 : 1 / 1.06)));
    applyBox(slotEl, b);
    clearTimeout(onSlotWheel._t);
    onSlotWheel._t = setTimeout(commit, 300);
    syncPhotoTools();
  }

  function selSlotEl() {
    return selected && $(`#stage .slot[data-slot="${selected.i}"]`);
  }
  function syncPhotoTools() {
    const tools = $('#photo-tools');
    if (!tools) return;
    const ok = selected && selected.key === current;
    tools.hidden = !ok;
    if (!ok) return;
    const p = page(current);
    const has = !!p.photos[selected.i];
    $$('#photo-tools .needs-photo').forEach(el => (el.disabled = !has));
    const b = has ? getBox(p, selected.i) : null;
    $('#pt-zoom').value = b ? Math.round(b.w) : 100;
    $('#pt-rot').value = b ? Math.round(b.r || 0) : 0;
    $('#pt-rot-val').textContent = (b ? Math.round(b.r || 0) : 0) + '°';
  }

  function photoTool(action, val) {
    if (!selected) return;
    const p = page(current);
    const i = selected.i;
    const slotEl = selSlotEl();
    if (!slotEl) return;
    if (action === 'replace') return pickSlot(current, i);
    if (action === 'add') {
      toCustom(current, slotEl.parentElement);
      p.slots.push({ x: 30, y: 30, w: 40, h: 40 });
      selected = { key: current, i: p.slots.length - 1 };
      return changed();
    }
    if (action === 'delframe') {
      toCustom(current, slotEl.parentElement);
      p.slots.splice(i, 1);
      [p.photos, p.box, p.crops, p.pos].forEach(a => a && a.splice(i, 1));
      selected = null;
      return changed();
    }
    if (action === 'remove') {
      p.photos[i] = null;
      if (p.box) p.box[i] = null;
      if (p.crops) p.crops[i] = null;
      return changed();
    }
    if (!p.photos[i]) return;
    const b = ensureBox(p, i, slotEl);
    const { w, h: hh } = slotSize(slotEl);
    const img = slotEl.querySelector('img');
    const imgAR = img.naturalWidth / img.naturalHeight;
    // pagriezts par 90° attēls aizņem apgrieztas proporcijas
    const rot90 = Math.round(((b.r || 0) % 180 + 180) % 180) === 90;
    const ar = rot90 ? 1 / imgAR : imgAR;
    const k = rot90 ? imgAR : 1; // platuma korekcija pagriezienam
    if (action === 'zoom') b.w = Number(val);
    if (action === 'rot') b.r = Number(val);
    if (action === 'rotl') b.r = (((b.r || 0) - 90 + 540) % 360) - 180;
    if (action === 'rotr') b.r = (((b.r || 0) + 90 + 540) % 360) - 180;
    if (action === 'fill' || action === 'fit') {
      const slotAR = w / hh;
      const f = action === 'fill' ? Math.max(1, ar / slotAR) : Math.min(1, ar / slotAR);
      b.w = 100 * f * k;
      b.cx = 50; b.cy = 50;
    }
    if (action === 'center') { b.cx = 50; b.cy = 50; }
    applyBox(slotEl, b);
    $('#pt-rot-val').textContent = Math.round(b.r || 0) + '°';
    if (action !== 'zoom' && action !== 'rot') { syncPhotoTools(); }
    clearTimeout(photoTool._t);
    photoTool._t = setTimeout(persist, 300);
  }

  function renderCover(interactive) {
    const p = page('cover');
    const el = h('div', { class: `page cover tpl-${state.template}`, style: `--accent:${state.accent}` });
    el.append(h('div', { class: 'tpl-deco top' }));
    if (p.text) el.append(h('div', { class: 'page-text' }, p.text));
    const ph = renderPhotos('cover', interactive);
    if (ph) el.append(ph);
    if (ph && interactive) el.append(splitHandle('cover', ph));
    const lastY = monthOf('11').y;
    el.append(h('div', { class: 'cover-title' },
      h('div', { class: 'cover-year' }, state.year === lastY ? String(state.year) : `${state.year}/${String(lastY).slice(2)}`),
      state.title ? h('div', { class: 'cover-name' }, state.title) : null));
    el.append(h('div', { class: 'tpl-deco bottom' }));
    return el;
  }

  function renderMonth(key, interactive) {
    const { y, m } = monthOf(key);
    const p = page(key);
    const L = state.lang;
    const H = state.holidays;
    const el = h('div', {
      class: `page month tpl-${state.template} hs-${H.style}`,
      style: `--accent:${state.accent};--mem:${H.memColor}`,
    });
    el.append(h('div', { class: 'tpl-deco top' }));
    const ph = renderPhotos(key, interactive);
    if (ph) el.append(ph);
    if (ph && interactive) el.append(splitHandle(key, ph));

    el.append(h('div', { class: 'mhead' },
      h('h2', {}, CAL.months[L][m]),
      h('div', { class: 'page-text' }, p.text || ''),
      h('div', { class: 'myear' }, String(y))));

    const grid = h('div', { class: 'grid' + (ph ? '' : ' tall') });
    for (let i = 0; i < 7; i++) {
      const wd = (state.weekStart + i) % 7;
      grid.append(h('div', { class: 'wd' + (state.weekendRed && (wd === 0 || wd === 6) ? ' we' : '') }, CAL.weekdays[L][wd]));
    }

    const first = new Date(y, m, 1);
    const offset = (first.getDay() - state.weekStart + 7) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    const rows = Math.ceil((offset + days) / 7);
    grid.style.setProperty('--rows', rows);
    const notes = [];

    for (let c = 0; c < rows * 7; c++) {
      const date = new Date(y, m, 1 - offset + c);
      const inMonth = date.getMonth() === m;
      const wd = date.getDay();
      const cell = h('div', { class: 'cell c' + (c % 7) });
      if (!inMonth) {
        cell.classList.add('adj');
        if (state.adjacent) cell.append(h('div', { class: 'num' }, String(date.getDate())));
        grid.append(cell);
        continue;
      }
      const d = date.getDate();
      const { hol, ev } = dayInfo(y, m, d);
      const off = hol.some(x => x.dayOff);
      const mem = hol.length && !off;
      if (state.weekendRed && (wd === 0 || wd === 6)) cell.classList.add('we');
      if (off) cell.classList.add('hol');
      if (mem) cell.classList.add('mem');
      if (hol.some(x => x.kind === 'national')) cell.classList.add('national');

      // dekors fonā – savs datums ir prioritārs, citādi svētku dizains
      const decoEv = ev.find(e => e.decor && e.decor !== 'none');
      if (decoEv) cell.append(h('div', { class: 'dec', html: SVG[decoEv.decor](decoEv.color) }));
      else if (off && H.style === 'badge') cell.append(h('div', { class: 'dec', html: SVG.circle(state.accent) }));

      const head = h('div', { class: 'chead' }, h('div', { class: 'num' }, String(d)));
      cell.append(head);

      const icons = [];
      if (off || mem) {
        hol.forEach(x => {
          if (x.kind === 'national' && H.flag) icons.push(SVG.flag());
          else if (H.style === 'icon' && x.icon) icons.push(`<span>${x.icon}</span>`);
        });
      }
      ev.forEach(e => e.sticker && icons.push(`<span>${e.sticker}</span>`));
      if (icons.length) head.append(h('div', { class: 'ico', html: icons.join('') }));

      const labels = [];
      if (H.names) hol.forEach(x => labels.push(h('div', { class: 'hl' + (x.dayOff ? '' : ' m') }, shortName(x.names[L]))));
      ev.forEach(e => labels.push(h('div', { class: 'el', style: `color:${darken(e.color)}` }, e.label)));
      if (labels.length) cell.append(h('div', { class: 'lbls' }, labels));

      if (H.style === 'ribbon' && off) cell.append(h('div', { class: 'ribbon' }));

      hol.forEach(x => notes.push({ d, text: x.names[L], off: x.dayOff }));
      ev.forEach(e => notes.push({ d, text: e.label, color: e.color }));

      if (interactive) {
        cell.classList.add('clickable');
        cell.addEventListener('click', () => openEventForm({ y, m, d }));
      }
      grid.append(cell);
    }
    el.append(grid);

    if (state.footer && notes.length) {
      el.append(h('div', { class: 'foot' }, notes.map(n =>
        h('span', { class: n.off ? 'off' : '' }, h('b', {}, `${n.d}.`), ' ', n.text))));
    }
    el.append(h('div', { class: 'tpl-deco bottom' }));
    return el;
  }

  function shortName(s) {
    // garus nosaukumus saīsina līdz pirmajam semikolam
    return s.split(';')[0];
  }
  function darken(hex) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.round(v * 0.72));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  function renderPage(key, interactive) {
    return key === 'cover' ? renderCover(interactive) : renderMonth(key, interactive);
  }

  /* ---------- Redaktora UI ---------- */
  function renderStage() {
    const stage = $('#stage');
    stage.innerHTML = '';
    const pg = renderPage(current, true);
    pg.classList.add('fmt-' + state.format);
    stage.append(pg);
    $('#page-name').textContent = pageLabel(current);
    $('#s-pagetext').value = page(current).text || '';
    renderThumbs();
    renderLayouts();
    syncPhotoTools();
  }

  function renderPageList() {
    const list = $('#page-list');
    list.innerHTML = '';
    pageKeys().forEach(k => {
      const label = k === 'cover' ? t('cover') : CAL.months[state.lang][monthOf(k).m].slice(0, 3).toUpperCase();
      const sub = k === 'cover' ? '' : String(monthOf(k).y);
      list.append(h('button', {
        class: 'pg' + (k === current ? ' active' : ''),
        onclick: () => { current = k; selected = null; renderAll(); },
      }, h('b', {}, label), sub ? h('small', {}, sub) : null));
    });
  }

  function renderTemplates() {
    const list = $('#tpl-list');
    list.innerHTML = '';
    TEMPLATES.forEach(tp => {
      const mini = h('div', { class: `tpl-mini tpl-${tp.id}`, style: `--accent:${tp.accent}` },
        h('div', { class: 'tm-photo' }), h('div', { class: 'tm-title' }, 'Jan'),
        h('div', { class: 'tm-grid' }, Array.from({ length: 14 }, (_, i) => h('i', { class: i % 7 >= 5 ? 'r' : '' }))));
      list.append(h('button', {
        class: 'tpl' + (state.template === tp.id ? ' active' : ''),
        onclick: () => { state.template = tp.id; state.accent = tp.accent; syncSettings(); changed(); },
      }, mini, h('b', {}, tp.name), h('small', {}, tp.desc)));
    });
  }

  function renderLayouts() {
    const list = $('#layout-list');
    list.innerHTML = '';
    const cur = page(current).layout;
    LAYOUTS.forEach(l => {
      const n = LAYOUT_SLOTS[l];
      const icon = h('div', { class: `lay-ico photos lay-${l}` }, Array.from({ length: n }, () => h('div', { class: 'slot' })));
      if (!n) icon.append(h('span', {}, '∅'));
      list.append(h('button', {
        class: 'lay' + (cur === l ? ' active' : ''), title: l === 'none' ? t('none') : l,
        onclick: () => {
          if ($('#apply-layout-all').checked && current !== 'cover') pageKeys().slice(1).forEach(k => (page(k).layout = l));
          else page(current).layout = l;
          changed();
        },
      }, icon));
    });
  }

  function renderThumbs() {
    const box = $('#photo-thumbs');
    box.innerHTML = '';
    page(current).photos.forEach((src, i) => {
      if (!src) return;
      box.append(h('div', { class: 'thumb' },
        h('img', { src }),
        h('button', { class: 'x', title: t('remove'), onclick: () => { page(current).photos[i] = null; changed(); } }, '✕'),
        h('div', { class: 'pos' }, ['⬅', '⬆', '⬇', '➡'].map((a, j) => h('button', {
          onclick: () => nudge(i, j),
        }, a)))));
    });
  }

  function nudge(i, dir) {
    const p = page(current);
    p.pos = p.pos || [];
    if (p.crops && p.crops[i]) p.crops[i] = null;
    let [x, y] = (p.pos[i] || '50% 50%').split(' ').map(parseFloat);
    if (dir === 0) x -= 10; if (dir === 3) x += 10; if (dir === 1) y -= 10; if (dir === 2) y += 10;
    x = Math.min(100, Math.max(0, x)); y = Math.min(100, Math.max(0, y));
    p.pos[i] = `${x}% ${y}%`;
    changed();
  }

  function renderDecorPickers() {
    const color = $('#e-color').value;
    const dl = $('#decor-list');
    dl.innerHTML = '';
    DECORS.forEach(d => dl.append(h('button', {
      type: 'button', class: 'dec-btn' + (editingDecor === d ? ' active' : ''), title: d,
      html: d === 'none' ? '∅' : SVG[d](color),
      onclick: () => { editingDecor = d; renderDecorPickers(); },
    })));
    const sl = $('#sticker-list');
    sl.innerHTML = '';
    STICKERS.forEach(s => sl.append(h('button', {
      type: 'button', class: 'stk' + (editingSticker === s ? ' active' : ''),
      onclick: () => { editingSticker = s; renderDecorPickers(); },
    }, s || '∅')));
  }

  function renderEventList() {
    const list = $('#event-list');
    list.innerHTML = '';
    if (!state.events.length) { list.append(h('p', { class: 'hint' }, t('noEvents'))); return; }
    const sorted = [...state.events].sort((a, b) => a.m - b.m || a.d - b.d);
    sorted.forEach(e => list.append(h('div', { class: 'item' },
      h('span', { class: 'sw', html: e.decor && e.decor !== 'none' ? SVG[e.decor](e.color) : '' }),
      h('span', { class: 'when' }, `${String(e.d).padStart(2, '0')}.${String(e.m + 1).padStart(2, '0')}.${e.yearly ? '' : e.y}`),
      h('span', { class: 'what' }, (e.sticker ? e.sticker + ' ' : '') + e.label),
      h('button', { class: 'ghost sm', onclick: () => openEventForm(null, e) }, '✎'),
      h('button', {
        class: 'ghost sm', onclick: () => {
          if (!confirm(t('confirmDel'))) return;
          state.events = state.events.filter(x => x.id !== e.id); changed();
        },
      }, '✕'))));
  }

  function renderHolidayPanel() {
    const H = state.holidays;
    const sl = $('#hstyle-list');
    sl.innerHTML = '';
    HSTYLES.forEach(s => sl.append(h('button', {
      type: 'button', class: 'hs' + (H.style === s ? ' active' : ''),
      onclick: () => { H.style = s; changed(); },
    }, h('div', { class: `hs-demo hs-${s}`, style: `--accent:${state.accent}` },
      s === 'badge' ? h('div', { class: 'dec', html: SVG.circle(state.accent) }) : null,
      h('b', {}, '18'), s === 'icon' ? h('i', {}, '🎄') : null, s === 'ribbon' ? h('div', { class: 'ribbon' }) : null),
    h('small', {}, t('hs_' + s)))));

    const list = $('#holiday-list');
    list.innerHTML = '';
    const years = [...new Set(pageKeys().slice(1).map(k => monthOf(k).y))];
    years.forEach(y => {
      if (years.length > 1) list.append(h('h4', {}, String(y)));
      holidaysFor(y).forEach(x => {
        if (x.kind === 'memorial' && !H.memorial) return;
        const id = 'hk-' + y + '-' + x.key;
        const cb = h('input', {
          type: 'checkbox', id, checked: !H.hidden.includes(x.key),
          onchange: ev => {
            H.hidden = ev.target.checked ? H.hidden.filter(k => k !== x.key) : [...H.hidden, x.key];
            changed();
          },
        });
        list.append(h('label', { class: 'item hol-item ' + x.kind, for: id }, cb,
          h('span', { class: 'when' }, `${String(x.d).padStart(2, '0')}.${String(x.m + 1).padStart(2, '0')}`),
          h('span', { class: 'what' }, (x.kind === 'national' ? '🇱🇻 ' : x.icon ? x.icon + ' ' : '') + x.names[state.lang]),
          h('small', {}, x.dayOff ? t('dayOff') : t('memorial'))));
      });
    });
  }

  function applyI18n() {
    $$('[data-i18n]').forEach(el => (el.textContent = t(el.dataset.i18n)));
    $$('[data-i18n-html]').forEach(el => (el.innerHTML = t(el.dataset.i18nHtml)));
    $$('[data-i18n-title]').forEach(el => (el.title = t(el.dataset.i18nTitle)));
    document.documentElement.lang = uiLang;
    const sm = $('#s-start');
    sm.innerHTML = '';
    CAL.months[state.lang].forEach((n, i) => sm.append(h('option', { value: i }, n)));
    sm.value = state.startMonth;
  }

  function syncSettings() {
    $('#s-title').value = state.title;
    $('#s-year').value = state.year;
    $('#s-start').value = state.startMonth;
    $('#s-lang').value = state.lang;
    $('#s-week').value = state.weekStart;
    $('#s-format').value = state.format;
    $('#s-accent').value = state.accent;
    $('#s-weekend').checked = state.weekendRed;
    $('#s-adjacent').checked = state.adjacent;
    $('#s-footer').checked = state.footer;
    $('#h-show').checked = state.holidays.show;
    $('#h-memorial').checked = state.holidays.memorial;
    $('#h-names').checked = state.holidays.names;
    $('#h-memcolor').value = state.holidays.memColor;
    $('#h-flag').checked = state.holidays.flag;
    $('#page-size').textContent = `@page { size: ${state.format} portrait; margin: 0; } :root{--print-w:${state.format === 'A3' ? '297mm' : '210mm'}}`;
  }

  function renderAll() {
    applyI18n();
    renderStage();
    renderPageList();
    renderTemplates();
    renderEventList();
    renderHolidayPanel();
    renderDecorPickers();
  }

  function changed() { syncSettings(); persist(); renderAll(); }

  /* ---------- Notikumu forma ---------- */
  function openEventForm(date, ev) {
    switchTab('dates');
    if (ev) {
      $('#e-id').value = ev.id;
      $('#e-date').value = `${ev.y}-${String(ev.m + 1).padStart(2, '0')}-${String(ev.d).padStart(2, '0')}`;
      $('#e-label').value = ev.label;
      $('#e-color').value = ev.color;
      $('#e-yearly').checked = ev.yearly;
      editingDecor = ev.decor || 'none';
      editingSticker = ev.sticker || '';
    } else {
      resetEventForm();
      if (date) $('#e-date').value = `${date.y}-${String(date.m + 1).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
    }
    renderDecorPickers();
    $('#e-label').focus();
  }
  function resetEventForm() {
    $('#e-id').value = '';
    $('#e-date').value = '';
    $('#e-label').value = '';
    $('#e-yearly').checked = true;
    editingDecor = 'blob'; editingSticker = '';
  }

  /* ---------- Foto ---------- */
  function readImage(file, max = 1800) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.86));
        };
        img.onerror = rej;
        img.src = fr.result;
      };
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });
  }

  let slotTarget = null;
  function pickSlot(key, i) {
    slotTarget = { key, i };
    $('#slot-input').value = '';
    $('#slot-input').click();
  }

  async function addPhotos(files) {
    const p = page(current);
    for (const f of files) {
      const data = await readImage(f);
      const n = p.layout === 'custom' && p.slots ? p.slots.length : (LAYOUT_SLOTS[p.layout] || 0);
      let idx = p.photos.findIndex((x, i) => !x && i < n);
      if (idx < 0) idx = p.photos.length < n ? p.photos.length : -1;
      if (idx < 0) { p.photos.push(data); continue; }
      p.photos[idx] = data;
    }
    changed();
  }

  /* ---------- Cilnes ---------- */
  function switchTab(name) {
    $$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    $$('.panel section').forEach(s => s.classList.toggle('active', s.dataset.panel === name));
  }

  /* ---------- Drukāšana / pārskats ---------- */
  function buildAllPages(container, cls) {
    container.innerHTML = '';
    pageKeys().forEach(k => {
      const pg = renderPage(k, false);
      pg.classList.add('fmt-' + state.format);
      container.append(cls ? h('div', { class: cls }, pg) : pg);
    });
  }

  /* ---------- Notikumi ---------- */
  function bind() {
    $$('.tabs button').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));

    const bindVal = (sel, fn, ev = 'input') => $(sel).addEventListener(ev, e => { fn(e.target); changed(); });
    bindVal('#s-title', el => (state.title = el.value));
    bindVal('#s-year', el => { const v = parseInt(el.value, 10); if (v > 1900 && v < 2200) state.year = v; }, 'change');
    bindVal('#s-start', el => (state.startMonth = Number(el.value)), 'change');
    bindVal('#s-lang', el => (state.lang = el.value), 'change');
    bindVal('#s-week', el => (state.weekStart = Number(el.value)), 'change');
    bindVal('#s-format', el => (state.format = el.value), 'change');
    bindVal('#s-accent', el => (state.accent = el.value));
    bindVal('#s-weekend', el => (state.weekendRed = el.checked), 'change');
    bindVal('#s-adjacent', el => (state.adjacent = el.checked), 'change');
    bindVal('#s-footer', el => (state.footer = el.checked), 'change');
    bindVal('#s-pagetext', el => (page(current).text = el.value));
    bindVal('#h-show', el => (state.holidays.show = el.checked), 'change');
    bindVal('#h-memorial', el => (state.holidays.memorial = el.checked), 'change');
    bindVal('#h-names', el => (state.holidays.names = el.checked), 'change');
    bindVal('#h-memcolor', el => (state.holidays.memColor = el.value));
    bindVal('#h-flag', el => (state.holidays.flag = el.checked), 'change');

    // teksta laukos nepārrenderējam visu (fokuss), tikai lapu
    ['#s-title', '#s-pagetext'].forEach(sel => $(sel).addEventListener('input', () => { persist(); renderStage(); }, true));

    $('#e-color').addEventListener('input', renderDecorPickers);
    $('#event-form').addEventListener('submit', e => {
      e.preventDefault();
      const v = $('#e-date').value;
      const label = $('#e-label').value.trim();
      if (!v || !label) return;
      const [y, m, d] = v.split('-').map(Number);
      const data = {
        id: $('#e-id').value || uid(), y, m: m - 1, d, label,
        color: $('#e-color').value, decor: editingDecor, sticker: editingSticker,
        yearly: $('#e-yearly').checked,
      };
      const i = state.events.findIndex(x => x.id === data.id);
      if (i >= 0) state.events[i] = data; else state.events.push(data);
      resetEventForm();
      changed();
      toast(t('saved'));
    });
    $('#e-cancel').addEventListener('click', () => { resetEventForm(); renderDecorPickers(); });

    $('#photo-input').addEventListener('change', e => { addPhotos([...e.target.files]); e.target.value = ''; });
    $('#slot-input').addEventListener('change', async e => {
      const f = e.target.files[0];
      if (!f || !slotTarget) return;
      const pg = page(slotTarget.key);
      pg.photos[slotTarget.i] = await readImage(f);
      if (pg.crops) pg.crops[slotTarget.i] = null;
      if (pg.box) pg.box[slotTarget.i] = null;
      changed();
    });

    // vilkt un nomest foto uz lapas
    const stage = $('#stage');
    stage.addEventListener('dragover', e => e.preventDefault());
    stage.addEventListener('drop', async e => {
      e.preventDefault();
      const files = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/'));
      const slot = e.target.closest('.slot');
      if (slot && files[0]) {
        page(current).photos[Number(slot.dataset.slot)] = await readImage(files[0]);
        if (files.length > 1) await addPhotos(files.slice(1)); else changed();
      } else if (files.length) addPhotos(files);
    });

    const step = dir => {
      const keys = pageKeys();
      current = keys[(keys.indexOf(current) + dir + keys.length) % keys.length];
      selected = null;
      renderAll();
    };
    // foto rīkjosla
    $$('#photo-tools [data-act]').forEach(b => b.addEventListener('click', () => photoTool(b.dataset.act)));
    $('#pt-zoom').addEventListener('input', e => photoTool('zoom', e.target.value));
    $('#pt-rot').addEventListener('input', e => photoTool('rot', e.target.value));
    $('#pt-close').addEventListener('click', () => select(null));
    stage.addEventListener('pointerdown', e => {
      if (selected && !e.target.closest('.slot, .split')) select(null);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && selected) select(null);
    });

    $('#prev-page').addEventListener('click', () => step(-1));
    $('#next-page').addEventListener('click', () => step(1));
    document.addEventListener('keydown', e => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });

    $('#ui-lang').addEventListener('change', e => {
      uiLang = e.target.value;
      try { localStorage.setItem('kalendars-ui', uiLang); } catch (err) { /* */ }
      renderAll();
    });

    $('#btn-print').addEventListener('click', () => {
      buildAllPages($('#print-root'));
      setTimeout(() => window.print(), 300);
    });
    window.addEventListener('afterprint', () => ($('#print-root').innerHTML = ''));

    $('#btn-preview').addEventListener('click', () => {
      buildAllPages($('#overview-grid'), 'ov-item');
      $('#overview').hidden = false;
    });
    $('#close-overview').addEventListener('click', () => ($('#overview').hidden = true));

    $('#btn-save').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state)], { type: 'application/json' });
      const a = h('a', { href: URL.createObjectURL(blob), download: `kalendars-${state.year}.json` });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
    $('#file-open').addEventListener('change', async e => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        state = Object.assign(DEFAULT(), data, { holidays: Object.assign(DEFAULT().holidays, data.holidays || {}) });
        current = 'cover';
        syncSettings(); changed(); toast(t('loaded'));
      } catch (err) { alert('JSON error: ' + err.message); }
      e.target.value = '';
    });
  }

  /* ---------- Starts ---------- */
  async function init() {
    let stored = null;
    try { stored = localStorage.getItem('kalendars-ui'); } catch (e) { /* */ }
    uiLang = stored || ((navigator.language || '').startsWith('ru') ? 'ru' : 'lv');
    $('#ui-lang').value = uiLang;
    await DB.open();
    const saved = await DB.get('project');
    if (saved && saved.v === 1) {
      state = Object.assign(DEFAULT(), saved, { holidays: Object.assign(DEFAULT().holidays, saved.holidays || {}) });
    }
    bind();
    applyI18n();
    syncSettings();
    renderAll();
  }

  init();
})();
