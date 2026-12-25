// À lancer dans « Create a new project » (ou « Edit game ») d'itch.io : remplit la page de vente d'une ville depuis le dépôt public. N'enregistre rien : cliquer sur Save après avoir relu.
//   await pageVille('<commit>', 'coyoacan')
window.pageVille = async (commit, v) => {
  const B = `https://raw.githubusercontent.com/hbasch/petite-ville/${commit}/outils/itch/`, dors = ms => new Promise(r => setTimeout(r, ms)), Q = n => document.querySelector(`[name="${n}"]`);
  const V = {
    edimbourg: ['Edinburgh', 'English', 'english', 'edinburgh', "Learn English in your grandfather's house in Edinburgh. A complete story in 3 chapters."],
    coyoacan: ['Coyoacán', 'Spanish', 'spanish', 'mexico', 'Learn Spanish by running a small restaurant in Mexico City. A complete story in 3 chapters.'],
    paris: ['Montmartre', 'French', 'french', 'paris', 'Learn French by living in a Montmartre building. A complete story in 3 chapters.'],
    istanbul: ['Istanbul', 'Turkish', 'turkish', 'istanbul', 'Practise Turkish in an Istanbul tea garden. A story in 2 chapters.'],
    stockholm: ['Stockholm', 'Swedish', 'swedish', 'stockholm', 'Learn Swedish at Christmas in Stockholm. A story in 2 chapters.'],
    perouse: ['Perugia', 'Italian', 'italian', 'perugia', 'Learn Italian around a closed chocolate shop in Perugia. A complete story in 3 chapters.'],
    paraty: ['Paraty', 'Brazilian Portuguese', 'portuguese', 'paraty', 'Learn Brazilian Portuguese in the harbour of Paraty. A complete story in 3 chapters.'],
    suzhou: ['Suzhou', 'Chinese', 'chinese', 'suzhou', 'Learn Mandarin Chinese along a canal in Suzhou. A complete story in 3 chapters.'],
  }[v], [nom, langue, tag, photo, phrase] = V;
  const mettre = (n, x) => { const e = Q(n); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, x); for (const t of ['input', 'change', 'blur']) e.dispatchEvent(new Event(t, { bubbles: true })); };
  mettre('game[title]', `Chatterville: ${nom} (learn ${langue})`); mettre('game[slug]', 'chatterville-' + nom.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')); mettre('game[short_text]', phrase);
  document.querySelector('.payment_mode_disable_payments')?.click(); document.querySelector('input[name="ai_disclosure[ai_generated]"][value=yes]').click(); await dors(300);
  /* ce qui a été fait avec l'IA : images, sons, textes et code */
  for (const c of document.querySelectorAll('input[type=checkbox][name^="ai_disclosure"]')) if (!c.checked) c.click();
  const g = document.querySelector('#game_genre_input'); g.focus(); g.click(); await dors(300); [...document.querySelectorAll('[role=option]')].find(o => /^Educational/.test(o.textContent.trim()))?.click();
  const s = Q('game[tags]').selectize; for (const t of ['language-learning', tag, 'cozy']) { s.addOption({ value: t, text: t }); s.addItem(t); }
  document.querySelector('.redactor-in').innerHTML = await (await fetch(B + `villes/${v}.html`)).text();
  /* les boutons d'itch.io ouvrent un choix de fichier : on lui donne l'image du dépôt */
  const image = async f => new File([await (await fetch(B + f)).blob()], f.split('/').pop(), { type: 'image/jpeg' }), clic = HTMLInputElement.prototype.click;
  const donner = async (bouton, fs) => { const d = new DataTransfer(); fs.forEach(f => d.items.add(f)); let vu = 0; HTMLInputElement.prototype.click = function () { if (this.type !== 'file') return clic.call(this); vu = 1; this.files = d.files; this.dispatchEvent(new Event('change', { bubbles: true })); }; try { bouton.click(); await dors(1500); } finally { HTMLInputElement.prototype.click = clic; } return vu; };
  const bouton = t => [...document.querySelectorAll('button, .button')].find(b => b.textContent.trim() === t), vus = [];
  if (bouton('Upload Cover Image')) vus.push(await donner(bouton('Upload Cover Image'), [await image(`villes/vignette-${v}.jpg`)]));
  vus.push(await donner(bouton('Add screenshots'), await Promise.all([`images/${photo}.jpg`, `villes/parler-${v}.jpg`].map(image))));
  for (let i = 0; i < 40 && !(+Q('game[cover_image_id]').value); i++) await dors(500);
  return { titre: Q('game[title]').value, adresse: Q('game[slug]').value, paiement: Q('game[payment_mode]').value, genre: Q('game[genre]').value, tags: Q('game[tags]').value, vignette: Q('game[cover_image_id]').value, vus, publie: document.querySelector('[name="game[published]"]:checked').value, ia: [...document.querySelectorAll('[name^="ai_disclosure"]:checked')].map(c => c.name + c.value) };
};
