/* Foto redaktora logs (modālais logs, kā PictureHappy)
 * PhotoEditor.open({ src, box, fx, frameAR, t, onSave(box, fx) })
 *   box = { cx, cy, w, r, fl }  – attēla centrs % no rāmja, platums % no rāmja platuma, pagrieziens, spoguļattēls
 *   fx  = { b, c, s }           – spilgtums, kontrasts, piesātinājums (100 = bez izmaiņām)
 */
(function (global) {
  'use strict';

  const FX0 = { b: 100, c: 100, s: 100 };

  function imgTransform(box) {
    return `translate(-50%,-50%) rotate(${box.r || 0}deg)${box.fl ? ' scaleX(-1)' : ''}`;
  }
  function imgFilter(fx) {
    if (!fx) return '';
    const f = Object.assign({}, FX0, fx);
    if (f.b === 100 && f.c === 100 && f.s === 100) return '';
    return `brightness(${f.b}%) contrast(${f.c}%) saturate(${f.s}%)`;
  }
  function imgStyle(box, fx) {
    const flt = imgFilter(fx);
    return `left:${box.cx}%;top:${box.cy}%;width:${box.w}%;transform:${imgTransform(box)}` + (flt ? `;filter:${flt}` : '');
  }

  let dlg = null;

  function el(tag, attrs, html) {
    const e = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => (k === 'class' ? (e.className = v) : e.setAttribute(k, v)));
    if (html != null) e.innerHTML = html;
    return e;
  }

  function open(opts) {
    close();
    const t = opts.t || (k => k);
    const box = Object.assign({ cx: 50, cy: 50, w: 100, r: 0, fl: false }, opts.box);
    const fx = Object.assign({}, FX0, opts.fx || {});
    const start = { box: Object.assign({}, box), fx: Object.assign({}, fx) };

    dlg = el('div', { class: 'pe-overlay' });
    dlg.innerHTML = `
      <div class="pe-dialog" role="dialog" aria-modal="true">
        <div class="pe-head"><b>${t('editPhoto')}</b><button class="ghost pe-x" data-a="cancel">✕</button></div>
        <div class="pe-body">
          <div class="pe-stage">
            <div class="pe-frame"><img alt="" draggable="false"><div class="pe-mask"></div><div class="pe-grid"></div></div>
            <div class="pe-tip">${t('peTip')}</div>
          </div>
          <div class="pe-side">
            <h4>${t('peCrop')}</h4>
            ${slider('w', '🔍 ' + t('peZoom'), 10, 500, 1)}
            ${slider('r', '↻ ' + t('peRotate'), -180, 180, 1, '°')}
            <div class="pe-btns">
              <button data-a="rotl" title="-90°">⟲ 90°</button>
              <button data-a="rotr" title="+90°">⟳ 90°</button>
              <button data-a="flip">⇋ ${t('peFlip')}</button>
            </div>
            <div class="pe-btns">
              <button data-a="fill">${t('fill')}</button>
              <button data-a="fit">${t('fit')}</button>
              <button data-a="center">${t('center')}</button>
            </div>
            <h4>${t('peColors')}</h4>
            ${slider('b', '☀ ' + t('peBright'), 30, 200, 1, '%')}
            ${slider('c', '◐ ' + t('peContrast'), 30, 200, 1, '%')}
            ${slider('s', '🎨 ' + t('peSat'), 0, 200, 1, '%')}
            <div class="pe-btns">
              <button data-a="bw">${t('peBW')}</button>
              <button data-a="vivid">${t('peVivid')}</button>
              <button data-a="resetfx">${t('peResetFx')}</button>
            </div>
            <div class="pe-btns"><button data-a="resetall">↺ ${t('peResetAll')}</button></div>
          </div>
        </div>
        <div class="pe-foot">
          <button class="ghost" data-a="cancel">${t('cancel')}</button>
          <button class="primary" data-a="save">✓ ${t('done')}</button>
        </div>
      </div>`;
    document.body.append(dlg);

    const frame = dlg.querySelector('.pe-frame');
    const img = frame.querySelector('img');
    const stage = dlg.querySelector('.pe-stage');
    img.src = opts.src;

    // rāmja izmērs pēc proporcijas
    function layout() {
      const sr = stage.getBoundingClientRect();
      const maxW = sr.width * 0.72, maxH = sr.height * 0.72;
      let w = maxW, h = w / opts.frameAR;
      if (h > maxH) { h = maxH; w = h * opts.frameAR; }
      frame.style.width = w + 'px';
      frame.style.height = h + 'px';
    }

    function render() {
      img.style.cssText = `left:${box.cx}%;top:${box.cy}%;width:${box.w}%;transform:${imgTransform(box)};filter:${imgFilter(fx) || 'none'}`;
      setVal('w', box.w); setVal('r', box.r || 0); setVal('b', fx.b); setVal('c', fx.c); setVal('s', fx.s);
    }
    function setVal(k, v) {
      const inp = dlg.querySelector(`input[data-k="${k}"]`);
      if (document.activeElement !== inp) inp.value = Math.round(v);
      dlg.querySelector(`[data-v="${k}"]`).textContent = Math.round(v) + (inp.dataset.u || '');
    }

    function fitTo(mode) {
      const fr = frame.getBoundingClientRect();
      const fAR = fr.width / fr.height;
      const iAR = img.naturalWidth / img.naturalHeight;
      const rot90 = Math.round((((box.r || 0) % 180) + 180) % 180) === 90;
      const ar = rot90 ? 1 / iAR : iAR;
      const k = rot90 ? iAR : 1;
      const f = mode === 'fill' ? Math.max(1, ar / fAR) : Math.min(1, ar / fAR);
      box.w = 100 * f * k; box.cx = 50; box.cy = 50;
    }

    dlg.querySelectorAll('input[type=range]').forEach(inp => inp.addEventListener('input', () => {
      const k = inp.dataset.k, v = Number(inp.value);
      if (k === 'w') box.w = v; else if (k === 'r') box.r = v; else fx[k] = v;
      render();
    }));

    dlg.addEventListener('click', e => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      switch (a.dataset.a) {
        case 'cancel': return close();
        case 'save': opts.onSave(Object.assign({}, box), (fx.b === 100 && fx.c === 100 && fx.s === 100) ? null : Object.assign({}, fx)); return close();
        case 'rotl': box.r = (((box.r || 0) - 90 + 540) % 360) - 180; break;
        case 'rotr': box.r = (((box.r || 0) + 90 + 540) % 360) - 180; break;
        case 'flip': box.fl = !box.fl; break;
        case 'fill': case 'fit': fitTo(a.dataset.a); break;
        case 'center': box.cx = 50; box.cy = 50; break;
        case 'bw': fx.s = 0; break;
        case 'vivid': fx.b = 105; fx.c = 115; fx.s = 135; break;
        case 'resetfx': Object.assign(fx, FX0); break;
        case 'resetall': Object.assign(box, start.box); Object.assign(fx, start.fx); break;
      }
      render();
    });
    dlg.addEventListener('pointerdown', e => { if (e.target === dlg) close(); });

    // vilkšana = pārvietot attēlu, ritenītis = mērogs
    stage.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      const fr = frame.getBoundingClientRect();
      const sx = e.clientX, sy = e.clientY, b0 = { cx: box.cx, cy: box.cy };
      stage.classList.add('dragging');
      const move = ev => {
        box.cx = b0.cx + (ev.clientX - sx) / fr.width * 100;
        box.cy = b0.cy + (ev.clientY - sy) / fr.height * 100;
        render();
      };
      const up = () => {
        stage.classList.remove('dragging');
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
    stage.addEventListener('wheel', e => {
      e.preventDefault();
      box.w = Math.max(10, Math.min(500, box.w * (e.deltaY < 0 ? 1.05 : 1 / 1.05)));
      render();
    }, { passive: false });

    dlg._key = e => {
      if (e.key === 'Escape') close();
      if (e.key === 'Enter' && !e.target.matches('button')) dlg.querySelector('[data-a=save]').click();
    };
    document.addEventListener('keydown', dlg._key);
    dlg._resize = () => layout();
    window.addEventListener('resize', dlg._resize);

    layout();
    render();
  }

  function slider(k, label, min, max, step, unit = '') {
    return `<label class="pe-sl"><span>${label}</span><b data-v="${k}"></b>
      <input type="range" data-k="${k}" data-u="${unit}" min="${min}" max="${max}" step="${step}"></label>`;
  }

  function close() {
    if (!dlg) return;
    document.removeEventListener('keydown', dlg._key);
    window.removeEventListener('resize', dlg._resize);
    dlg.remove();
    dlg = null;
  }

  global.PhotoEditor = { open, close, imgStyle, imgFilter, isOpen: () => !!dlg };
})(window);
