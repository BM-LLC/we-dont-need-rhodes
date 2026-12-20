// Brick: fx — crash explosions and the rare jump scare (an original ghoul, drawn here).
import * as THREE from 'three';
import { audioCtx } from './audio.js?v=12200105';

function noiseBurst(ctx, dur, f0, f1, vol) {
  const n = ctx.sampleRate * dur, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
  const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'lowpass';
  f.frequency.setValueAtTime(f0, ctx.currentTime); f.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + dur);
  const g = ctx.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(ctx.destination); s.start();
}

const GHOUL = `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="sk" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="#c9d1c0"/><stop offset=".7" stop-color="#7d8a74"/><stop offset="1" stop-color="#2b3226"/></radialGradient>
<radialGradient id="ey" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff2a10"/><stop offset=".25" stop-color="#600"/><stop offset="1" stop-color="#000"/></radialGradient></defs>
<rect width="400" height="400" fill="#000"/>
<path d="M60 120 Q40 260 120 360 L280 360 Q360 260 340 120 Q300 20 200 22 Q100 20 60 120Z" fill="url(#sk)"/>
<path d="M70 110 Q60 40 140 30 L120 160 M330 110 Q345 40 262 30 L282 165 M110 60 L95 240 M290 60 L305 245 M150 35 L140 140 M250 35 L262 140" stroke="#111" stroke-width="10" fill="none" stroke-linecap="round"/>
<ellipse cx="145" cy="170" rx="44" ry="52" fill="url(#ey)"/><ellipse cx="255" cy="170" rx="44" ry="52" fill="url(#ey)"/>
<circle cx="150" cy="175" r="7" fill="#ffe9d0"/><circle cx="250" cy="175" r="7" fill="#ffe9d0"/>
<path d="M188 215 L200 250 L212 215Z" fill="#1a1f17"/>
<path d="M120 270 Q200 250 280 270 Q290 340 200 370 Q110 340 120 270Z" fill="#090404"/>
<path d="M130 272 L140 300 L152 274 L164 304 L176 276 L190 306 L204 277 L218 306 L230 276 L244 304 L256 274 L268 300 L278 272Z" fill="#e9e2cf"/>
<path d="M140 352 L150 330 L162 356 L176 332 L190 360 L204 334 L218 360 L232 332 L246 356 L258 330 L266 350Z" fill="#d8d0bb"/>
<path d="M95 150 Q145 100 190 140 M210 140 Q255 100 305 150" stroke="#1b2016" stroke-width="9" fill="none"/></svg>`;

export function createFX({ scene }) {
  const parts = [], fire = new THREE.SphereGeometry(1, 10, 8);
  const flash = document.getElementById('flash'), scare = document.getElementById('scare');
  scare.innerHTML = GHOUL;
  function explode(pos, size = 1) {
    const ctx = audioCtx(); if (ctx) { noiseBurst(ctx, 2.2, 1800, 60, 1.2); noiseBurst(ctx, 0.5, 6000, 300, 0.6); }
    flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    for (let i = 0; i < 46; i++) {
      const smoke = i > 26, m = new THREE.Mesh(fire, new THREE.MeshBasicMaterial({ color: smoke ? 0x2a2a2a : [0xffd24a, 0xff8a1a, 0xff4a10][i % 3], transparent: true, opacity: 1, depthWrite: false }));
      m.position.copy(pos);
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.2, Math.random() - 0.5).normalize().multiplyScalar((smoke ? 4 : 14) * (0.5 + Math.random()) * size);
      scene.add(m); parts.push({ m, v, life: 0, max: smoke ? 4 + Math.random() * 2 : 1 + Math.random(), grow: (smoke ? 5 : 3) * size, smoke });
    }
    for (let i = 0; i < 14; i++) { // debris
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 1), new THREE.MeshBasicMaterial({ color: 0x333333 })); m.position.copy(pos);
      scene.add(m); parts.push({ m, v: new THREE.Vector3(Math.random() - 0.5, Math.random() + 0.4, Math.random() - 0.5).multiplyScalar(26 * size), life: 0, max: 3, grow: 0, debris: true });
    }
  }
  function poof(pos, size = 1) { // a cartoon puff of smoke and a pop, no fire
    const ctx = audioCtx(); if (ctx) { noiseBurst(ctx, 0.35, 5000, 400, 0.7); noiseBurst(ctx, 0.9, 900, 80, 0.5); }
    for (let i = 0; i < 26; i++) {
      const m = new THREE.Mesh(fire, new THREE.MeshBasicMaterial({ color: [0xffffff, 0xeef2f6, 0xd9dee4, 0xffe6f2][i % 4], transparent: true, opacity: 1, depthWrite: false }));
      m.position.copy(pos);
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.6 - 0.1, Math.random() - 0.5).normalize().multiplyScalar(7 * (0.4 + Math.random()) * size);
      scene.add(m); parts.push({ m, v, life: 0, max: 1.4 + Math.random() * 0.8, grow: 4 * size, smoke: true });
    }
  }
  let scareT = -1, calm = 0, armed = Math.random() < 0.65, when = 30 + Math.random() * 50;
  function jumpScare() {
    scareT = 0; scare.classList.add('on');
    const ctx = audioCtx(); if (!ctx) return;
    noiseBurst(ctx, 1.4, 9000, 1200, 0.9);
    for (const [f0, f1] of [[1400, 380], [1900, 520], [960, 260]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(f0, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(f1, ctx.currentTime + 1.3);
      g.gain.setValueAtTime(0.25, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 1.45);
    }
  }
  return {
    explode, poof,
    // the scare now only plays on a crash (app calls jumpScare); watch() just animates it
    watch(dt, steady, flying) {
      if (scareT >= 0) { scareT += dt; scare.style.transform = `scale(${1 + scareT * 0.6}) translate(${(Math.random() - 0.5) * 18}px,${(Math.random() - 0.5) * 18}px)`;
        if (scareT > 1.5) { scare.classList.remove('on'); scare.style.transform = ''; scareT = -1; } return; }
      return;
      calm = steady ? calm + dt : Math.max(0, calm - dt * 2);
      if (calm > when) { armed = false; jumpScare(); }
    },
    rearm() { armed = Math.random() < 0.65; calm = 0; when = 30 + Math.random() * 50; },
    jumpScare,
    update(dt) {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life += dt;
        p.m.position.addScaledVector(p.v, dt);
        if (p.debris) { p.v.y -= 9.8 * dt; p.m.rotation.x += dt * 6; p.m.rotation.z += dt * 4; }
        else { p.v.multiplyScalar(Math.exp(-dt * (p.smoke ? 0.6 : 2.5))); if (p.smoke) p.v.y += dt * 1.5;
          const s = 1 + p.grow * Math.sqrt(p.life); p.m.scale.setScalar(s); p.m.material.opacity = Math.max(0, 1 - p.life / p.max); }
        if (p.life > p.max) { scene.remove(p.m); p.m.material.dispose(); if (p.debris) p.m.geometry.dispose(); parts.splice(i, 1); }
      }
    },
  };
}
