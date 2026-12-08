// The errand's corner of the HUD: where the parcel is going (top right, in the manner of the seed
// compass), the landing prompt, the card that comes up when a parcel is delivered, and the badge
// for the trick. The base elements live in index.html; errand badges, warmth/fragile/gather
// indicators, wax-seal counts and micro-story slips are self-injected here to keep index.html and
// style.css untouched. A missing base element is simply skipped.
import { tr } from '../i18n/index.js';
import { L, UI_COPY } from './errands.js';

const $ = (id) => (typeof document !== 'undefined' ? document.getElementById(id) : null);

export const far = (m) => (m < 995 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`);

const STYLE_ID = 'pw-hud-errands-style';

const WAX_SEAL_SVG = `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 1.8l2.2 1.8 2.8-.4 1.1 2.6 2.6 1.1-.4 2.8 1.8 2.2-1.8 2.2.4 2.8-2.6 1.1-1.1 2.6-2.8-.4L12 22.2l-2.2-1.8-2.8.4-1.1-2.6-2.6-1.1.4-2.8L1.8 12l1.8-2.2-.4-2.8 2.6-1.1 1.1-2.6 2.8.4z" fill="currentColor" opacity="0.28"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 7.5l1.25 3.15 3.25.25-2.5 2.1.78 3.2L12 14.45 9.22 16.2l.78-3.2-2.5-2.1 3.25-.25z" fill="currentColor"/></svg>`;

const HUD_ERRAND_CSS = /* css */`
/* ---------- courier situational errands & micro-stories (injected by hud.js) ---------- */
#job .job-kicker {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}
.job-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px 2px 8px;
  border-radius: 999px;
  font: 600 10px/1.35 "Karla", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  letter-spacing: 0.14em;
  text-transform: none;
  color: var(--errand-color, var(--gold));
  background: var(--errand-bg, rgba(255, 211, 107, 0.14));
  border: 1px solid rgba(255, 248, 236, 0.22);
  border-color: color-mix(in srgb, var(--errand-color, #ffd36b) 52%, rgba(255, 255, 255, 0.24));
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  box-shadow: 0 3px 14px rgba(5, 16, 36, 0.26), 0 0 12px var(--errand-glow, rgba(255, 211, 107, 0.25));
  text-shadow: 0 1px 6px rgba(0, 14, 34, 0.45);
}
.job-badge-icon {
  font-size: 11px;
  line-height: 1;
  opacity: 0.95;
}
.job-seals {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px 2px 6px;
  border-radius: 999px;
  color: var(--gold);
  background: rgba(12, 24, 44, 0.34);
  border: 1px solid rgba(255, 211, 107, 0.32);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font: 600 11px/1.2 "Karla", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  letter-spacing: 0.08em;
  opacity: 0.88;
  transition: transform 0.28s ease, box-shadow 0.35s ease, opacity 0.25s ease;
}
.job-seals.empty {
  opacity: 0.56;
}
.job-seals svg {
  color: var(--gold);
  filter: drop-shadow(0 0 5px rgba(255, 211, 107, 0.65));
}
.job-seals.seal-pop {
  animation: pw-seal-pop 0.9s cubic-bezier(0.2, 0.9, 0.25, 1);
}
@keyframes pw-seal-pop {
  0%   { transform: scale(1); box-shadow: 0 0 0 rgba(255, 211, 107, 0); }
  32%  { transform: scale(1.22); box-shadow: 0 0 22px rgba(255, 211, 107, 0.85); }
  100% { transform: scale(1); box-shadow: 0 0 8px rgba(255, 211, 107, 0.25); }
}

.job-errand {
  margin-top: 8px;
  margin-left: auto;
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  padding: 7px 12px 8px;
  min-width: 176px;
  max-width: 286px;
  border-radius: 12px;
  background: rgba(10, 22, 42, 0.34);
  border: 1px solid rgba(255, 248, 236, 0.16);
  border-color: color-mix(in srgb, var(--errand-color, #ffd36b) 28%, rgba(255, 248, 236, 0.16));
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 8px 24px rgba(5, 16, 36, 0.24);
  transition: border-color 0.35s ease, box-shadow 0.35s ease, opacity 0.3s ease;
}
.job-errand.is-done {
  border-color: rgba(255, 211, 107, 0.62);
  box-shadow: 0 8px 26px rgba(5, 16, 36, 0.28), 0 0 18px rgba(255, 211, 107, 0.28);
}
.job-errand.is-pulse {
  animation: pw-errand-pulse 0.85s ease;
}
@keyframes pw-errand-pulse {
  0%   { transform: scale(1); }
  35%  { transform: scale(1.045); box-shadow: 0 0 24px var(--errand-glow, rgba(255, 211, 107, 0.6)); }
  100% { transform: scale(1); }
}
.job-errand-item {
  font: 500 12px/1.25 "Karla", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  letter-spacing: 0.06em;
  color: rgba(255, 248, 236, 0.92);
}
.job-errand-row {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  font: 500 11px/1.3 "Karla", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  letter-spacing: 0.08em;
  color: var(--errand-color, var(--gold));
}
.job-errand.is-done .job-errand-row {
  color: var(--gold);
}
.job-errand.is-muted .job-errand-row {
  color: rgba(255, 248, 236, 0.64);
}
.job-errand-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
  flex: none;
}
.job-errand.is-muted .job-errand-dot {
  box-shadow: none;
  opacity: 0.55;
}
.job-warm-track {
  width: 100%;
  min-width: 160px;
  height: 3.5px;
  margin-top: 1px;
  border-radius: 999px;
  background: rgba(255, 248, 236, 0.16);
  overflow: hidden;
}
.job-warm-fill {
  height: 100%;
  width: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #ff7e47, #ffb56b, #ffe08a);
  box-shadow: 0 0 10px rgba(255, 168, 92, 0.65);
  transition: width 0.12s linear, opacity 0.35s ease, filter 0.35s ease;
}
.job-errand.is-low .job-warm-fill {
  background: linear-gradient(90deg, #ff8855, #ffd36b);
  filter: brightness(1.08);
}
.job-errand.is-muted .job-warm-fill {
  opacity: 0.25;
  box-shadow: none;
}

/* ---------- delivery card: golden wax seal & micro-story slip ---------- */
.card.has-extra .card-sub {
  white-space: normal;
  max-width: min(600px, 86vw);
  margin-left: auto;
  margin-right: auto;
  line-height: 1.5;
}
.card-seal {
  margin: 11px auto 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 5px 15px 5px 12px;
  border-radius: 999px;
  font: 600 11px/1.3 "Karla", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  letter-spacing: 0.16em;
  white-space: normal;
  max-width: min(520px, 84vw);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}
.card-seal.is-gold {
  color: #fff6dc;
  background: linear-gradient(135deg, rgba(255, 211, 107, 0.28), rgba(255, 159, 67, 0.18));
  border: 1px solid rgba(255, 216, 122, 0.68);
  box-shadow: 0 6px 24px rgba(10, 22, 42, 0.32), 0 0 22px rgba(255, 211, 107, 0.36);
}
.card-seal.is-gold svg {
  color: var(--gold);
  filter: drop-shadow(0 0 8px rgba(255, 211, 107, 0.85));
}
.card-seal.is-note {
  color: rgba(255, 248, 236, 0.86);
  background: rgba(10, 22, 42, 0.34);
  border: 1px solid rgba(255, 248, 236, 0.22);
  box-shadow: 0 4px 18px rgba(5, 16, 36, 0.24);
  font-weight: 500;
  letter-spacing: 0.08em;
}
.card-story {
  margin: 12px auto 0;
  padding: 9px 18px;
  max-width: min(520px, 84vw);
  white-space: normal;
  border-radius: 14px;
  background: rgba(10, 22, 42, 0.36);
  border: 1px solid rgba(255, 226, 156, 0.24);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 8px 28px rgba(4, 14, 30, 0.28);
  font: italic 400 14.5px/1.62 "Fraunces", "Songti SC", "Noto Serif SC", Georgia, serif;
  letter-spacing: 0.04em;
  color: rgba(255, 248, 236, 0.94);
  text-shadow: 0 1px 10px rgba(0, 18, 44, 0.52);
}
:lang(zh) .card-story {
  font-style: normal;
}
.card-story-note {
  display: block;
  margin-top: 4px;
  font: 500 11.5px/1.45 "Karla", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  letter-spacing: 0.06em;
  color: rgba(255, 232, 184, 0.84);
}
`;

export class Hud {
  constructor() {
    this.el = {
      job: $('job'), jobName: $('jobName'), jobSpot: $('jobSpot'), jobDist: $('jobDist'), jobCount: $('jobCount'), jobArrow: $('jobCompass')?.firstElementChild,
      prompt: $('prompt'), card: $('card'), cardKicker: $('cardKicker'), cardName: $('cardName'), cardSub: $('cardSub'),
      trick: $('trick'), keys: $('keys'),
    };
    this._prompt = null;
    this._cardT = 0;
    this._queue = [];
    this._hints = new Set();
    this._lastStateKey = '';
    this._injectUi();
  }

  /** Self-inject lightweight CSS & DOM nodes inside #job and #card (stays under #hud.quiet). */
  _injectUi() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById(STYLE_ID) && document.head) {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = HUD_ERRAND_CSS;
      document.head.appendChild(style);
    }

    const e = this.el;
    if (e.job) {
      const kicker = e.job.querySelector('.job-kicker');
      if (kicker && !e.job.querySelector('#jobBadge')) {
        const badge = document.createElement('span');
        badge.id = 'jobBadge';
        badge.className = 'job-badge';
        badge.hidden = true;
        badge.innerHTML = '<span class="job-badge-icon"></span><span class="job-badge-text"></span>';
        kicker.insertBefore(badge, kicker.firstChild);
        e.jobBadge = badge;
        e.jobBadgeIcon = badge.querySelector('.job-badge-icon');
        e.jobBadgeText = badge.querySelector('.job-badge-text');
      }

      const meta = e.job.querySelector('.job-meta');
      if (meta && !e.job.querySelector('#jobSeals')) {
        const seals = document.createElement('span');
        seals.id = 'jobSeals';
        seals.className = 'job-seals empty';
        seals.title = L(UI_COPY.sealsTitle);
        seals.innerHTML = `${WAX_SEAL_SVG}<span id="jobSealCount">0</span>`;
        meta.appendChild(seals);
        e.jobSeals = seals;
        e.jobSealCount = seals.querySelector('#jobSealCount');
      }

      if (!e.job.querySelector('#jobErrand')) {
        const box = document.createElement('div');
        box.id = 'jobErrand';
        box.className = 'job-errand';
        box.hidden = true;
        box.innerHTML =
          '<div class="job-errand-item" id="jobErrandItem"></div>' +
          '<div class="job-errand-row"><span class="job-errand-dot"></span><span id="jobErrandState"></span></div>' +
          '<div class="job-warm-track" id="jobWarmTrack" hidden><div class="job-warm-fill" id="jobWarmFill"></div></div>';
        e.job.appendChild(box);
        e.jobErrand = box;
        e.jobErrandItem = box.querySelector('#jobErrandItem');
        e.jobErrandState = box.querySelector('#jobErrandState');
        e.jobWarmTrack = box.querySelector('#jobWarmTrack');
        e.jobWarmFill = box.querySelector('#jobWarmFill');
      }
    }

    if (e.card) {
      if (!e.card.querySelector('#cardSeal')) {
        const seal = document.createElement('div');
        seal.id = 'cardSeal';
        seal.className = 'card-seal';
        seal.hidden = true;
        e.card.appendChild(seal);
        e.cardSeal = seal;
      }
      if (!e.card.querySelector('#cardStory')) {
        const story = document.createElement('div');
        story.id = 'cardStory';
        story.className = 'card-story';
        story.hidden = true;
        e.card.appendChild(story);
        e.cardStory = story;
      }
    }
  }

  /** The parcel's destination (null hides the panel). Optional `errand` & `seals` extend the panel. */
  job(name, spot, count, errand = null, seals = null) {
    const e = this.el;
    if (!e.job) return;
    e.job.hidden = !name;
    if (!name) return;
    e.jobName.textContent = tr(name);
    if (e.jobSpot) e.jobSpot.textContent = spot ? ` · ${tr(spot)}` : '';
    if (e.jobCount) e.jobCount.textContent = count;

    if (seals !== null && seals !== undefined) this.seals(seals, false);

    if (errand) {
      e.job.style.setProperty('--errand-color', errand.color || '#ffd36b');
      e.job.style.setProperty('--errand-glow', errand.glow || 'rgba(255, 211, 107, 0.48)');
      e.job.style.setProperty('--errand-bg', errand.bg || 'rgba(255, 211, 107, 0.14)');
      if (e.jobBadge) {
        e.jobBadge.hidden = false;
        if (e.jobBadgeIcon) e.jobBadgeIcon.textContent = errand.icon || '';
        if (e.jobBadgeText) e.jobBadgeText.textContent = errand.badge || '';
      }
      if (e.jobErrand) {
        e.jobErrand.hidden = false;
        if (e.jobErrandItem) e.jobErrandItem.textContent = errand.item || '';
        this._lastStateKey = '';
      }
    } else {
      if (e.jobBadge) e.jobBadge.hidden = true;
      if (e.jobErrand) e.jobErrand.hidden = true;
    }

    // a little flourish when it changes
    e.job.classList.remove('fresh');
    void e.job.offsetWidth;
    e.job.classList.add('fresh');
  }

  /** Update the live situational status inside #job (warm bar, fragile badge, gather progress). */
  jobStatus(status) {
    const e = this.el;
    if (!e.jobErrand || !status) return;
    const key = `${status.text}|${status.showBar ? 1 : 0}|${status.done ? 1 : 0}|${status.muted ? 1 : 0}|${status.low ? 1 : 0}`;
    if (key !== this._lastStateKey) {
      this._lastStateKey = key;
      if (e.jobErrandState) e.jobErrandState.textContent = status.text || '';
      e.jobErrand.classList.toggle('is-done', !!status.done);
      e.jobErrand.classList.toggle('is-muted', !!status.muted);
      e.jobErrand.classList.toggle('is-low', !!status.low);
      if (e.jobWarmTrack) e.jobWarmTrack.hidden = !status.showBar;
    }
    if (status.showBar && e.jobWarmFill) {
      const pct = Math.max(0, Math.min(100, (status.progress ?? 0) * 100));
      e.jobWarmFill.style.width = `${pct.toFixed(1)}%`;
    }
    if (status.pulse) {
      e.jobErrand.classList.remove('is-pulse');
      void e.jobErrand.offsetWidth;
      e.jobErrand.classList.add('is-pulse');
    }
  }

  /** Update the golden wax seal counter in #job. */
  seals(count, pop = false) {
    const e = this.el;
    if (!e.jobSeals) return;
    const n = Math.max(0, Number(count) || 0);
    if (e.jobSealCount) e.jobSealCount.textContent = n;
    e.jobSeals.classList.toggle('empty', n === 0);
    if (pop) {
      e.jobSeals.classList.remove('seal-pop');
      void e.jobSeals.offsetWidth;
      e.jobSeals.classList.add('seal-pop');
    }
  }

  /** Distance and bearing (radians, relative to the way she is heading) to where the parcel is going. */
  jobAt(dist, bearing) {
    const e = this.el;
    if (!e.job || e.job.hidden) return;
    if (e.jobArrow) e.jobArrow.style.transform = `rotate(${(bearing * 180) / Math.PI}deg)`;
    if (e.jobDist) e.jobDist.textContent = far(dist);
  }

  /** The line at the foot of the screen (html; null to clear it). */
  prompt(html) {
    const e = this.el.prompt;
    if (!e || html === this._prompt) return;
    this._prompt = html;
    if (html) { e.innerHTML = html; e.classList.add('show'); } else e.classList.remove('show');
  }

  /**
   * A card in the middle of the sky: small capitals, a name, a line under it. One at a time.
   * Optional `extra`: `{ seal, sealLabel, note, story }` for delivery seal & micro-story slip.
   */
  card(kicker, name, sub = '', seconds = 4.2, extra = null) {
    this._queue.push({ kicker, name, sub, seconds, extra });
  }

  /** The trick's badge: '' hidden, 'ready', 'cool' (just used). */
  trick(state) {
    const e = this.el.trick;
    if (!e || e.dataset.state === state) return;
    e.dataset.state = state;
    e.hidden = !state;
    e.classList.toggle('cool', state === 'cool');
  }

  /** Add a line to the title screen's list of keys (once per key). */
  hint(key, html) {
    const e = this.el.keys;
    if (!e || this._hints.has(key)) return;
    this._hints.add(key);
    const d = document.createElement('div');
    d.innerHTML = html;
    e.appendChild(d);
  }

  update(dt) {
    const e = this.el;
    if (!e.card) return;
    if (this._cardT > 0) {
      this._cardT -= dt;
      if (this._cardT <= 0.9) e.card.classList.remove('show');        // (it takes most of a second to fade)
      return;
    }
    const c = this._queue.shift();
    if (!c) return;
    e.cardKicker.textContent = c.kicker;
    e.cardName.textContent = c.name;
    e.cardSub.textContent = c.sub;

    const ex = c.extra;
    e.card.classList.toggle('has-extra', !!ex);
    if (e.cardSeal) {
      if (ex && (ex.sealLabel || (!ex.story && ex.note))) {
        e.cardSeal.hidden = false;
        e.cardSeal.className = `card-seal ${ex.seal ? 'is-gold' : 'is-note'}`;
        e.cardSeal.textContent = '';
        if (ex.seal) {
          e.cardSeal.innerHTML = `${WAX_SEAL_SVG}<span></span>`;
          e.cardSeal.lastElementChild.textContent = ex.sealLabel;
        } else {
          e.cardSeal.textContent = ex.sealLabel || ex.note;
        }
      } else {
        e.cardSeal.hidden = true;
      }
    }
    if (e.cardStory) {
      if (ex && ex.story) {
        e.cardStory.hidden = false;
        e.cardStory.textContent = `“${ex.story}”`;
        if (ex.note) {
          const noteEl = document.createElement('span');
          noteEl.className = 'card-story-note';
          noteEl.textContent = ex.note;
          e.cardStory.appendChild(noteEl);
        }
      } else {
        e.cardStory.hidden = true;
      }
    }

    e.card.classList.add('show');
    this._cardT = c.seconds + 0.9;
  }
}
