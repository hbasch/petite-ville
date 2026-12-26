// Écrit le texte des pages de vente, une par ville et donc par langue : node outils/itch/pages.mjs → outils/itch/villes/<ville>.html (à coller dans « Description »)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url)), histoires = path.join(ICI, '../../nouveau/histoires'), N = JSON.parse(fs.readFileSync(histoires + '/chapitres.json'));
const DEUX = 'Two levels: beginner, and "I get by".', MAISON = 'Furnish your home, plant a small garden, shop, feed the stray cats and adopt one.', CHATS = 'Earn money, go shopping, feed the stray cats and adopt one.';
export const VILLES = {
  edimbourg: { langue: 'English', nom: 'Edinburgh', aide: 'French or Spanish', niveau: DEUX, maison: 1,
    avant: `<p><strong>En français :</strong> apprenez l'anglais en vivant à Édimbourg. Les traductions et tout le jeu sont en français.</p>\n<p><strong>En español:</strong> aprende inglés viviendo en Edimburgo. Las traducciones y todo el juego están en español.</p>\n`,
    debut: 'Your grandfather left you his house in Edinburgh. Your suitcase is stolen on arrival, with the keys inside.', missions: ['Work a morning at the bakery in return for a bed in the attic.', 'Report the theft to the police and describe the thief.', 'Understand, word by word, the cassette your grandfather recorded for you.'] },
  coyoacan: { langue: 'Spanish', nom: 'Coyoacán', aide: 'English or French', niveau: DEUX, maison: 1,
    debut: 'Your aunt Lupita hurts her foot and hands you her apron. From tomorrow, you run her little restaurant in the heart of Mexico City.', missions: ['Do the shopping at the market, then serve your first customers.', 'Find out who took the red book with forty years of recipes.', 'Talk a supplier into giving you one more day to pay.'] },
  paris: { langue: 'French', nom: 'Montmartre', aide: 'English, Spanish or Turkish', niveau: DEUX, maison: 1,
    debut: "You rented a flat with a sea view. In Paris. The flat doesn't exist, but the building has an empty caretaker's room, and neighbours to win over.", missions: ['Buy your first croissant, sort the bins, deliver the parcels, and find out who sleeps all day, and why.', 'Fix a leak that nobody wants to pay for.', 'Make peace between a trumpet player and the man who works nights.', 'Work out who took the photo in the fake ad.'] },
  istanbul: { langue: 'Turkish', nom: 'Istanbul', aide: 'English or French', niveau: 'Intermediate level: you already know some Turkish and want to hold a conversation.',
    debut: "The samovar has vanished from Belkıs's tea garden, days before its 80th birthday.", missions: ['Question the neighbours: what did they see, and what did they only hear about?', 'Find out what the captain was carrying under a blanket.', 'Pass on messages between two old friends without getting a word wrong.'] },
  stockholm: { langue: 'Swedish', nom: 'Stockholm', aide: 'English, French or Spanish', niveau: 'For complete beginners: you start from zero.',
    debut: "It is Christmas Eve, your phone is dead, and a friend bets you can't spend a whole day in Swedish.", missions: ['Order something hot, then earn a room above the café.', 'Follow the crumbs in the snow to the thief of the giant bun.', 'Find out who the parcel with no name is for.'] },
  perouse: { langue: 'Italian', nom: 'Perugia', aide: 'English, French or Spanish', niveau: 'For beginners: you start from zero.',
    debut: 'A letter promises you a job in a chocolate shop. The shop has been closed for a year, and its owner never wrote to you.', missions: ['Follow a sheet of blue paper to whoever wrote the letter.', 'Carry messages between two sisters who no longer speak.', 'Find out what makes that sound in the tower on rainy nights.'] },
  paraty: { langue: 'Brazilian Portuguese', nom: 'Paraty', aide: 'English, French or Spanish', niveau: 'For beginners: you start from zero.',
    debut: 'You hold a boat ticket, but the old sailor no longer goes out to sea. And every night, a light blinks three times on an empty island.', missions: ['Ask the whole harbour what the light is, and get a different answer each time.', 'Find the propeller that vanished a year ago.', 'Convince a town in the middle of a festival to turn off its lights.'] },
  suzhou: { langue: 'Mandarin Chinese', nom: 'Suzhou', aide: 'English, French or Spanish', niveau: 'For beginners: you start from zero, with pinyin under every line.',
    debut: 'Evening after evening, a paper lantern floats down the canal with a single character on it. The lady of the tea house turns pale.', missions: ['Order noodles for breakfast and count out the right coins.', 'Learn to read four characters, one lantern at a time.', 'Find who is sending the lanterns, and to whom.'] },
};
const liste = l => `<ul>\n${l.map(x => `<li>${x}</li>\n`).join('')}</ul>\n`;
for (const [v, d] of Object.entries(VILLES)) {
  const missions = Array.from({ length: N[v] }, (_, i) => JSON.parse(fs.readFileSync(`${histoires}/${v}-${i + 1}.json`)).etapes.length).reduce((a, b) => a + b);
  fs.writeFileSync(`${ICI}/villes/${v}.html`, `${d.avant || ''}<p><strong>Learn ${d.langue} by living in ${d.nom}.</strong> ${d.debut}</p>
<p>This is a complete town of <a href="https://hadrienbasch.itch.io/chatterville">Chatterville</a>: one story, ${N[v]} chapters, ${missions} missions. The first chapter of every town is free to play in your browser on that page, so try it before you buy.</p>

<h2>What you will do</h2>
${liste([...d.missions, d.maison ? MAISON : CHATS])}
<h2>How you learn</h2>
${liste([`People speak ${d.langue}, in short sentences. A translation sits under each line, and you can tap any word.`, "Once you know a sentence's words, its translation hides. Sentences you have met come back later, and you put them together yourself.", `${d.niveau} Help in ${d.aide}.`, 'You can answer with your microphone, or just click.'])}
<h2>Good to know</h2>
${liste([`<strong>Cheaper on our own page.</strong> This town costs less at <a href="https://hadrienbasch.com/chatterville/">hadrienbasch.com/chatterville</a>, where you play it in your browser, on a computer or a phone. Here you get the versions to download, for Windows and Mac.`,
    'A small download, and no installation: unzip it and play.', 'Voices are still being recorded. Until they are complete, some lines are text only.', 'The game plays offline. Only speaking into the microphone needs the internet.',
    '<strong>Windows 10 or 11.</strong> At first launch, Windows may show a warning, because the app isn\'t signed yet. Click "More info", then "Run anyway".',
    '<strong>Mac with macOS 13 or later</strong>, Apple chip or Intel. At first launch, macOS says it can\'t verify the app. Click "Done", open System Settings, then Privacy &amp; Security, scroll down and click "Open Anyway". Your Mac asks for your password. You do this only once.',
    'Made by one person with the help of AI tools for code, text, voices, music and 3D characters.'])}`);
}
