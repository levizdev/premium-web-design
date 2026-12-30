// Замер страницы для скилла premium-web-design.
// Вставить в консоль браузера или выполнить в странице. Ничего не меняет и никуда не отправляет.
(() => {
  const css = getComputedStyle, W = innerWidth, H = innerHeight;
  const cv = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const hex = (c) => { const d = rgba(c); return d[3] < .15 ? '' : '#' + d.slice(0, 3).map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase(); };
  const lum = (c) => { const f = c.slice(0, 3).map((x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const box = (e) => e.getBoundingClientRect(), size = (e) => parseFloat(css(e).fontSize);
  const all = [...document.querySelectorAll('body *')].filter((e) => { const r = box(e), s = css(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && +s.opacity > .05; }).slice(0, 7000);
  const text = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()));
  const top = (a, n) => Object.entries(a.reduce((m, x) => (x && (m[x] = (m[x] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} ×${v}`);
  const font = (e) => css(e).fontFamily.split(',')[0].replace(/["']/g, '');
  const say = (e) => { if (!e) return null; const s = css(e), z = size(e); return `${font(e)} ${Math.round(z)}px, вес ${s.fontWeight}, lh ${(parseFloat(s.lineHeight) / z || 0).toFixed(2)}, ls ${(parseFloat(s.letterSpacing) / z || 0).toFixed(3)}em`; };
  const biggest = (a) => a.slice().sort((x, y) => size(y) - size(x))[0];
  const bgOf = (e) => { for (let n = e; n; n = n.parentElement) { const s = css(n); if (s.backgroundImage !== 'none') return null; const c = rgba(s.backgroundColor); if (c[3] > .9) return c; if (c[3] > .05) return null; } return [255, 255, 255, 1]; };
  const short = (e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 40);

  let rules = '';
  for (const s of document.styleSheets) { try { rules += [...s.cssRules].map((r) => r.cssText).join(' '); } catch (e) { /* чужой домен */ } }

  const media = [...document.querySelectorAll('img,video,canvas')].filter((e) => box(e).width > 120);
  const shape = (q) => q > 2.2 ? 'широкая' : q > 1.65 ? '16:9' : q > 1.4 ? '3:2' : q > 1.15 ? '5:4' : q > .9 ? '1:1' : q > .77 ? '4:5' : q > .7 ? '3:4' : q > .6 ? '2:3' : '9:16';
  const press = all.filter((e) => e.matches('a[href],button,[role=button],input,select,textarea'));
  const buttons = press.filter((e) => { const r = box(e), s = css(e); return e.matches('a,button') && r.height > 24 && r.height < 100 && r.width > 40 && r.width < 420 && (hex(s.backgroundColor) || parseFloat(s.borderTopWidth)); });

  const low = text.filter((e) => { const b = bgOf(e); if (!b) return false; const c = rgba(css(e).color); if (c[3] < .05) return false; const mix = c.slice(0, 3).map((x, i) => x * c[3] + b[i] * (1 - c[3])); const big = size(e) >= 24 || (size(e) >= 18.7 && +css(e).fontWeight >= 700); return ratio(mix, b) < (big ? 3 : 4.5); });
  const heads = all.filter((e) => /^H[1-3]$/.test(e.tagName));
  const brows = heads.filter((h) => { const p = h.previousElementSibling; return p && short(p) && short(p).length < 40 && size(p) <= 16 && size(h) >= size(p) * 1.6; });
  const orphan = heads.filter((h) => { const w = document.createTreeWalker(h, 4), nodes = []; while (w.nextNode()) if (w.currentNode.data.trim()) nodes.push(w.currentNode); const n = nodes.pop(); if (!n || h.textContent.trim().split(/\s+/).length < 4) return false; const r = document.createRange(), t = n.data.trimEnd(), i = t.lastIndexOf(' '); if (i < 1) return false; r.setStart(n, i + 1); r.setEnd(n, t.length); const last = r.getBoundingClientRect(); r.setStart(n, Math.max(0, i - 1)); r.setEnd(n, i); return r.getBoundingClientRect().top < last.top - 4; });

  return {
    page: `${location.hostname}, ${W}×${H}`,
    design: {
      hero: say(biggest(text.filter((e) => box(e).top < H && box(e).bottom > 0))),
      biggest: say(biggest(text)),
      fonts: top(text.map(font), 6),
      sizes: [...new Set(text.map((e) => Math.round(size(e))))].sort((a, b) => a - b),
      weights: top(text.map((e) => css(e).fontWeight), 6),
      backgrounds: top(all.filter((e) => box(e).width > W * .6 && box(e).height > 150).map((e) => hex(css(e).backgroundColor)), 8),
      textColors: top(text.map((e) => hex(css(e).color)), 6),
      buttons: top(buttons.map((e) => { const r = box(e), s = css(e), q = parseFloat(s.borderRadius) || 0; return `${Math.round(r.height)}px ${q > r.height / 2 - 2 ? 'пилюля' : 'r' + Math.round(q)} ${hex(s.backgroundColor) || 'контур'}/${hex(s.color)}`; }), 5),
      images: top(media.map((e) => { const r = box(e); return shape(r.width / r.height) + ' r' + Math.round(parseFloat(css(e).borderRadius) || 0); }), 8),
      easings: top(rules.match(/cubic-bezier\([^)]+\)/g) || [], 4),
      screens: +(document.documentElement.scrollHeight / H).toFixed(1),
    },
    problems: {
      textTotal: text.length,
      under12px: text.filter((e) => size(e) < 12).length,
      lowContrast: low.length, lowContrastExamples: low.slice(0, 5).map(short),
      smallTargets: press.filter((e) => box(e).height < 24 || box(e).width < 24).length, targetsTotal: press.length,
      eyebrows: `${brows.length} из ${heads.length}`,
      italic: text.filter((e) => css(e).fontStyle === 'italic').length,
      lonelyWords: orphan.slice(0, 5).map(short),
      imagesWithoutAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
      horizontalScroll: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    },
  };
})();
