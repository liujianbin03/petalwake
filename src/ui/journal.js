// The journal: a treasure counter in the HUD, a card when something is found, and a page (J) that
// lists what has been found with its lore and equippable charm blessing, and what has not as a hint
// of where to look. Builds its own DOM so the page only needs the stylesheet (src/ui/journal.css).
import { t as say, tr, lang } from '../i18n/index.js';   // (t is a treasure, in here)

const isZh = () => String(lang || '').toLowerCase().startsWith('zh');
const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = (c) => `rgb(${c.map((v) => Math.round(Math.min(1, Math.max(0, v)) ** (1 / 2.2) * 255)).join(' ')})`;

export class Journal {
  constructor(places, game) {
    this.places = places;
    this.game = game;
    this.open = false;
    this.cardT = 0;

    // ---- HUD counter, under the seeds
    const tl = document.querySelector('#hud .hud-tl');
    this.counter = el('div', 'treasures', '<span class="treasures-gem"></span><span class="treasures-n"></span><span class="treasures-of"></span><kbd>J</kbd>');
    if (tl) tl.insertBefore(this.counter, tl.querySelector('.place'));
    this.counter.hidden = places.total === 0;

    // ---- the card shown when a treasure is taken
    this.card = el('div', 'treasure-card', `<p class="tc-kicker">${say('treasure found')}</p><h2 class="tc-name"></h2><p class="tc-lore"></p><p class="tc-place"></p>`);
    document.body.appendChild(this.card);

    // ---- the journal page
    this.page = el(
      'div',
      'journal',
      `<div class="journal-inner"><header><p class="j-kicker">${say('journal.title')}</p><h2>${say('Treasures of the island')}</h2><p class="j-sum"></p></header><section class="j-charms" hidden></section><div class="j-list"></div><footer>${say('journal.close')}</footer></div>`,
    );
    this.page.hidden = true;
    document.body.appendChild(this.page);

    // Clicking the backdrop closes the journal; clicking inside the scroll sheet or charm buttons never does
    this.page.addEventListener('click', (e) => {
      if (e.target === this.page) this.toggle(false);
    });
    const inner = this.page.querySelector('.journal-inner');
    inner.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target.closest('[data-charm-toggle]');
      if (!btn) return;
      const charms = this.game?.charms;
      if (!charms || typeof charms.toggleEquip !== 'function') return;
      charms.toggleEquip(btn.dataset.charmToggle);
      this._fill();
    });

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyJ' && (this.open || this.canOpen())) this.toggle();
      else if (e.code === 'Escape' && this.open) this.toggle(false);
    });
    this.refresh();
  }

  /** The journal waits for play to begin, and for the title screen to have finished fading out. */
  canOpen() {
    if (this.game.state !== 'play' || this.game.photoMode || this.game.map?.open) return false;
    const title = document.getElementById('title');
    return !title || getComputedStyle(title).visibility === 'hidden';
  }

  refresh() {
    const n = this.places.count, total = this.places.total;
    this.counter.querySelector('.treasures-n').textContent = n;
    this.counter.querySelector('.treasures-of').textContent = say('/ {n} treasures', { n: total });
    this.counter.title = say('Treasures {n}/{total}', { n, total });
    if (this.open) this._fill();
  }

  _fillCharmsBar(charms) {
    const bar = this.page.querySelector('.j-charms');
    if (!bar) return;
    if (!charms || typeof charms.getEquipped !== 'function') {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    const zh = isZh();
    const equipped = charms.getEquipped();
    bar.hidden = false;
    const slots = [0, 1].map((idx) => {
      const id = equipped[idx];
      const meta = id ? charms.getMeta?.(id) : null;
      if (meta) {
        const tint = css(meta.color || [1, 0.84, 0.55]);
        const keyBadge = meta.activeKey ? `<kbd>${esc(meta.activeKey)}</kbd>` : '';
        return `<button type="button" class="j-slot filled" data-charm-toggle="${esc(id)}" style="--tint:${tint}" title="${zh ? '点击卸下护符' : 'Click to unequip'}"><span class="j-slot-ico">${meta.icon || ''}</span><span class="j-slot-body"><span class="j-slot-name">${keyBadge}${esc(meta.title)}</span><span class="j-slot-sub">${esc(meta.short || '')}</span></span><span class="j-slot-x" aria-hidden="true">×</span></button>`;
      }
      return `<div class="j-slot empty"><span class="j-slot-dot"></span><span class="j-slot-placeholder">${zh ? '空护符槽 · 点击下方已发现宝物佩戴' : 'Empty slot · equip a found treasure below'}</span></div>`;
    }).join('');

    bar.innerHTML = `<div class="j-charms-head"><span class="j-charms-label">${zh ? `已佩戴护符（${equipped.length} / 2）` : `Equipped charms (${equipped.length} / 2)`}</span><span class="j-charms-tip">${zh ? '点击槽位可快捷卸下' : 'Click an equipped slot to remove'}</span></div><div class="j-charms-slots">${slots}</div>`;
  }

  _fill() {
    const list = this.page.querySelector('.j-list');
    const n = this.places.count, total = this.places.total;
    const charms = this.game?.charms || null;
    const zh = isZh();

    this.page.querySelector('.j-sum').textContent = n === total ? say('all {n} found', { n: total }) : say('{n} of {total} found', { n, total });
    this._fillCharmsBar(charms);

    const equipped = charms && typeof charms.getEquipped === 'function' ? charms.getEquipped() : [];
    const atCap = equipped.length >= 2;

    list.innerHTML = this.places.list.filter((p) => p.treasure).map((p) => {
      const t = p.treasure;
      if (t.found) {
        const meta = charms?.getMeta?.(t.id) || null;
        const on = !!(charms && charms.isEquipped?.(t.id));
        let charmHtml = '';
        if (meta) {
          const btnLabel = on ? (zh ? '卸下' : 'Unequip') : (zh ? '佩戴' : 'Equip');
          const keyBadge = meta.activeKey ? `<kbd>${esc(meta.activeKey)}</kbd>` : '';
          const btnCls = `j-equip-btn${on ? ' active' : atCap ? ' at-cap' : ''}`;
          charmHtml = `<div class="j-charm-row"><div class="j-charm-info"><span class="j-charm-ico">${meta.icon || ''}</span><p class="j-charm-desc">${keyBadge}${esc(meta.desc)}</p></div><button type="button" class="${btnCls}" data-charm-toggle="${esc(t.id)}" aria-pressed="${on}">${btnLabel}</button></div>`;
        }
        const badgeHtml = on ? `<span class="j-equipped-tag">${zh ? '佩戴中' : 'Active'}</span>` : '';
        return `<article class="j-entry found${on ? ' equipped' : ''}" style="--tint:${css(t.tint)}"><span class="j-gem"></span><div class="j-body"><div class="j-head"><h3>${esc(tr(t.def.name))}</h3>${badgeHtml}</div><p class="j-where">${esc(tr(p.def.name))}</p><p class="j-lore">${esc(tr(t.def.lore))}</p>${charmHtml}</div></article>`;
      }
      return `<article class="j-entry"><span class="j-gem"></span><div class="j-body"><h3>${p.visited ? esc(tr(p.def.name)) : say('Not yet found')}</h3><p class="j-lore">${esc(tr(p.def.hint) || say('Somewhere on the island.'))}</p></div></article>`;
    }).join('');
  }

  /** Open or close the page. The world holds still while it is open. */
  toggle(on = !this.open) {
    if (on === this.open) return;
    this.open = on;
    if (on) {
      if (document.pointerLockElement) document.exitPointerLock?.();
      this._fill();
      this.page.hidden = false;
      void this.page.offsetWidth;             // lay it out transparent first, so the fade runs
      this.page.classList.add('show');
    } else {
      this.page.classList.remove('show');
      setTimeout(() => { if (!this.open) this.page.hidden = true; }, 400);
      this.game.input?.pressed?.clear();      // keys tapped while reading are not flying orders
    }
    this.game.paused = on;
  }

  /** The rider has come into a place for the first time this flight. */
  arrive(pl) {
    this.game.toast?.(tr(pl.def.name));
  }

  found(pl) {
    const t = pl.treasure;
    this.card.querySelector('.tc-name').textContent = tr(t.def.name);
    this.card.querySelector('.tc-lore').textContent = tr(t.def.lore) || '';
    this.card.querySelector('.tc-place').textContent = tr(pl.def.name) || '';
    this.card.style.setProperty('--tint', css(t.tint));
    this.card.classList.add('show');
    this.cardT = 8;
    this.refresh();
    this.counter.classList.remove('bump');
    void this.counter.offsetWidth;
    this.counter.classList.add('bump');
    if (this.places.count === this.places.total) setTimeout(() => this.game.toast?.(say('every treasure found — the island has no secrets left')), 8600);
  }

  update(dt) {
    if (this.cardT > 0 && (this.cardT -= dt) <= 0) this.card.classList.remove('show');
  }
}
