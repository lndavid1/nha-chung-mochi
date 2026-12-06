import { useSyncExternalStore } from 'react';

/**
 * SOUND ENGINE — Cozy Soft Acoustic (Web Audio API thuần, 0 file âm thanh)
 * - Chỉ dùng sine / triangle qua low-pass ấm + đường bao ADSR, thang ngũ cung C Major
 * - iOS Safari: auto-unlock ở lần chạm đầu, suspend khi ẩn app / khóa máy
 * - Mọi lời gọi play() đều an toàn (không bao giờ ném lỗi)
 */

const STORAGE_KEY = 'mochi_sound_settings_v1';
const DEFAULTS = {
  bgmEnabled: true,
  bgmVolume: 0.35,
  sfxEnabled: true,
  sfxVolume: 0.75,
  muted: false,
  bgmMode: 'auto' // 'auto' | 'day' | 'night' | 'off'
};

const VOICE_CAP = 56;
const CROSSFADE_SEC = 1.2;

// ---------- Trạng thái nội bộ ----------
let ctx = null;
let master = null;
let comp = null;
let bgmBus = null;
let sfxBus = null;
let noiseBuf = null;
let voices = 0;
let volMul = 1;
let timer = null;
let curTrackName = null;
let tracks = [];
let hiddenNow = false;
let unlockBound = false;
let gameState = { isNight: false, isArcade: false };
const lastPlayed = {};
const listeners = new Set();

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return { ...DEFAULTS };
}

let settings = loadSettings();

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

function notify() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
}

// ---------- Thang âm ngũ cung C Major ----------
const PENT = [0, 2, 4, 7, 9];
function pent(i, base = 261.63) {
  const oct = Math.floor(i / 5);
  const off = PENT[((i % 5) + 5) % 5] + 12 * oct;
  return base * Math.pow(2, off / 12);
}
const rnd = (a, b) => a + Math.random() * (b - a);

// ---------- AudioContext lười + Unlock iOS ----------
function ensureCtx() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC({ latencyHint: 'interactive' });
  } catch {
    try {
      ctx = new AC();
    } catch {
      ctx = null;
      return null;
    }
  }

  master = ctx.createGain();
  comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 24;
  comp.ratio.value = 6;
  comp.attack.value = 0.004;
  comp.release.value = 0.22;
  bgmBus = ctx.createGain();
  sfxBus = ctx.createGain();
  bgmBus.connect(master);
  sfxBus.connect(master);
  master.connect(comp);
  comp.connect(ctx.destination);

  // Noise buffer dùng chung (1.5s)
  const len = Math.floor(ctx.sampleRate * 1.5);
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

  ctx.onstatechange = () => {
    if (ctx && ctx.state === 'running') {
      removeUnlockListeners();
      syncBgm();
    }
  };

  applyVolumes(true);
  return ctx;
}

const UNLOCK_EVENTS = ['touchstart', 'pointerdown', 'keydown'];

function unlock() {
  const c = ensureCtx();
  if (!c) return;
  if (c.state !== 'running' && !hiddenNow) {
    c.resume().catch(() => {});
  }
  try {
    const b = c.createBuffer(1, 1, 22050);
    const s = c.createBufferSource();
    s.buffer = b;
    s.connect(c.destination);
    s.start(0);
  } catch {
    // ignore
  }
  if (c.state === 'running') {
    removeUnlockListeners();
    syncBgm();
  }
}

function removeUnlockListeners() {
  if (!unlockBound) return;
  unlockBound = false;
  UNLOCK_EVENTS.forEach((ev) => window.removeEventListener(ev, unlock, true));
}

function bindUnlockListeners() {
  if (unlockBound || typeof window === 'undefined') return;
  unlockBound = true;
  UNLOCK_EVENTS.forEach((ev) =>
    window.addEventListener(ev, unlock, { capture: true, passive: true })
  );
}

// ---------- Âm lượng ----------
function applyVolumes(immediate = false) {
  if (!ctx) return;
  const now = ctx.currentTime;
  const set = (param, v) => {
    param.cancelScheduledValues(now);
    if (immediate) param.setValueAtTime(v, now);
    else param.setTargetAtTime(v, now, 0.05);
  };
  set(master.gain, settings.muted ? 0 : 1);
  set(bgmBus.gain, settings.bgmEnabled ? settings.bgmVolume : 0);
  set(sfxBus.gain, settings.sfxEnabled ? settings.sfxVolume : 0);
}

// ---------- Voice primitives (tự stop + disconnect) ----------
function tone(t, o) {
  if (!ctx) return;
  const isSfx = !o.dest;
  if (isSfx) {
    if (voices >= VOICE_CAP) return;
    voices++;
  }
  const dur = o.dur || 0.2;
  const a = Math.min(o.a ?? 0.006, dur * 0.6);
  const vol = Math.max(0.0002, (o.vol ?? 0.25) * (isSfx ? volMul : 1));

  const osc = ctx.createOscillator();
  osc.type = o.type || 'sine';
  const filt = ctx.createBiquadFilter();
  filt.type = o.ft || 'lowpass';
  filt.frequency.value = o.lp || 2600;
  filt.Q.value = o.q || 0.7;
  const g = ctx.createGain();

  if (o.glide && o.glide.length) {
    osc.frequency.setValueAtTime(o.glide[0][1], t);
    for (let i = 1; i < o.glide.length; i++) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, o.glide[i][1]),
        t + o.glide[i][0] * dur
      );
    }
  } else {
    osc.frequency.setValueAtTime(Math.max(20, o.f || 440), t);
  }

  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + a);
  if (o.hold) g.gain.setValueAtTime(vol, t + a + o.hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  osc.connect(filt);
  filt.connect(g);
  g.connect(o.dest || sfxBus);
  osc.start(t);
  osc.stop(t + dur + 0.03);
  osc.onended = () => {
    try {
      osc.disconnect();
      filt.disconnect();
      g.disconnect();
    } catch {
      // ignore
    }
    if (isSfx) voices--;
  };
}

function noise(t, o) {
  if (!ctx || !noiseBuf) return;
  const isSfx = !o.dest;
  if (isSfx) {
    if (voices >= VOICE_CAP) return;
    voices++;
  }
  const dur = o.dur || 0.1;
  const a = Math.min(o.a ?? 0.004, dur * 0.6);
  const vol = Math.max(0.0002, (o.vol ?? 0.1) * (isSfx ? volMul : 1));

  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const filt = ctx.createBiquadFilter();
  filt.type = o.ft || 'bandpass';
  filt.frequency.setValueAtTime(o.fc || 2000, t);
  if (o.fc2) filt.frequency.exponentialRampToValueAtTime(o.fc2, t + dur);
  filt.Q.value = o.q || 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  src.connect(filt);
  filt.connect(g);
  g.connect(o.dest || sfxBus);
  src.start(t, Math.random() * 0.8, dur + 0.05);
  src.onended = () => {
    try {
      src.disconnect();
      filt.disconnect();
      g.disconnect();
    } catch {
      // ignore
    }
    if (isSfx) voices--;
  };
}

