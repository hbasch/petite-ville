/* (29/11) Langues de l'interface : on fusionne les traductions des fichiers i18n/*.js.
   - les mots traduits vont dans PV.WORDS[id][langue] et PV.WORDS[id].ex[langue] ;
   - une clé d'interface absente d'une langue vient de l'anglais, puis du français ;
   - PV.UI_LANGS : les langues proposées au joueur ; PV.STORY_UI : celles où l'histoire est déjà traduite
     (ailleurs, on joue en mode libre en attendant la traduction des textes de l'histoire). */
(function () {
  Object.keys(PV.I18N_WORDS || {}).forEach(l => {
    const W = PV.I18N_WORDS[l];
    Object.keys(W).forEach(id => { const w = PV.WORDS[id]; if (!w) return; w[l] = W[id][0]; w.ex = w.ex || {}; w.ex[l] = W[id][1]; });
  });
  const names = { fr: 'Français', es: 'Español', pt: 'Português', it: 'Italiano', de: 'Deutsch', pl: 'Polski', en: 'English' };
  Object.assign(PV.UI.fr, { catPet: 'Caresser', catFeed: 'Nourrir', catAdopt: 'Adopter', catPetTr: 'Gentil chat !', catFeedTr: 'Tiens, minou !', catFullTr: 'Tu as déjà mangé aujourd’hui !' });
  Object.assign(PV.UI.pl, { catPet: 'Pogłaskaj', catFeed: 'Nakarm', catAdopt: 'Adoptuj', catPetTr: 'Dobry kotek!', catFeedTr: 'Proszę, kotku!', catFullTr: 'Już jadłeś dzisiaj!' });
  /* (29/11) le sac « Mes affaires », la musique et les sons */
  const BAG = {
    fr: { bagTitle: 'Mes affaires', bagMoney: 'Argent', bagItems: 'Objets', bagWear: 'Vêtements et accessoires', bagCat: 'Mon chat', bagNoCat: 'Pas encore de chat : touche un chat sur la place, puis « Adopter ».', bagFed: 'a mangé aujourd’hui', bagHungry: 'a faim', bagFood: 'boîte(s) de pâtée', bagEmpty: 'Rien pour l’instant : les quêtes te donneront des objets.', bagHelp: '❓ Aide et réglages', musicLbl: 'Musique', sfxLbl: 'Sons', onTxt: 'oui', offTxt: 'non', bagRose: 'La rose de Rosa (à ta veste)', bagPhoto: 'La photo de Maya', bagKey: 'La clé de la maison d’Arthur', bagMail: 'La carte de maman', bagCard: 'Ta photo pour la carte postale', bagTapWear: 'Touche un vêtement pour le mettre ou l’enlever.' },
    es: { bagTitle: 'Mis cosas', bagMoney: 'Dinero', bagItems: 'Objetos', bagWear: 'Ropa y accesorios', bagCat: 'Mi gato', bagNoCat: 'Todavía no tienes gato: toca un gato en la plaza y luego «Adoptar».', bagFed: 'ha comido hoy', bagHungry: 'tiene hambre', bagFood: 'lata(s) de comida para gatos', bagEmpty: 'Nada por ahora: las misiones te darán objetos.', bagHelp: '❓ Ayuda y ajustes', musicLbl: 'Música', sfxLbl: 'Sonidos', onTxt: 'sí', offTxt: 'no', bagRose: 'La rosa de Rosa (en tu chaqueta)', bagPhoto: 'La foto de Maya', bagKey: 'La llave de la casa de Arthur', bagMail: 'La postal de mamá', bagCard: 'Tu foto para la postal', bagTapWear: 'Toca una prenda para ponértela o quitártela.' },
    pt: { bagTitle: 'Minhas coisas', bagMoney: 'Dinheiro', bagItems: 'Objetos', bagWear: 'Roupas e acessórios', bagCat: 'Meu gato', bagNoCat: 'Ainda sem gato: toque num gato na praça e depois em «Adotar».', bagFed: 'comeu hoje', bagHungry: 'está com fome', bagFood: 'lata(s) de ração', bagEmpty: 'Nada por enquanto: as missões vão te dar objetos.', bagHelp: '❓ Ajuda e ajustes', musicLbl: 'Música', sfxLbl: 'Sons', onTxt: 'sim', offTxt: 'não', bagRose: 'A rosa da Rosa (na sua jaqueta)', bagPhoto: 'A foto da Maya', bagKey: 'A chave da casa do Arthur', bagMail: 'O cartão da mamãe', bagCard: 'Sua foto para o cartão-postal', bagTapWear: 'Toque numa roupa para vestir ou tirar.' },
    it: { bagTitle: 'Le mie cose', bagMoney: 'Soldi', bagItems: 'Oggetti', bagWear: 'Vestiti e accessori', bagCat: 'Il mio gatto', bagNoCat: 'Ancora nessun gatto: tocca un gatto in piazza, poi «Adotta».', bagFed: 'ha mangiato oggi', bagHungry: 'ha fame', bagFood: 'scatoletta/e di cibo per gatti', bagEmpty: 'Niente per ora: le missioni ti daranno degli oggetti.', bagHelp: '❓ Aiuto e impostazioni', musicLbl: 'Musica', sfxLbl: 'Suoni', onTxt: 'sì', offTxt: 'no', bagRose: 'La rosa di Rosa (sulla giacca)', bagPhoto: 'La foto di Maya', bagKey: 'La chiave della casa di Arthur', bagMail: 'La cartolina della mamma', bagCard: 'La tua foto per la cartolina', bagTapWear: 'Tocca un capo per metterlo o toglierlo.' },
    de: { bagTitle: 'Meine Sachen', bagMoney: 'Geld', bagItems: 'Gegenstände', bagWear: 'Kleidung und Accessoires', bagCat: 'Meine Katze', bagNoCat: 'Noch keine Katze: Tippe auf dem Platz auf eine Katze, dann auf „Adoptieren“.', bagFed: 'hat heute gefressen', bagHungry: 'hat Hunger', bagFood: 'Dose(n) Katzenfutter', bagEmpty: 'Noch nichts: Die Missionen geben dir Gegenstände.', bagHelp: '❓ Hilfe und Einstellungen', musicLbl: 'Musik', sfxLbl: 'Töne', onTxt: 'an', offTxt: 'aus', bagRose: 'Rosas Rose (an deiner Jacke)', bagPhoto: 'Mayas Foto', bagKey: 'Der Schlüssel zu Arthurs Haus', bagMail: 'Mamas Postkarte', bagCard: 'Dein Foto für die Postkarte', bagTapWear: 'Tippe auf ein Kleidungsstück, um es an- oder auszuziehen.' },
    pl: { bagTitle: 'Moje rzeczy', bagMoney: 'Pieniądze', bagItems: 'Przedmioty', bagWear: 'Ubrania i dodatki', bagCat: 'Mój kot', bagNoCat: 'Jeszcze nie masz kota: dotknij kota na rynku, potem „Adoptuj”.', bagFed: 'jadł dzisiaj', bagHungry: 'jest głodny', bagFood: 'puszk(i) karmy', bagEmpty: 'Na razie nic: misje dadzą ci przedmioty.', bagHelp: '❓ Pomoc i ustawienia', musicLbl: 'Muzyka', sfxLbl: 'Dźwięki', onTxt: 'tak', offTxt: 'nie', bagRose: 'Róża od Rosy (przy kurtce)', bagPhoto: 'Zdjęcie Mai', bagKey: 'Klucz do domu Arthura', bagMail: 'Kartka od mamy', bagCard: 'Twoje zdjęcie na pocztówkę', bagTapWear: 'Dotknij ubrania, żeby je założyć lub zdjąć.' },
    en: { bagTitle: 'My things', bagMoney: 'Money', bagItems: 'Items', bagWear: 'Clothes and accessories', bagCat: 'My cat', bagNoCat: 'No cat yet: tap a cat on the square, then “Adopt”.', bagFed: 'has eaten today', bagHungry: 'is hungry', bagFood: 'tin(s) of cat food', bagEmpty: 'Nothing yet: missions will give you items.', bagHelp: '❓ Help and settings', musicLbl: 'Music', sfxLbl: 'Sounds', onTxt: 'on', offTxt: 'off', bagRose: 'Rosa’s rose (on your jacket)', bagPhoto: 'Maya’s photo', bagKey: 'The key to Arthur’s house', bagMail: 'Mum’s postcard', bagCard: 'Your photo for the postcard', bagTapWear: 'Tap a piece of clothing to put it on or take it off.' }
  };
  Object.keys(BAG).forEach(l => { if (PV.UI[l]) Object.assign(PV.UI[l], BAG[l]); });
  /* (30/11) la ligue de la semaine */
  const LG = {
    fr: { weekTitle: 'Ligue de la semaine', weekLeft: 'fin dans {n} j', passX: 'Encore {n} XP pour dépasser {p} !', firstPlace: 'Tu es en tête cette semaine. Garde ta place !', rankShort: '{n}e' },
    en: { weekTitle: 'Weekly league', weekLeft: 'ends in {n} d', passX: '{n} more XP to pass {p}!', firstPlace: 'You are first this week. Keep your place!', rankShort: '#{n}' },
    es: { weekTitle: 'Liga de la semana', weekLeft: 'termina en {n} d', passX: '¡{n} XP más para pasar a {p}!', firstPlace: 'Vas primero esta semana. ¡Mantén tu puesto!', rankShort: '{n}.º' },
    pt: { weekTitle: 'Liga da semana', weekLeft: 'termina em {n} d', passX: 'Mais {n} XP para passar {p}!', firstPlace: 'Você está em primeiro esta semana. Mantenha o lugar!', rankShort: '{n}.º' },
    it: { weekTitle: 'Lega della settimana', weekLeft: 'finisce tra {n} g', passX: 'Ancora {n} XP per superare {p}!', firstPlace: 'Sei primo questa settimana. Tieni il posto!', rankShort: '{n}º' },
    de: { weekTitle: 'Wochenliga', weekLeft: 'endet in {n} T', passX: 'Noch {n} XP, um {p} zu überholen!', firstPlace: 'Du bist diese Woche vorne. Halte den Platz!', rankShort: '{n}.' },
    pl: { weekTitle: 'Liga tygodnia', weekLeft: 'koniec za {n} d', passX: 'Jeszcze {n} XP, żeby wyprzedzić: {p}!', firstPlace: 'Prowadzisz w tym tygodniu. Utrzymaj miejsce!', rankShort: '{n}.' } };
  Object.keys(LG).forEach(l => { if (PV.UI[l]) Object.assign(PV.UI[l], LG[l]); });
  /* (30/11) les histoires de la boulangerie */
  const STO = {
    fr: { backBakery: 'Retour à la boulangerie', storiesWhy: 'La première lecture complète d’une histoire rapporte une livre.', storyPaid: 'Histoire lue jusqu’au bout : +£1', bookTip: '📖 Un livre d’histoires t’attend sur la table du fond : touche-le pour lire.' },
    en: { backBakery: 'Back to the bakery', storiesWhy: 'Reading a story to the end for the first time earns you a pound.', storyPaid: 'Story read to the end: +£1', bookTip: '📖 A storybook is waiting on the back table: tap it to read.' },
    es: { backBakery: 'Volver a la panadería', storiesWhy: 'Leer una historia hasta el final por primera vez te da una libra.', storyPaid: 'Historia leída hasta el final: +£1', bookTip: '📖 Hay un libro de historias en la mesa del fondo: tócalo para leer.' },
    pt: { backBakery: 'Voltar à padaria', storiesWhy: 'Ler uma história até o fim pela primeira vez dá uma libra.', storyPaid: 'História lida até o fim: +£1', bookTip: '📖 Há um livro de histórias na mesa do fundo: toque nele para ler.' },
    it: { backBakery: 'Torna al forno', storiesWhy: 'Leggere una storia fino alla fine la prima volta ti fa guadagnare una sterlina.', storyPaid: 'Storia letta fino alla fine: +£1', bookTip: '📖 Sul tavolo in fondo c’è un libro di storie: toccalo per leggere.' },
    de: { backBakery: 'Zurück zur Bäckerei', storiesWhy: 'Eine Geschichte zum ersten Mal ganz zu lesen bringt ein Pfund.', storyPaid: 'Geschichte zu Ende gelesen: +£1', bookTip: '📖 Auf dem hinteren Tisch liegt ein Geschichtenbuch: tippe darauf, um zu lesen.' },
    pl: { backBakery: 'Wróć do piekarni', storiesWhy: 'Pierwsze przeczytanie historii do końca daje funta.', storyPaid: 'Historia przeczytana do końca: +£1', bookTip: '📖 Na stoliku w głębi czeka książka z historiami: dotknij jej, żeby czytać.' } };
  Object.keys(STO).forEach(l => { if (PV.UI[l]) Object.assign(PV.UI[l], STO[l]); });
  /* (30/11) réglage de la vue */
  const CAM = { fr: ['Vue', '1re personne', '3e personne'], en: ['View', 'first person', 'third person'], es: ['Vista', 'primera persona', 'tercera persona'], pt: ['Vista', 'primeira pessoa', 'terceira pessoa'],
    it: ['Visuale', 'prima persona', 'terza persona'], de: ['Ansicht', 'Ich-Perspektive', 'Verfolgerkamera'], pl: ['Widok', 'pierwsza osoba', 'trzecia osoba'] };
  Object.keys(CAM).forEach(l => { if (PV.UI[l]) Object.assign(PV.UI[l], { camLbl: CAM[l][0], camFP: CAM[l][1], camAC: CAM[l][2] }); });
  ['es', 'pt', 'it', 'de', 'en'].forEach(l => { if (PV.UI[l]) PV.UI[l] = Object.assign({}, PV.UI.fr, PV.UI.en || {}, PV.UI[l]); });
  Object.keys(PV.UI).forEach(l => { PV.UI[l].langs = Object.assign({}, names); });
  PV.UI_LANGS = ['fr', 'es', 'pt', 'it', 'de', 'pl'];
  PV.STORY_UI = ['fr'];
})();
