// Brick: netroom — fly with friends on the GitHub Pages copy. One player hosts and gets a short
// code; friends type it to join. Peer-to-peer (WebRTC via PeerJS and its free public broker);
// no accounts, no keys. The host passes everyone's position on to everyone else.
// It looks like the Claude page's live room to the multiplayer brick: onPeers() and presence().
const PREFIX = 'wdnr-2026-';
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 5 }, () => LETTERS[(Math.random() * LETTERS.length) | 0]).join('');

let loading = null;
function loadPeer() {
  if (window.peerjs && window.peerjs.Peer) return Promise.resolve(window.peerjs.Peer);
  if (!loading) loading = new Promise((ok, bad) => { const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js'; s.onload = () => ok(window.peerjs.Peer); s.onerror = () => bad(new Error('could not load')); document.head.appendChild(s); });
  return loading;
}

// host: true to host with this code, false to join it. onStatus(text, ok) reports what's happening.
export async function openNetRoom({ code, host, onStatus }) {
  const Peer = await loadPeer();
  const cfg = { debug: 0, ...(window.PEER_SERVER || {}), config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478' }] } };
  const peer = host ? new Peer(PREFIX + code, cfg) : new Peer(cfg);
  const pres = new Map(); // id -> presence
  let listener = null, onGone = null, closed = false, mine = null;
  const conns = new Map(); // host: id -> connection; guest: 'host' -> connection
  const emit = (joined, left, updated) => listener && listener({ joined, left, updated, peers: [...pres.keys()].map(peer => ({ peer, kind: 'viewer' })).concat([{ peer: 'me', kind: 'viewer' }]) });
  const asPeer = (id, s) => ({ peer: id, presence: s, sameTab: false, kind: 'viewer' });
  function got(id, s) { const isNew = !pres.has(id); pres.set(id, s); isNew ? emit([asPeer(id, s)], [], []) : emit([], [], [asPeer(id, s)]); }
  function gone(id) { if (!pres.has(id)) return; pres.delete(id); emit([], [{ peer: id }], []); }
  const send = (c, m) => { try { if (c.open) c.send(m); } catch (e) {} };

  function wire(c, id) {
    c.on('data', m => {
      if (!m || typeof m !== 'object') return;
      if (host) { // guest -> host: keep it and pass it on
        if (m.t === 'p') { got(id, m.s); for (const [o, oc] of conns) if (o !== id) send(oc, { t: 'p', id, s: m.s }); }
      } else {
        if (m.t === 'p' && typeof m.id === 'string') got(m.id, m.s);
        if (m.t === 'l' && typeof m.id === 'string') gone(m.id);
      }
    });
    c.on('close', () => {
      conns.delete(id);
      if (host) { gone(id); for (const oc of conns.values()) send(oc, { t: 'l', id }); onStatus(`Hosting ${code} · ${conns.size} joined`, true); }
      else { for (const k of [...pres.keys()]) gone(k); if (!closed) onStatus('Host left', false); }
    });
  }

  await new Promise((ok, bad) => {
    const t = setTimeout(() => bad(new Error('timed out')), 15000);
    peer.on('open', () => { clearTimeout(t); ok(); });
    peer.on('error', e => { clearTimeout(t); bad(e); });
  }).catch(e => { peer.destroy(); throw new Error(e.type === 'unavailable-id' ? 'Code in use, try again' : e.type === 'network' || e.type === 'server-error' ? 'Can’t reach the game server' : (e.message || 'Could not connect')); });

  if (host) {
    onStatus(`Hosting ${code} · 0 joined`, true);
    peer.on('connection', c => {
      const id = c.peer.slice(-8);
      c.on('open', () => { conns.set(id, c); wire(c, id);
        if (mine) send(c, { t: 'p', id: 'host', s: mine });
        for (const [o, s] of pres) send(c, { t: 'p', id: o, s });
        onStatus(`Hosting ${code} · ${conns.size} joined`, true); });
    });
  } else {
    const c = peer.connect(PREFIX + code, { reliable: false, serialization: 'json' });
    await new Promise((ok, bad) => {
      const t = setTimeout(() => bad(new Error('No game with that code')), 12000);
      c.on('open', () => { clearTimeout(t); ok(); });
      peer.on('error', e => { clearTimeout(t); bad(new Error(e.type === 'peer-unavailable' ? 'No game with that code' : 'Could not connect')); });
    }).catch(e => { peer.destroy(); throw e; });
    conns.set('host', c); wire(c, 'host'); onStatus(`Joined ${code}`, true);
  }
  peer.on('disconnected', () => { if (!closed) try { peer.reconnect(); } catch (e) {} });

  return {
    code, host,
    onPeers(cb, gone2) { listener = cb; onGone = gone2; },
    presence(s) { mine = s; if (host) for (const c of conns.values()) send(c, { t: 'p', id: 'host', s }); else { const c = conns.get('host'); if (c) send(c, { t: 'p', s }); } return Promise.resolve(); },
    close() { closed = true; for (const c of conns.values()) try { c.close(); } catch (e) {} for (const k of [...pres.keys()]) gone(k); peer.destroy(); if (onGone) onGone(); },
  };
}