// ---------- Thư viện SFX ----------
const chime = (t, f, vol = 0.18, dur = 0.5) => {
  tone(t, { f, dur, vol, a: 0.004, lp: 4200 });
  tone(t, { f: f * 2.01, dur: dur * 0.45, vol: vol * 0.28, a: 0.003, lp: 5000 });
};
const arp = (t, freqs, gap, o = {}) =>
  freqs.forEach((f, i) =>
    tone(t + i * gap, {
      f,
      dur: o.dur || 0.45,
      vol: o.vol || 0.15,
      type: o.type || 'triangle',
      lp: o.lp || 3200,
      a: 0.006
    })
  );

const SFX = {
  // ---- UI ----
  tap: (t) => {
    tone(t, { glide: [[0, 330], [1, 190]], dur: 0.05, type: 'triangle', vol: 0.26, lp: 1500 });
    noise(t, { dur: 0.02, fc: 1500, q: 1, vol: 0.07 });
  },
  sheetOpen: (t) => {
    tone(t, { glide: [[0, 330], [1, 640]], dur: 0.22, type: 'triangle', vol: 0.14, lp: 1700, a: 0.03 });
    noise(t, { dur: 0.2, fc: 600, fc2: 2200, q: 0.6, vol: 0.04, a: 0.05 });
  },
  sheetClose: (t) => {
    tone(t, { glide: [[0, 600], [1, 300]], dur: 0.2, type: 'triangle', vol: 0.12, lp: 1600, a: 0.02 });
    noise(t, { dur: 0.18, fc: 2000, fc2: 600, q: 0.6, vol: 0.035, a: 0.03 });
  },
  coin: (t) => {
    chime(t, 1318.5, 0.17, 0.16);
    chime(t + 0.07, 1760, 0.17, 0.4);
  },
  buy: (t) => {
    chime(t, 880, 0.17, 0.8);
    chime(t + 0.05, 1318.5, 0.1, 0.7);
    chime(t + 0.2, 1568, 0.14, 0.2);
    chime(t + 0.29, 1760, 0.14, 0.3);
  },
  error: (t) => {
    tone(t, { glide: [[0, 200], [1, 110]], dur: 0.22, vol: 0.3, lp: 500, a: 0.01 });
  },
  nudge: (t) => {
    [1046.5, 1318.5, 1568, 1760, 2093].forEach((f, i) =>
      chime(t + i * 0.1 + rnd(0, 0.02), f, 0.11, 1.0)
    );
  },

  // ---- Căn phòng ----
  lightSwitch: (t) => {
    noise(t, { dur: 0.02, fc: 3000, q: 3, vol: 0.22 });
    tone(t, { glide: [[0, 1300], [1, 700]], dur: 0.035, type: 'triangle', vol: 0.12, lp: 3000 });
    noise(t + 0.06, { dur: 0.015, fc: 2200, q: 3, vol: 0.14 });
  },
  plantWiggle: (t) => {
    for (let i = 0; i < 3; i++) {
      noise(t + i * 0.07, {
        dur: 0.1,
        fc: rnd(3000, 4500),
        fc2: rnd(4500, 6000),
        q: 0.7,
        vol: 0.07,
        a: 0.02
      });
    }
    tone(t, { glide: [[0, 420], [1, 520]], dur: 0.2, vol: 0.05, lp: 900, a: 0.03 });
  },
  vinyl: (t) => {
    for (let i = 0; i < 7; i++) {
      noise(t + rnd(0, 0.5), { dur: 0.012, fc: rnd(4500, 7000), q: 2, vol: 0.05 });
    }
    [293.7, 349.2, 523.3].forEach((f, i) =>
      tone(t + 0.18 + i * 0.02, { f, dur: 1.3, vol: 0.09, type: 'triangle', lp: 1500, a: 0.04 })
    );
  },
  teaSteam: (t) => {
    noise(t, { dur: 0.9, fc: 4500, fc2: 2500, q: 0.8, vol: 0.06, a: 0.25 });
  },
  sparkle: (t) => {
    for (let i = 0; i < 4; i++) {
      chime(t + i * 0.055, pent(10 + Math.floor(rnd(0, 5)), 261.63), 0.09, 0.35);
    }
  },
  paper: (t) => {
    for (let i = 0; i < 3; i++) {
      noise(t + i * rnd(0.05, 0.09), {
        dur: rnd(0.04, 0.08),
        fc: rnd(2200, 3200),
        q: 0.5,
        vol: 0.09
      });
    }
  },
  shutter: (t) => {
    noise(t, { dur: 0.03, fc: 2200, q: 2, vol: 0.2 });
    tone(t, { glide: [[0, 900], [1, 400]], dur: 0.05, type: 'triangle', vol: 0.1, lp: 2000 });
    noise(t + 0.07, { dur: 0.03, fc: 1700, q: 2, vol: 0.16 });
  },
  giftOpen: (t) => {
    noise(t, { dur: 0.12, fc: 1500, fc2: 4000, q: 0.6, vol: 0.2 });
    arp(t + 0.04, [523.25, 659.25, 783.99, 1046.5], 0.07, { vol: 0.16, dur: 0.4 });
    [523.25, 659.25, 783.99].forEach((f) =>
      tone(t + 0.32, { f, dur: 1.2, vol: 0.08, lp: 2200, a: 0.02 })
    );
    for (let i = 0; i < 4; i++) chime(t + 0.35 + i * 0.07, pent(11 + (i % 5)), 0.07, 0.4);
  },

  // ---- Thú cưng ----
  petPat: (t, o) => {
    const ci = Math.min(o.comboIndex || 0, 9);
    const f = pent(3 + ci);
    tone(t, { glide: [[0, f * 1.25], [1, f]], dur: 0.13, vol: 0.26, lp: 1500, a: 0.01 });
    tone(t + 0.06, { f: f * 2, dur: 0.2, vol: 0.07, lp: 3000 });
  },
  petVoice: (t, o) => {
    const sp = o.species || 'cat';
    if (sp === 'corgi' || sp === 'dog') {
      tone(t, { glide: [[0, 430], [0.25, 310], [1, 200]], dur: 0.15, type: 'triangle', vol: 0.4, lp: 1100, a: 0.008 });
      noise(t, { dur: 0.05, fc: 900, q: 0.9, vol: 0.09 });
    } else if (sp === 'rabbit') {
      tone(t, { glide: [[0, 1800], [0.5, 2400], [1, 2000]], dur: 0.09, vol: 0.13, lp: 4000 });
      tone(t + 0.12, { glide: [[0, 2000], [0.5, 2600], [1, 2200]], dur: 0.09, vol: 0.12, lp: 4000 });
    } else {
      tone(t, {
        glide: [[0, 560], [0.35, 900], [1, 620]],
        dur: 0.3,
        type: 'triangle',
        vol: 0.42,
        ft: 'bandpass',
        lp: 1500,
        q: 1.1,
        a: 0.03
      });
    }
  },
  eat: (t) => {
    [0, 0.14, 0.28].forEach((d) => {
      noise(t + d, { dur: 0.07, fc: 900, q: 1.2, vol: 0.2 });
      tone(t + d, { glide: [[0, 210], [1, 140]], dur: 0.06, type: 'triangle', vol: 0.14, lp: 800 });
    });
    tone(t + 0.46, { glide: [[0, 784], [1, 1046]], dur: 0.3, vol: 0.13, lp: 2500, a: 0.02 });
  },
  bath: (t) => {
    for (let i = 0; i < 5; i++) {
      const f = rnd(400, 900);
      tone(t + i * 0.09 + rnd(0, 0.03), {
        glide: [[0, f], [1, f * 1.6]],
        dur: 0.09,
        vol: 0.15,
        lp: 2500
      });
    }
  },
  sleep: (t) => {
    tone(t, { glide: [[0, 330], [0.4, 420], [1, 200]], dur: 1.0, vol: 0.12, lp: 900, a: 0.25 });
    noise(t, { dur: 1.2, fc: 900, q: 0.5, vol: 0.045, a: 0.4 });
  },
  typeBlip: (t) => {
    tone(t, { f: rnd(620, 880), dur: 0.045, vol: 0.15, lp: 2200, a: 0.004 });
  },

  // ---- Mini-game chung ----
  win: (t) => {
    arp(t, [523.25, 659.25, 783.99, 1046.5, 1318.5], 0.1, { vol: 0.16, dur: 0.5 });
    [523.25, 659.25, 783.99, 1046.5].forEach((f) =>
      tone(t + 0.5, { f, dur: 1.2, vol: 0.07, lp: 2400, a: 0.02 })
    );
  },
  lose: (t) => {
    [392, 330, 262].forEach((f, i) =>
      tone(t + i * 0.18, { f, dur: 0.5, vol: 0.2, lp: 900, a: 0.01 })
    );
  },

  // ---- Hứng Bánh ----
  catchGood: (t, o) => {
    const f = pent(3 + Math.min(o.comboIndex || 0, 9));
    chime(t, f, 0.2, 0.2);
  },
  catchSpecial: (t) => {
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => chime(t + i * 0.04, f, 0.12, 0.6));
  },
  catchBad: (t) => {
    tone(t, { glide: [[0, 200], [0.3, 130], [0.6, 190], [1, 100]], dur: 0.4, vol: 0.3, lp: 700 });
  },
  fever: (t) => {
    arp(t, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => pent(5 + i)), 0.06, { vol: 0.15, dur: 0.3 });
  },

  // ---- Caro ----
  caroP1: (t) => {
    tone(t, { glide: [[0, 430], [1, 300]], dur: 0.1, type: 'triangle', vol: 0.3, lp: 1400 });
    noise(t, { dur: 0.02, fc: 1800, q: 1, vol: 0.08 });
  },
  caroP2: (t) => {
    tone(t, { glide: [[0, 330], [1, 235]], dur: 0.1, type: 'triangle', vol: 0.3, lp: 1100 });
    noise(t, { dur: 0.02, fc: 1300, q: 1, vol: 0.08 });
  },
  caroFade: (t) => {
    tone(t, { glide: [[0, 800], [1, 300]], dur: 0.5, vol: 0.1, lp: 1800, a: 0.05 });
    noise(t, { dur: 0.3, fc: 3000, fc2: 1500, q: 0.6, vol: 0.03, a: 0.05 });
  },

  // ---- Bắt sóng ----
  dialTick: (t) => {
    tone(t, { glide: [[0, 2200], [1, 1600]], dur: 0.02, type: 'triangle', vol: 0.1, lp: 4000, a: 0.002 });
  },
  waveSend: (t) => {
    tone(t, { f: 440, dur: 1.2, vol: 0.12, lp: 1500, a: 0.05 });
    tone(t + 0.2, { f: 659.25, dur: 1.0, vol: 0.08, lp: 1800, a: 0.05 });
  },
  bullseye: (t) => {
    SFX.win(t);
    for (let i = 0; i < 5; i++) chime(t + 0.2 + i * 0.07, pent(11 + i), 0.08, 0.4);
  },
  nearMiss: (t) => {
    chime(t, 523.25, 0.15, 0.4);
    chime(t + 0.11, 659.25, 0.15, 0.5);
  },
  miss: (t) => {
    [330, 247].forEach((f, i) =>
      tone(t + i * 0.15, { f, dur: 0.35, vol: 0.16, lp: 800, a: 0.01 })
    );
  },

  // ---- Lật thẻ ----
  cardFlip: (t) => {
    noise(t, { dur: 0.07, fc: 2000, fc2: 3500, q: 0.7, vol: 0.11 });
    tone(t, { glide: [[0, 700], [1, 500]], dur: 0.04, vol: 0.07, lp: 2000 });
  },
  cardMatch: (t, o) => {
    const b = 4 + Math.min(o.comboIndex || 0, 5);
    chime(t, pent(b), 0.18, 0.35);
    chime(t + 0.1, pent(b + 2), 0.18, 0.5);
  },
  cardMismatch: (t) => {
    tone(t, { f: 262, dur: 0.25, vol: 0.14, lp: 600 });
    tone(t + 0.1, { f: 247, dur: 0.28, vol: 0.14, lp: 600 });
  },

  // ---- Mochi Chạy Phố ----
  laneSwipe: (t) => {
    noise(t, { dur: 0.12, fc: 1200, fc2: 3000, q: 0.6, vol: 0.08, a: 0.03 });
  },
  jump: (t) => {
    tone(t, { glide: [[0, 300], [1, 700]], dur: 0.2, type: 'triangle', vol: 0.22, lp: 2000, a: 0.01 });
  },
  slide: (t) => {
    tone(t, { glide: [[0, 600], [1, 250]], dur: 0.18, type: 'triangle', vol: 0.18, lp: 1800, a: 0.01 });
    noise(t, { dur: 0.16, fc: 2500, fc2: 900, q: 0.6, vol: 0.05 });
  },
  runCoin: (t, o) => {
    const f = pent(5 + Math.min(o.comboIndex || 0, 9));
    tone(t, { f, dur: 0.15, vol: 0.2, lp: 3500, a: 0.004 });
    tone(t, { f: f * 2, dur: 0.1, vol: 0.06, lp: 5000, a: 0.003 });
  },
  powerUp: (t) => {
    arp(t, [523.25, 659.25, 783.99, 987.77, 1318.5], 0.06, { vol: 0.15, dur: 0.5 });
    noise(t, { dur: 0.35, fc: 1000, fc2: 6000, q: 0.6, vol: 0.04, a: 0.05 });
  },
  shieldBreak: (t) => {
    noise(t, { dur: 0.1, fc: 2500, q: 0.7, vol: 0.24 });
    tone(t, { glide: [[0, 900], [1, 300]], dur: 0.15, vol: 0.12, lp: 2000 });
    tone(t, { glide: [[0, 180], [1, 60]], dur: 0.3, vol: 0.32, lp: 400 });
  },
  passPartner: (t) => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const at = [0, 0.12, 0.24, 0.4];
    const dur = [0.14, 0.14, 0.18, 0.8];
    notes.forEach((f, i) => {
      tone(t + at[i], { f, dur: dur[i], vol: 0.2, type: 'triangle', lp: 2000, a: 0.015 });
      tone(t + at[i], { f: f * 2, dur: dur[i], vol: 0.05, lp: 3000, a: 0.015 });
    });
  },
  crash: (t) => {
    noise(t, { dur: 0.22, fc: 700, q: 0.5, vol: 0.3, ft: 'lowpass' });
    tone(t, { glide: [[0, 220], [1, 70]], dur: 0.4, vol: 0.3, lp: 500 });
    tone(t + 0.1, { glide: [[0, 392], [1, 196]], dur: 0.35, vol: 0.12, lp: 1000 });
  },
  coinPitch: (t, o) => {
    const step = Math.min(o.comboIndex || 0, 11);
    const f = 523.25 * Math.pow(2, step / 12);
    tone(t, { f, dur: 0.11, vol: 0.19, lp: 4200, a: 0.003 });
    tone(t, { f: f * 2, dur: 0.08, vol: 0.06, lp: 5800, a: 0.002 });
  },
  nearMissZap: (t) => {
    tone(t, { glide: [[0, 880], [0.4, 1760], [1, 1320]], dur: 0.14, type: 'sawtooth', vol: 0.14, lp: 3400, a: 0.004 });
    noise(t, { dur: 0.08, fc: 3800, fc2: 1800, q: 1.5, vol: 0.08 });
  },
  zoomiesRush: (t) => {
    arp(t, [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98], 0.045, { vol: 0.18, dur: 0.45, type: 'triangle' });
    noise(t, { dur: 0.45, fc: 900, fc2: 5200, q: 0.7, vol: 0.07, a: 0.04 });
  },
  boardActivate: (t) => {
    tone(t, { glide: [[0, 260], [1, 780]], dur: 0.22, type: 'triangle', vol: 0.22, lp: 2800, a: 0.01 });
    chime(t + 0.08, 1046.5, 0.14, 0.3);
  },
  boardBreak: (t) => {
    noise(t, { dur: 0.18, fc: 2200, fc2: 600, q: 0.9, vol: 0.28 });
    tone(t, { glide: [[0, 620], [1, 120]], dur: 0.28, type: 'sawtooth', vol: 0.2, lp: 1600 });
    tone(t + 0.04, { glide: [[0, 160], [1, 55]], dur: 0.34, vol: 0.32, lp: 420 });
  },
  bossThrow: (t) => {
    tone(t, { glide: [[0, 420], [0.5, 740], [1, 310]], dur: 0.18, type: 'triangle', vol: 0.19, lp: 2200, a: 0.006 });
    noise(t, { dur: 0.09, fc: 2200, fc2: 1000, q: 0.8, vol: 0.07 });
  },
  bossHit: (t) => {
    noise(t, { dur: 0.14, fc: 1400, q: 0.8, vol: 0.28 });
    tone(t, { glide: [[0, 280], [1, 95]], dur: 0.22, type: 'square', vol: 0.22, lp: 900 });
    chime(t + 0.08, 880, 0.16, 0.26);
  },
  letterCollect: (t) => {
    arp(t, [659.25, 880, 1174.66, 1567.98], 0.055, { vol: 0.17, dur: 0.38 });
    chime(t + 0.18, 2093, 0.15, 0.45);
  },
  ghostPass: (t) => {
    arp(t, [523.25, 659.25, 783.99, 1046.5, 1318.5], 0.06, { vol: 0.18, dur: 0.45, type: 'triangle' });
    noise(t, { dur: 0.22, fc: 2400, fc2: 5600, q: 0.6, vol: 0.06, a: 0.03 });
  },

  // ---- Bếp Nướng Mochi ----
  skewerPick: (t) => {
    noise(t, { dur: 0.18, fc: 5000, q: 0.6, vol: 0.07, a: 0.02 });
    tone(t, { glide: [[0, 400], [1, 800]], dur: 0.06, vol: 0.22, lp: 2500, a: 0.004 });
  },
  trayComplete: (t) => {
    noise(t, { dur: 0.4, fc: 4500, q: 0.6, vol: 0.08, a: 0.05 });
    chime(t + 0.1, 1568, 0.2, 0.9);
    chime(t + 0.22, 2093, 0.14, 0.8);
  },
  iceCrack: (t) => {
    for (let i = 0; i < 4; i++) {
      noise(t + i * rnd(0.03, 0.07), { dur: 0.02, fc: 5000, q: 3, vol: 0.18 });
    }
    [2349, 3136, 2637].forEach((f) => chime(t + rnd(0, 0.12), f, 0.06, 0.28));
  },
  chainBreak: (t) => {
    for (let i = 0; i < 3; i++) {
      noise(t + i * 0.05, { dur: 0.12, fc: 3500, q: 4, vol: 0.1 });
    }
    tone(t, { f: 1200, dur: 0.15, type: 'triangle', vol: 0.06, lp: 3500 });
    tone(t + 0.04, { f: 1800, dur: 0.15, type: 'triangle', vol: 0.05, lp: 4000 });
    tone(t, { f: 150, dur: 0.18, vol: 0.2, lp: 500 });
  },
  foilUnwrap: (t) => {
    for (let i = 0; i < 6; i++) {
      noise(t + i * rnd(0.04, 0.07), { dur: 0.03, fc: rnd(5500, 7500), q: 0.5, vol: 0.09 });
    }
  },
  lidOpen: (t) => {
    tone(t, { glide: [[0, 200], [1, 420]], dur: 0.1, type: 'triangle', vol: 0.25, lp: 1500 });
    noise(t, { dur: 0.05, fc: 1500, q: 0.8, vol: 0.1 });
    tone(t + 0.08, { f: 900, dur: 0.03, vol: 0.1, lp: 2500 });
  },
  booster: (t) => {
    arp(t, [0, 1, 2, 3, 4, 5].map((i) => pent(5 + i)), 0.05, { vol: 0.13, dur: 0.45, type: 'sine' });
    noise(t, { dur: 0.3, fc: 1200, fc2: 6500, q: 0.6, vol: 0.04, a: 0.05 });
  },

  // ---- Siêu Thị Mochi (Idle Tycoon) ----
  cashRegister: (t) => {
    chime(t, 1567.98, 0.14, 0.22);
    chime(t + 0.075, 2093.0, 0.16, 0.48);
    noise(t, { dur: 0.03, fc: 3200, q: 1.8, vol: 0.05 });
  },
  // ---- Tiệm Sushi Mochi (Sushi Empire Tycoon) ----
  sushiChop: (t) => {
    [0, 0.09, 0.18].forEach((d) => {
      noise(t + d, { dur: 0.03, fc: 1400, q: 1.4, vol: 0.12 });
      tone(t + d, { glide: [[0, 320], [1, 160]], dur: 0.04, type: 'triangle', vol: 0.1, lp: 1000 });
    });
  },
  sushiBell: (t) => {
    chime(t, 1760, 0.16, 0.45);
    chime(t + 0.02, 2637, 0.08, 0.35);
  },
  sushiClear: (t) => {
    noise(t, { dur: 0.08, fc: 3600, fc2: 1800, q: 0.8, vol: 0.1 });
    chime(t + 0.05, 1318.5, 0.12, 0.22);
  },
  farmHarvest: (t) => {
    noise(t, { dur: 0.1, fc: 2800, fc2: 4600, q: 0.7, vol: 0.12 });
    chime(t + 0.04, 1046.5, 0.14, 0.26);
    chime(t + 0.1, 1567.98, 0.12, 0.24);
  },
  fishSplash: (t) => {
    noise(t, { dur: 0.14, fc: 1600, fc2: 4200, q: 1.0, vol: 0.16 });
    tone(t + 0.03, { glide: [[0, 520], [1, 1180]], dur: 0.12, type: 'sine', vol: 0.15, lp: 2800 });
  },
  stockWarning: (t) => {
    tone(t, { glide: [[0, 260], [1, 180]], dur: 0.12, type: 'triangle', vol: 0.16, lp: 900 });
    tone(t + 0.14, { glide: [[0, 240], [1, 160]], dur: 0.14, type: 'triangle', vol: 0.16, lp: 850 });
  },
  kaitenSlide: (t) => {
    noise(t, { dur: 0.05, fc: 3200, fc2: 2000, q: 1.0, vol: 0.08 });
    chime(t + 0.02, 1174.66, 0.08, 0.16);
  },
  ramenBoil: (t) => {
    noise(t, { dur: 0.16, fc: 2200, fc2: 4400, q: 0.7, vol: 0.13 });
    tone(t + 0.04, { glide: [[0, 420], [1, 680]], dur: 0.12, type: 'sine', vol: 0.11, lp: 2000 });
  },
  vipChime: (t) => {
    arp(t, [659.25, 783.99, 1046.5, 1318.5], 0.055, { vol: 0.16, dur: 0.42, type: 'triangle' });
  },
  scooterDeliver: (t) => {
    tone(t, { glide: [[0, 140], [0.5, 280], [1, 210]], dur: 0.22, type: 'sawtooth', vol: 0.1, lp: 900 });
    chime(t + 0.12, 1318.5, 0.14, 0.26);
  },
  missionClaim: (t) => {
    arp(t, [523.25, 659.25, 783.99, 1046.5, 1567.98], 0.05, { vol: 0.18, dur: 0.35 });
  },
  managerSkill: (t) => {
    arp(t, [440, 587.33, 880, 1174.66], 0.055, { vol: 0.18, dur: 0.45, type: 'triangle' });
    noise(t, { dur: 0.2, fc: 1800, fc2: 5000, q: 0.7, vol: 0.07 });
  },
  criticArrive: (t) => {
    // Phách gỗ Hyoshigi đặc trưng Nhật Bản
    [0, 0.18].forEach((d) => {
      noise(t + d, { dur: 0.04, fc: 2600, q: 3.0, vol: 0.18 });
      tone(t + d, { glide: [[0, 980], [1, 720]], dur: 0.07, type: 'triangle', vol: 0.18, lp: 2400 });
    });
  },
  upgrade: (t) => {
    arp(t, [523.25, 659.25, 783.99, 1046.5], 0.065, { vol: 0.16, dur: 0.42, type: 'triangle' });
  },
  vipBell: (t) => {
    chime(t, 1046.5, 0.18, 0.55);
    chime(t + 0.18, 783.99, 0.18, 0.75);
  },
  buildComplete: (t) => {
    noise(t, { dur: 0.08, fc: 1400, q: 0.9, vol: 0.18 });
    arp(t + 0.04, [392.0, 523.25, 659.25, 783.99, 1046.5], 0.06, {
      vol: 0.17,
      dur: 0.5,
      type: 'triangle'
    });
  },
  sirenSoft: (t) => {
    tone(t, { glide: [[0, 520], [0.5, 690], [1, 520]], dur: 0.34, type: 'sine', vol: 0.16, lp: 1600, a: 0.03 });
    tone(t + 0.36, { glide: [[0, 520], [0.5, 690], [1, 520]], dur: 0.34, type: 'sine', vol: 0.14, lp: 1600, a: 0.03 });
  },
  droneHum: (t) => {
    tone(t, { glide: [[0, 290], [0.5, 420], [1, 587]], dur: 0.32, type: 'triangle', vol: 0.13, lp: 1400, a: 0.04 });
    chime(t + 0.18, 1318.5, 0.12, 0.38);
  },
  branchFanfare: (t) => {
    arp(t, [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0], 0.085, {
      vol: 0.16,
      dur: 0.65,
      type: 'triangle',
      lp: 3200
    });
    [523.25, 783.99, 1046.5].forEach((f) =>
      tone(t + 0.5, { f, dur: 1.1, vol: 0.09, type: 'sine', lp: 2400, a: 0.03 })
    );
  },
  skillCast: (t) => {
    arp(t, [659.25, 783.99, 1046.5, 1318.5], 0.055, { vol: 0.15, dur: 0.4, type: 'sine', lp: 3600 });
    chime(t + 0.24, 1760.0, 0.14, 0.55);
  },
  perfectChime: (t) => {
    // Tiếng chuông pha lê 2 nốt cao cực nhẹ khi nổ đơn ★ HOÀN HẢO x6
    chime(t, 1975.53, 0.12, 0.32);
    chime(t + 0.075, 2637.02, 0.14, 0.52);
  },
  chestOpen: (t) => {
    // Hợp âm mở rương hân hoan ấm áp
    noise(t, { dur: 0.06, fc: 1800, q: 1.0, vol: 0.12 });
    arp(t + 0.03, [523.25, 659.25, 783.99, 1046.5, 1318.5], 0.065, {
      vol: 0.16,
      dur: 0.55,
      type: 'triangle',
      lp: 3200
    });
    chime(t + 0.34, 1567.98, 0.14, 0.72);
  },
  weatherShift: (t) => {
    // Tiếng gió chuông tre nhẹ nhàng khi đổi thời tiết
    noise(t, { dur: 0.24, fc: 1400, fc2: 2600, q: 0.6, vol: 0.04, a: 0.06 });
    chime(t + 0.04, 1046.5, 0.09, 0.45);
    chime(t + 0.16, 1318.5, 0.08, 0.52);
  },
  rainbowChime: (t) => {
    // Hợp âm đàn hạc 4 nốt trong trẻo khi gọi Cầu Vồng Sau Mưa
    arp(t, [659.25, 783.99, 987.77, 1318.5], 0.085, {
      vol: 0.14,
      dur: 0.68,
      type: 'sine',
      lp: 3800
    });
    chime(t + 0.36, 1975.53, 0.12, 0.75);
  },
  phonePing: (t) => {
    // Tiếng chuông tin nhắn marimba 2 nốt ấm nhẹ
    tone(t, { f: 880, dur: 0.12, vol: 0.14, type: 'triangle', lp: 2400 });
    tone(t + 0.085, { f: 1174.66, dur: 0.18, vol: 0.15, type: 'triangle', lp: 2600 });
  },
  reviewStar: (t) => {
    // Tiếng chuông tăng sao Mochi Maps trong trẻo
    chime(t, 1318.5, 0.11, 0.32);
    chime(t + 0.08, 1760.0, 0.13, 0.45);
  },
  pateSizzleSale: (t) => {
    // Tiếng xèo ấm áp nhẹ + chuông tiền Xu Nhà Chung khi bán hũ Pate Độc Quyền
    noise(t, { dur: 0.12, fc: 3800, fc2: 5600, q: 0.7, vol: 0.055, a: 0.015 });
    chime(t + 0.04, 1567.98, 0.13, 0.32);
    chime(t + 0.12, 2093.0, 0.14, 0.52);
  },
  giftPop: (t) => {
    // Tiếng bật nắp hộp quà + pháo hoa tim lung linh khi mở Partner Drop
    noise(t, { dur: 0.05, fc: 2200, q: 0.9, vol: 0.14 });
    tone(t, { glide: [[0, 260], [1, 740]], dur: 0.09, type: 'triangle', vol: 0.2, lp: 2400 });
    arp(t + 0.06, [587.33, 739.99, 880.0, 1174.66, 1479.98], 0.055, {
      vol: 0.15,
      dur: 0.48,
      type: 'sine',
      lp: 3800
    });
  },
  vipArrival: (t) => {
    // Tiếng chuông đón Khách VIP 3 nốt sang trọng êm tai
    chime(t, 1046.5, 0.13, 0.35);
    chime(t + 0.11, 1318.5, 0.14, 0.42);
    chime(t + 0.22, 1567.98, 0.16, 0.65);
  },
  clawDrop: (t) => {
    // Tiếng ròng rọc cơ học chạy xuống mềm mại
    tone(t, { glide: [[0, 480], [1, 240]], dur: 0.26, type: 'triangle', vol: 0.13, lp: 1600, a: 0.015 });
    noise(t, { dur: 0.22, fc: 1800, fc2: 1100, q: 1.2, vol: 0.04 });
  },
  clawWin: (t) => {
    // Hợp âm mở quả cầu Gacha Bùa May Mắn vui nhộn
    noise(t, { dur: 0.05, fc: 2600, q: 0.8, vol: 0.11 });
    arp(t + 0.04, [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98], 0.055, {
      vol: 0.16,
      dur: 0.52,
      type: 'triangle',
      lp: 3600
    });
  },
  fairFestival: (t) => {
    // Tiếng trống lễ hội nhỏ + chuông sáng ấm khi Thả Đèn / Pháo Hoa Hội Chợ
    tone(t, { glide: [[0, 175], [1, 88]], dur: 0.16, type: 'sine', vol: 0.24, lp: 500 });
    tone(t + 0.14, { glide: [[0, 195], [1, 96]], dur: 0.15, type: 'sine', vol: 0.2, lp: 520 });
    arp(t + 0.08, [659.25, 783.99, 1046.5, 1318.5], 0.06, {
      vol: 0.15,
      dur: 0.55,
      type: 'sine',
      lp: 3600
    });
  },
  grandUnlock: (t) => {
    // Hợp âm chiến thắng rộn ràng khi mở khóa Nội Thất Giới Hạn Mốc 10!
    noise(t, { dur: 0.08, fc: 2400, q: 0.8, vol: 0.13 });
    arp(t + 0.03, [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0], 0.07, {
      vol: 0.17,
      dur: 0.72,
      type: 'triangle',
      lp: 3800
    });
  },
  chestEmpty: (t) => {
    // Tiếng "tạch / tụt nốt" hài hước khi mở trúng Rương Rỗng (Xịt 0 đồ)
    tone(t, { glide: [[0, 330], [1, 220]], dur: 0.16, type: 'triangle', vol: 0.16, lp: 1200 });
    tone(t + 0.14, { glide: [[0, 210], [1, 130]], dur: 0.24, type: 'triangle', vol: 0.15, lp: 900 });
  },
  clawSlip: (t) => {
    // Tiếng bóng gacha tuột khỏi càng rơi lạch cạch hụt hẫng
    tone(t, { glide: [[0, 420], [1, 180]], dur: 0.18, type: 'sine', vol: 0.15, lp: 1400 });
    noise(t + 0.15, { dur: 0.07, fc: 1900, q: 1.5, vol: 0.1 });
    noise(t + 0.24, { dur: 0.05, fc: 1400, q: 1.4, vol: 0.07 });
  },
  grillSizzle: (t) => {
    // Tiếng xèo xèo cực ngắn và ấm khi đặt xiên lên vỉ nướng than hồng
    noise(t, { dur: 0.14, fc: 4200, fc2: 2800, q: 0.65, vol: 0.065, a: 0.01 });
    tone(t, { glide: [[0, 290], [1, 190]], dur: 0.06, type: 'triangle', vol: 0.08, lp: 1200 });
  },
  timerTick: (t) => {
    // Tiếng tíc-tắc nhẹ nhàng khi đồng hồ Bếp Nướng còn <= 15 giây
    tone(t, { f: 980, dur: 0.045, type: 'sine', vol: 0.1, lp: 2600, a: 0.003 });
  },
  bossHorn: (t) => {
    // Âm thanh báo hiệu vào Màn Boss Đầu Lâu kịch tính
    tone(t, { glide: [[0, 185], [1, 165]], dur: 0.36, type: 'sawtooth', vol: 0.11, lp: 850, a: 0.03 });
    tone(t + 0.18, { glide: [[0, 220], [1, 196]], dur: 0.42, type: 'triangle', vol: 0.13, lp: 1100, a: 0.03 });
  },
  blazeRoar: (t) => {
    // Tiếng bùng Lửa Xanh hừng hực ấm áp + hợp âm tỏa sáng
    noise(t, { dur: 0.48, fc: 700, fc2: 2600, q: 0.8, vol: 0.16, a: 0.04 });
    arp(t + 0.04, [523.25, 659.25, 783.99, 1046.5], 0.055, { vol: 0.14, dur: 0.35 });
  },
  bombTick: (t) => {
    // Tiếng tíc-tắc ngòi nổ Bom Than khi còn <= 3 lượt
    tone(t, { f: 1280, dur: 0.04, type: 'square', vol: 0.075, lp: 2400, a: 0.002 });
    tone(t + 0.06, { f: 960, dur: 0.035, type: 'sine', vol: 0.07, lp: 2200, a: 0.002 });
  },
  bombBurn: (t) => {
    // Tiếng xì khói cháy khi Bom Than chạm 0
    noise(t, { dur: 0.38, fc: 1800, fc2: 450, q: 0.7, vol: 0.2, a: 0.01 });
    tone(t, { glide: [[0, 240], [1, 75]], dur: 0.35, type: 'sawtooth', vol: 0.16, lp: 650, a: 0.01 });
  },
  conveyorShift: (t) => {
    // Tiếng trượt cơ học êm tai khi hàng băng chuyền dịch sang trái
    noise(t, { dur: 0.18, fc: 900, fc2: 1400, q: 1.1, vol: 0.09, a: 0.02 });
    tone(t, { glide: [[0, 280], [1, 360]], dur: 0.16, type: 'triangle', vol: 0.09, lp: 1200, a: 0.01 });
  },
  vipOrderWin: (t) => {
    // Hợp âm thưởng Đơn VIP (+15s)
    arp(t, [659.25, 783.99, 1046.5, 1318.5], 0.06, { vol: 0.16, dur: 0.36 });
  },
  vipOrderFail: (t) => {
    // Âm thanh đóng băng phạt khi Đơn VIP hết giờ
    tone(t, { glide: [[0, 420], [1, 180]], dur: 0.28, type: 'triangle', vol: 0.16, lp: 900, a: 0.01 });
    noise(t + 0.08, { dur: 0.18, fc: 3200, fc2: 1600, q: 1.4, vol: 0.1, a: 0.01 });
  },
  marketOrder: (t) => {
    // Tiếng đóng dấu hóa đơn / chốt đơn nhập hàng Chợ Đầu Mối
    noise(t, { dur: 0.04, fc: 2200, q: 1.8, vol: 0.14 });
    tone(t + 0.03, { f: 784, dur: 0.07, type: 'triangle', vol: 0.14, lp: 2400, a: 0.004 });
    tone(t + 0.1, { f: 1046.5, dur: 0.11, type: 'triangle', vol: 0.15, lp: 2800, a: 0.004 });
  },
  truckDeliver: (t) => {
    // Tiếng còi xe tải mini vui tai + thùng hàng hạ xuống kho
    tone(t, { f: 440, dur: 0.09, type: 'triangle', vol: 0.13, lp: 1800, a: 0.008 });
    tone(t + 0.11, { f: 554.37, dur: 0.14, type: 'triangle', vol: 0.14, lp: 2000, a: 0.008 });
    noise(t + 0.22, { dur: 0.06, fc: 1200, q: 1.2, vol: 0.11 });
  },
  locationUnlock: (t) => {
    // Trống Taiko khai trương nhà hàng Nhật mới + hợp âm đàn Koto ngũ cung!
    tone(t, { glide: [[0, 140], [1, 70]], dur: 0.22, type: 'sine', vol: 0.28, lp: 420 });
    tone(t + 0.18, { glide: [[0, 165], [1, 82]], dur: 0.2, type: 'sine', vol: 0.24, lp: 460 });
    arp(t + 0.12, [523.25, 587.33, 783.99, 1046.5, 1318.5], 0.07, {
      vol: 0.16,
      dur: 0.65,
      type: 'triangle',
      lp: 3800
    });
  },
  researchComplete: (t) => {
    // Chuông pha lê học thuật trong trẻo khi hoàn thành Nghiên Cứu Vĩnh Viễn
    chime(t, 880.0, 0.13, 0.36);
    chime(t + 0.08, 1174.66, 0.14, 0.44);
    chime(t + 0.16, 1760.0, 0.15, 0.62);
  }
};

