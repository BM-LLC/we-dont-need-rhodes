// Quiz brick: renders a multiple-choice quiz into a container and keeps the best score on the phone.
// qs: [[question, [choices], correctIndex], ...]
import { ding, buzz, fanfare } from "./sound.js?v=16";
const KEY = "trip-quiz-v1";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
export const best = id => load()[id];
export const totals = ids => ids.reduce((t, id) => { const b = load()[id]; if (b) { t.got += b.got; t.of += b.of; } return t; }, { got: 0, of: 0 });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function runQuiz(el, id, quiz, onDone) {
  let i = 0, got = 0;
  const step = () => {
    if (i >= quiz.qs.length) {
      const s = load(); if (!s[id] || got > s[id].got) s[id] = { got, of: quiz.qs.length }; save(s);
      if (got === quiz.qs.length) fanfare();
      el.innerHTML = `<div class="qdone"><div class="qscore">${got}/${quiz.qs.length}</div><p>${got === quiz.qs.length ? "Perfect!" : got ? "Nice work!" : "Next time!"}</p></div>`;
      onDone?.({ got, of: quiz.qs.length });
      return;
    }
    const [q, ch, ok] = quiz.qs[i];
    el.innerHTML = `<div class="qn">${i + 1} of ${quiz.qs.length}</div><h3 class="qq">${esc(q)}</h3><div class="qch">${ch.map((c, k) => `<button class="qb" data-k="${k}">${esc(c)}</button>`).join("")}</div>`;
    el.querySelectorAll(".qb").forEach(b => b.onclick = () => {
      const k = +b.dataset.k; el.querySelectorAll(".qb").forEach(x => x.disabled = true);
      el.querySelectorAll(".qb")[ok].classList.add("right");
      if (k === ok) { got++; ding(); } else { b.classList.add("wrong"); buzz(); }
      setTimeout(() => { if (!el.isConnected) return; i++; step(); }, 1100);
    });
  };
  step();
}
