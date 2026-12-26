/* dans une version d'essai seulement (ESSAI=1) : la page demande à pont.cjs quoi faire, le fait et répond */
(() => {
  const o = 'http://127.0.0.1:9471/', dire = (r, v) => fetch(o + r, { method: 'POST', body: JSON.stringify(v ?? null) }).then(r => r.text()), notes = [];
  addEventListener('error', e => notes.push(e.message || 'fichier absent : ' + (e.target.src || e.target.href)), true); addEventListener('unhandledrejection', e => notes.push('promesse : ' + e.reason?.message));
  const erreur = console.error; console.error = (...a) => { notes.push(a.join(' ')); erreur(...a); };
  const page = Math.random();
  (async () => { for (;;) { try { const t = await dire('quoi?' + page); if (t) { let r; try { r = { ok: await (0, eval)(t) }; } catch (e) { r = { non: e.message }; } await dire('fait?' + page, { ...r, notes: notes.splice(0) }); } } catch (e) { await new Promise(r => setTimeout(r, 300)); } } })();
})();