const MIN_GAP_MS = {
  dialTick: 40,
  typeBlip: 30,
  runCoin: 45,
  laneSwipe: 60,
  tap: 40,
  petPat: 60,
  cashRegister: 120,
  perfectChime: 450,
  pateSizzleSale: 350
};

// ---------- BGM Sequencer ----------
const CHORDS_DAY = [
  [130.81, 164.81, 196.0, 246.94], // Cmaj7
  [110.0, 130.81, 164.81, 196.0], //  Am7
  [87.31, 110.0, 130.81, 164.81], //  Fmaj7
  [98.0, 123.47, 146.83, 164.81] //   G6
];

function walk(tr, lo, hi, maxStep = 2) {
  let m = tr.mel ?? Math.floor((lo + hi) / 2);
  m += Math.round(rnd(-maxStep, maxStep));
  m = Math.max(lo, Math.min(hi, m));
  tr.mel = m;
  return m;
}

function kalimba(t, f, vol, out) {
  tone(t, { f, dur: 1.1, vol, a: 0.004, lp: 3500, dest: out });
  tone(t, { f: f * 4, dur: 0.22, vol: vol * 0.22, a: 0.003, lp: 5000, dest: out });
}

const TRACKS = {
  // Lo-fi Kalimba 78 BPM
  room_day: {
    stepDur: 30 / 78,
    level: 1,
    step(t, s, tr) {
      const bar = (s >> 3) & 3;
      const p = s & 7;
      const out = tr.gain;
      if (p === 0) {
        const barLen = this.stepDur * 8;
        CHORDS_DAY[bar].forEach((f, i) => {
          tone(t, {
            f,
            dur: barLen + 0.7,
            vol: 0.055,
            a: 0.6,
            hold: barLen - 1.0,
            type: i % 2 ? 'sine' : 'triangle',
            lp: 900,
            dest: out
          });
        });
      }
      if (p === 0 || p === 4 || Math.random() < 0.45) {
        const idx = walk(tr, 2, 11);
        kalimba(t, pent(idx), 0.1, out);
      }
    }
  },
  // Music box 62 BPM
  room_night: {
    stepDur: 30 / 62,
    level: 0.8,
    step(t, s, tr) {
      const bar = (s >> 3) & 3;
      const p = s & 7;
      const out = tr.gain;
      if (p === 0) {
        const barLen = this.stepDur * 8;
        CHORDS_DAY[bar].slice(0, 3).forEach((f) => {
          tone(t, {
            f,
            dur: barLen + 0.8,
            vol: 0.04,
            a: 0.9,
            hold: barLen - 1.2,
            lp: 700,
            dest: out
          });
        });
      }
      const box = (f, vol) => {
        tone(t, { f, dur: 1.6, vol, a: 0.004, lp: 5200, dest: out });
        tone(t, { f: f * 2.01, dur: 0.5, vol: vol * 0.3, a: 0.003, lp: 6000, dest: out });
      };
      if (p % 2 === 0) {
        const chord = CHORDS_DAY[bar];
        box(chord[(p / 2) % 4] * 4, 0.085);
      } else if (Math.random() < 0.28) {
        box(pent(walk(tr, 7, 13, 2)), 0.06);
      }
    }
  },
  // Playful Marimba 116 BPM
  arcade: {
    stepDur: 30 / 116,
    level: 0.95,
    step(t, s, tr) {
      const bar = (s >> 3) & 3;
      const p = s & 7;
      const out = tr.gain;
      const root = [130.81, 110.0, 87.31 * 1.0, 98.0][bar];
      if (p === 0 || p === 4) {
        tone(t, { f: root, dur: 0.34, vol: 0.2, type: 'triangle', lp: 420, a: 0.01, dest: out });
      } else if (p === 6) {
        tone(t, { f: root * 1.5, dur: 0.26, vol: 0.14, type: 'triangle', lp: 420, a: 0.01, dest: out });
      }
      if (p % 2 === 1) {
        noise(t, { dur: 0.03, fc: 7000, q: 0.8, vol: 0.012, ft: 'highpass', dest: out });
      }
      if (p === 0 || Math.random() < 0.65) {
        const f = pent(walk(tr, 5, 14, 2));
        tone(t, { f, dur: 0.24, vol: 0.1, a: 0.003, lp: 3500, dest: out });
        tone(t, { f: f * 4, dur: 0.07, vol: 0.03, a: 0.002, lp: 6000, dest: out });
      }
    }
  }
};

function desiredTrack() {
  if (!settings.bgmEnabled || settings.muted || settings.bgmMode === 'off') return null;
  if (gameState.isArcade) return 'arcade';
  if (settings.bgmMode === 'day') return 'room_day';
  if (settings.bgmMode === 'night') return 'room_night';
  return gameState.isNight ? 'room_night' : 'room_day';
}

function setTrack(name) {
  if (!ctx || name === curTrackName) return;
  curTrackName = name;
  const now = ctx.currentTime;
  tracks.forEach((tr) => {
    if (tr.stopAt) return;
    tr.gain.gain.cancelScheduledValues(now);
    tr.gain.gain.setValueAtTime(tr.gain.gain.value, now);
    tr.gain.gain.linearRampToValueAtTime(0.0001, now + CROSSFADE_SEC);
    tr.stopAt = now + CROSSFADE_SEC + 0.1;
  });
  if (name && TRACKS[name]) {
    const def = TRACKS[name];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(def.level, now + CROSSFADE_SEC);
    g.connect(bgmBus);
    tracks.push({ name, def, gain: g, next: now + 0.08, step: 0, stopAt: 0, mel: null });
  }
  startTimer();
}

function startTimer() {
  if (timer) return;
  timer = setInterval(tick, 40);
}

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function tick() {
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  for (const tr of tracks.slice()) {
    if (tr.stopAt) {
      if (now > tr.stopAt) {
        try {
          tr.gain.disconnect();
        } catch {
          // ignore
        }
        tracks = tracks.filter((x) => x !== tr);
      }
      continue;
    }
    if (tr.next < now - 0.4) tr.next = now + 0.05;
    while (tr.next < now + 0.3) {
      try {
        tr.def.step(tr.next, tr.step, tr);
      } catch {
        // ignore
      }
      tr.next += tr.def.stepDur;
      tr.step++;
    }
  }
  if (!tracks.length) stopTimer();
}

function syncBgm() {
  if (!ctx || hiddenNow) return;
  try {
    setTrack(desiredTrack());
  } catch {
    // ignore
  }
}

// ---------- Vòng đời trang (khóa máy / chuyển app) ----------
function onHidden() {
  hiddenNow = true;
  if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
}

function onVisible() {
  hiddenNow = false;
  if (!ctx) return;
  ctx
    .resume()
    .catch(() => {})
    .then(() => {
      if (!ctx) return;
      const now = ctx.currentTime;
      const target = settings.bgmEnabled ? settings.bgmVolume : 0;
      bgmBus.gain.cancelScheduledValues(now);
      bgmBus.gain.setValueAtTime(0.0001, now);
      bgmBus.gain.linearRampToValueAtTime(Math.max(0.0001, target), now + 0.8);
      syncBgm();
    });
}

if (typeof window !== 'undefined') {
  bindUnlockListeners();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) onHidden();
    else onVisible();
  });
  window.addEventListener('pagehide', onHidden);
  window.addEventListener('pageshow', () => {
    if (!document.hidden) onVisible();
  });
  hiddenNow = Boolean(document.hidden);
}

// ---------- Public API ----------
let snapshot = { ...settings };

export const soundEngine = {
  play(name, opts = {}) {
    try {
      const fn = SFX[name];
      if (!fn) return;
      if (!settings.sfxEnabled || settings.muted || hiddenNow) return;
      if (!ctx) return;
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {});
        return;
      }
      const nowMs = performance.now();
      const gap = MIN_GAP_MS[name] ?? 25;
      if (lastPlayed[name] && nowMs - lastPlayed[name] < gap) return;
      lastPlayed[name] = nowMs;
      volMul = typeof opts.vol === 'number' ? opts.vol : 1;
      fn(ctx.currentTime + 0.005, opts);
      volMul = 1;
    } catch {
      volMul = 1;
    }
  },

  setGameContext(next) {
    gameState = { ...gameState, ...next };
    syncBgm();
  },

  getSettings() {
    return snapshot;
  },

  setSettings(partial) {
    settings = { ...settings, ...partial };
    snapshot = { ...settings };
    saveSettings();
    applyVolumes(false);
    syncBgm();
    notify();
  },

  toggleMuted() {
    soundEngine.setSettings({ muted: !settings.muted });
    return settings.muted;
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
};

export function useSoundSettings() {
  return useSyncExternalStore(soundEngine.subscribe, soundEngine.getSettings, soundEngine.getSettings);
}

export default soundEngine;
