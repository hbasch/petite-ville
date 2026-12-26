# Onomichi : le mot à mot

*Écrit le 26 décembre 2026 pour un grand débutant. Le jeu découpe une phrase japonaise en prenant à chaque fois le plus long mot de ce tableau, puis compose la ligne de romaji avec la dernière colonne (Hepburn, un trait sur les voyelles longues). « -san » se colle au prénom qui précède. `nouveau/atelier/chapitres.py` vérifie que chaque mot dit est ici ; `nouveau/atelier/polices_ja.py` est à relancer quand une lettre nouvelle arrive.*

## Mots

| Mot | Français | Anglais | Espagnol | Romaji |
| --- | --- | --- | --- | --- |
| こんにちは | bonjour | hello | hola | konnichiwa |
| こんばんは | bonsoir | good evening | buenas noches | konbanwa |
| おはようございます | bonjour (le matin) | good morning | buenos días | ohayō gozaimasu |
| おやすみなさい | bonne nuit | good night | buenas noches | oyasumi nasai |
| ありがとう | merci | thank you | gracias | arigatō |
| ありがとうございます | merci beaucoup | thank you very much | muchas gracias | arigatō gozaimasu |
| ありがとうございました | merci pour tout | thank you for everything | gracias por todo | arigatō gozaimashita |
| すみません | excusez-moi | excuse me | perdone | sumimasen |
| ごめんなさい | pardon | I'm sorry | perdón | gomen nasai |
| けっこう | ça ira, sans façon | I'm fine, no need | está bien así | kekkō |
| お願いします | s'il vous plaît | please | por favor | onegai shimasu |
| どうぞ | je vous en prie, voilà | please, here you are | adelante, aquí tiene | dōzo |
| ようこそ | bienvenue | welcome | bienvenida | yōkoso |
| ただいま | me voilà rentré | I'm home | ya estoy en casa | tadaima |
| いらっしゃいませ | bienvenue (dans un commerce) | welcome (in a shop) | bienvenida (en un comercio) | irasshaimase |
| 行ってきます | j'y vais et je reviens | I'm off, I'll be back | me voy y vuelvo | itte kimasu |
| 行ってらっしゃい | va, et reviens | go, and come back | ve, y vuelve | itterasshai |
| いただきます | bon appétit (avant de manger) | let's eat (before a meal) | buen provecho (antes de comer) | itadakimasu |
| ごちそうさまでした | merci pour le repas | thank you for the meal | gracias por la comida | gochisōsama deshita |
| もしもし | allô | hello (on the phone) | diga (por teléfono) | moshi moshi |
| はい | oui | yes | sí | hai |
| いいえ | non | no | no | iie |
| え | hein | huh | eh | e |
| あ | ah, oh | oh, ah | ah | a |
| じゃあ | alors | then, well | entonces | jā |
| だめ | non, il ne faut pas | no, you mustn't | no, no se puede | dame |
| わたし | je, moi | I, me | yo, mí | watashi |
| ぼく | je, moi (un garçon) | I, me (a boy) | yo, mí (un chico) | boku |
| さん | monsieur, madame | Mr, Ms | señor, señora | -san |
| みんな | tous | all, everybody | todos | minna |
| みなさん | tout le monde | everyone | todos ustedes | minasan |
| 人 | personne | person | persona | hito |
| 女の子 | petite fille | little girl | niña | onna no ko |
| まご | petite-fille, petit-fils | grandchild | nieta, nieto | mago |
| 先生 | professeur, docteur | teacher, doctor | profesor, doctor | sensei |
| おまわりさん | agent de police | police officer | policía | omawari-san |
| マヤ | Maya | Maya | Maya | Maya |
| マヤさん | Maya | Maya | Maya | Maya-san |
| ウメさん | Ume | Ume | Ume | Ume-san |
| たけしさん | Takeshi | Takeshi | Takeshi | Takeshi-san |
| さくら | Sakura (fleur de cerisier) | Sakura (cherry blossom) | Sakura (flor de cerezo) | Sakura |
| さくらさん | Sakura | Sakura | Sakura | Sakura-san |
| もり先生 | le professeur Mori | Mr Mori (the teacher) | el profesor Mori | Mori-sensei |
| げんさん | Gen-san | Gen-san | Gen-san | Gen-san |
| みどりさん | Midori | Midori | Midori | Midori-san |
| 田中さん | M. Tanaka | Mr Tanaka | el señor Tanaka | Tanaka-san |
| ソラ | Sora | Sora | Sora | Sora |
| ソラくん | Sora | Sora | Sora | Sora-kun |
| ハル | Haru (le chat) | Haru (the cat) | Haru (el gato) | Haru |
| はる | Haru (la petite fille) | Haru (the little girl) | Haru (la niña) | Haru |
| はるさん | Haru | Haru | Haru | Haru-san |
| おのみち | Onomichi | Onomichi | Onomichi | Onomichi |
| は | quant à (montre de qui ou de quoi on parle) | as for (shows what we're talking about) | en cuanto a (indica de qué se habla) | wa |
| が | (montre qui fait, ou qui est) | (shows who does it, or who is) | (indica quién hace o quién es) | ga |
| を | (montre ce qu'on fait, prend ou voit) | (shows what you do, take or see) | (indica lo que se hace, se toma o se ve) | o |
| に | à, dans | at, in, to | a, en | ni |
| へ | vers | to, towards | hacia | e |
| の | de (lien entre deux mots) | of, 's | de (une dos palabras) | no |
| と | et, avec | and, with | y, con | to |
| も | aussi | too, also | también | mo |
| から | de, depuis | from | de, desde | kara |
| か | (fait une question) | (makes a question) | (convierte en pregunta) | ka |
| ね | n'est-ce pas | isn't it | ¿verdad? | ne |
| よ | (insiste) | (adds emphasis) | (insiste) | yo |
| です | être | to be | ser | desu |
| でした | était | was | era | deshita |
| じゃ | (avec « arimasen » : ce n'est pas) | (with “arimasen”: is not) | (con «arimasen»: no es) | ja |
| あります | il y a (une chose) | there is (a thing) | hay (una cosa) | arimasu |
| ありません | il n'y a pas, ce n'est pas | there isn't, it isn't | no hay, no es | arimasen |
| ありました | il y avait | there was | había | arimashita |
| ありませんでした | il n'y avait pas | there wasn't | no había | arimasen deshita |
| います | être là (une personne, un animal) | to be there (a person, an animal) | estar (una persona, un animal) | imasu |
| いました | était là | was there | estaba | imashita |
| 来ます | venir | to come | venir | kimasu |
| 来ました | est venu | came | ha venido | kimashita |
| 来て | viens | come | ven | kite |
| 待って | attends | wait | espera | matte |
| 見て | regarde | look | mira | mite |
| 飲みます | boire | to drink | beber | nomimasu |
| 飲んで | bois | drink | bebe | nonde |
| ぬいで | enlève (un vêtement) | take off (clothing) | quítate (ropa) | nuide |
| 読みます | lire | to read | leer | yomimasu |
| 食べません | ne pas manger | not to eat | no comer | tabemasen |
| 話しません | ne pas parler | not to speak | no hablar | hanashimasen |
| 言いました | a dit | said | dijo | iimashita |
| 買いました | a acheté | bought | compró | kaimashita |
| かりました | a emprunté | borrowed | tomó prestado | karimashita |
| して | en train de faire | doing | haciendo | shite |
| します | faire, choisir | to do, to choose | hacer, elegir | shimasu |
| 勉強して | en train d'étudier | studying | estudiando | benkyō shite |
| わかります | comprendre, savoir | to understand, to know | entender, saber | wakarimasu |
| わかりません | ne pas savoir | not to know | no saber | wakarimasen |
| ください | s'il vous plaît, donnez-moi | please, give me | por favor, deme | kudasai |
| 好き | aimé, préféré | liked, favourite | gustar | suki |
| これ | ceci | this | esto | kore |
| それ | cela | that | eso | sore |
| この | ce, cette | this | este, esta | kono |
| その | ce… là | that | ese, esa | sono |
| あの日 | ce jour-là | that day | aquel día | ano hi |
| ここ | ici | here | aquí | koko |
| どこ | où | where | dónde | doko |
| だれ | qui | who | quién | dare |
| だれも | personne | nobody | nadie | dare mo |
| 何 | quoi | what | qué | nan |
| 何色 | quelle couleur | what colour | qué color | naniiro |
| 何時 | quelle heure | what time | qué hora | nanji |
| いくら | combien (prix) | how much | cuánto | ikura |
| どうして | pourquoi | why | por qué | dōshite |
| 今 | maintenant | now | ahora | ima |
| 今日 | aujourd'hui | today | hoy | kyō |
| 明日 | demain | tomorrow | mañana | ashita |
| 毎晩 | tous les soirs | every evening | todas las noches | maiban |
| 夜 | le soir, la nuit | evening, night | la noche | yoru |
| 去年 | l'an dernier | last year | el año pasado | kyonen |
| 三年前 | il y a trois ans | three years ago | hace tres años | san-nen mae |
| 五年前 | il y a cinq ans | five years ago | hace cinco años | go-nen mae |
| 十年前 | il y a dix ans | ten years ago | hace diez años | jū-nen mae |
| 二十年前 | il y a vingt ans | twenty years ago | hace veinte años | nijū-nen mae |
| 三十年前 | il y a trente ans | thirty years ago | hace treinta años | sanjū-nen mae |
| 三十年 | trente ans | thirty years | treinta años | sanjū-nen |
| 七時 | sept heures | seven o'clock | las siete | shichi-ji |
| 九時 | neuf heures | nine o'clock | las nueve | ku-ji |
| 十時 | dix heures | ten o'clock | las diez | jū-ji |
| 七さい | sept ans (d'âge) | seven years old | siete años (de edad) | nana-sai |
| 一つ | un, une (chose) | one (thing) | uno, una (cosa) | hitotsu |
| 二つ | deux (choses) | two (things) | dos (cosas) | futatsu |
| 三つ | trois (choses) | three (things) | tres (cosas) | mittsu |
| 百円 | cent yens | a hundred yen | cien yenes | hyaku en |
| 四百円 | quatre cents yens | four hundred yen | cuatrocientos yenes | yonhyaku en |
| 五百円 | cinq cents yens | five hundred yen | quinientos yenes | gohyaku en |
| 六百円 | six cents yens | six hundred yen | seiscientos yenes | roppyaku en |
| 二階 | premier étage | upstairs | primer piso | nikai |
| もう | déjà, encore | already, more | ya, más | mō |
| ちょっと | un peu | a little | un poco | chotto |
| とても | très | very | muy | totemo |
| たくさん | beaucoup | a lot | mucho | takusan |
| ゆっくり | doucement | slowly | despacio | yukkuri |
| でも | mais | but | pero | demo |
| だいじょうぶ | ça va, pas de souci | all right, no problem | todo bien, no pasa nada | daijōbu |
| お元気 | en forme (toi) | well (you) | bien de salud (tú) | o-genki |
| 元気 | en forme | well | bien de salud | genki |
| いい | bon, bien | good | bueno | ii |
| 古い | vieux | old | viejo | furui |
| 高い | cher, haut | expensive, high | caro, alto | takai |
| 強い | fort | strong | fuerte | tsuyoi |
| いたい | qui fait mal | sore | que duele | itai |
| いたくない | qui ne fait plus mal | not sore any more | que ya no duele | itakunai |
| むずかしい | difficile | difficult | difícil | muzukashii |
| おもしろい | intéressant, amusant | interesting, fun | interesante, divertido | omoshiroi |
| おいしい | bon (à manger) | tasty | rico | oishii |
| すばらしい | magnifique | wonderful | magnífico | subarashii |
| おそい | tard | late | tarde | osoi |
| きれい | beau, joli | beautiful | bonito | kirei |
| すてき | beau, touchant | lovely | precioso | suteki |
| 赤 | rouge | red | rojo | aka |
| 青 | bleu | blue | azul | ao |
| 白 | blanc | white | blanco | shiro |
| かさ | parapluie | umbrella | paraguas | kasa |
| 駅 | gare | station | estación | eki |
| 電車 | train | train | tren | densha |
| ふみきり | passage à niveau | level crossing | paso a nivel | fumikiri |
| 町 | ville | town | ciudad | machi |
| 山 | colline, montagne | hill, mountain | colina, montaña | yama |
| 海 | mer | sea | mar | umi |
| お寺 | temple | temple | templo | o-tera |
| 上 | en haut, dessus | top, above | arriba | ue |
| 中 | dedans, intérieur | inside | dentro | naka |
| へや | chambre | room | habitación | heya |
| くつ | chaussures | shoes | zapatos | kutsu |
| スリッパ | chaussons | slippers | zapatillas | surippa |
| お茶 | thé | tea | té | o-cha |
| 水 | eau | water | agua | mizu |
| 電話 | téléphone | telephone | teléfono | denwa |
| まねきねこ | chat porte-bonheur | lucky cat | gato de la suerte | maneki-neko |
| ねこ | chat | cat | gato | neko |
| ニャー | miaou | meow | miau | nyā |
| 足 | patte, pied | paw, foot | pata, pie | ashi |
| 魚 | poisson | fish | pescado, pez | sakana |
| ラーメン | ramen (nouilles en bouillon) | ramen (noodle soup) | ramen (sopa de fideos) | rāmen |
| おにぎり | boule de riz | rice ball | bola de arroz | onigiri |
| トマト | tomate | tomato | tomate | tomato |
| レモン | citron | lemon | limón | remon |
| 花 | fleur | flower | flor | hana |
| 石 | pierre | stone | piedra | ishi |
| 本 | livre | book | libro | hon |
| 紙 | papier | paper | papel | kami |
| 絵 | dessin | drawing | dibujo | e |
| 地図 | carte, plan | map | mapa | chizu |
| 名前 | nom | name | nombre | namae |
| お名前 | ton nom | your name | tu nombre | o-namae |
| ひみつ | secret | secret | secreto | himitsu |
| 日 | jour | day | día | hi |
| 雨 | pluie | rain | lluvia | ame |
| 大雨 | grosse pluie | heavy rain | lluvia fuerte | ōame |
| 風 | vent | wind | viento | kaze |
| 天気 | temps (qu'il fait) | weather | tiempo (que hace) | tenki |
| 日本語 | japonais (la langue) | Japanese (the language) | japonés (el idioma) | nihongo |
| ひらがな | hiragana (les lettres rondes) | hiragana (the round letters) | hiragana (las letras redondas) | hiragana |
| る | la lettre « ru » | the letter “ru” | la letra «ru» | ru |

## Selon la phrase

| Mot | Dans | Français | Anglais | Espagnol | Romaji |
| --- | --- | --- | --- | --- | --- |
| は | 「は」 | la lettre « ha » | the letter “ha” | la letra «ha» | ha |
| は | は……る | la lettre « ha » | the letter “ha” | la letra «ha» | ha |
| 何 | 何に | quoi | what | qué | nani |
| 何 | 何を | quoi | what | qué | nani |
| と | 」と | que (il a dit) | (he said) that | que (dijo) | to |
| もう | もう 一つ | encore | one more | otro | mō |
| もう | もう いたくない | plus (maintenant) | any more | ya no | mō |

## Remarques

| Mot | Français | Anglais | Espagnol |
| --- | --- | --- | --- |
| こんにちは | La dernière lettre s'écrit « ha » mais se dit « wa ». | The last letter is written “ha” but said “wa”. | La última letra se escribe «ha», pero se dice «wa». |
| さん | Après le nom des autres, jamais après le tien. Pour un homme comme pour une femme. | After other people's names, never your own. For a man or a woman. | Detrás del nombre de los demás, nunca del tuyo. Para hombres y mujeres. |
| ソラくん | くん, après le nom d'un petit garçon ou d'un ami. | くん follows the name of a little boy or a friend. | くん va detrás del nombre de un niño o de un amigo. |
| 先生 | Pour qui enseigne ou soigne : les professeurs, les médecins, les vétérinaires. | For people who teach or heal: teachers, doctors, vets. | Para quien enseña o cura: profesores, médicos, veterinarios. |
| ただいま | En rentrant chez soi. Ceux de la maison répondent « okaeri ». | Said when you come home. The people there answer “okaeri”. | Se dice al volver a casa. Los de la casa responden «okaeri». |
| いらっしゃいませ | On ne répond rien : un signe de tête suffit. | You don't have to answer: a nod is enough. | No hace falta contestar: basta con un gesto de cabeza. |
| いただきます | Mot à mot : « je reçois ». On remercie avant de manger. | Word for word: “I receive”. You give thanks before eating. | Palabra por palabra: «recibo». Se da las gracias antes de comer. |
| もしもし | Seulement au téléphone. | Only on the phone. | Solo por teléfono. |
| は | S'écrit « ha », mais se dit « wa » quand il montre de quoi on parle. | Written “ha”, but said “wa” when it shows what you're talking about. | Se escribe «ha», pero se dice «wa» cuando indica de qué se habla. |
| を | Vient juste après la chose : ラーメンを ください, « des ramen, s'il vous plaît ». | Comes right after the thing: ラーメンを ください, “ramen, please”. | Va justo detrás de la cosa: ラーメンを ください, «ramen, por favor». |
| へ | S'écrit « he », mais se dit « e » quand il veut dire « vers ». | Written “he”, but said “e” when it means “to”. | Se escribe «he», pero se dice «e» cuando significa «hacia». |
| の | Dans l'autre sens que le français : わたしの かさ, « moi-de parapluie ». | Works like 's: わたしの かさ, “my umbrella”. | Al revés que en español: わたしの かさ, «yo-de paraguas». |
| か | Ajoute か à la fin : la phrase devient une question. Rien d'autre ne change. | Add か at the end and the sentence becomes a question. Nothing else changes. | Añade か al final y la frase se convierte en pregunta. No cambia nada más. |
| です | Toujours à la fin. Le « u » ne s'entend presque pas : « dess ». | Always at the end. You can hardly hear the “u”: “dess”. | Siempre al final. La «u» casi no se oye: «des». |
| あります | Pour les choses. Pour les gens et les animaux, on dit « imasu ». | For things. For people and animals, you say “imasu”. | Para las cosas. Para personas y animales se dice «imasu». |
| います | Pour ce qui vit : les gens, les chats. Pour les choses, « arimasu ». | For living things: people, cats. For objects, “arimasu”. | Para lo que vive: la gente, los gatos. Para las cosas, «arimasu». |
| わたし | Souvent, on ne le dit pas : マヤです suffit, « je suis Maya ». | People often leave it out: マヤです is enough, “I'm Maya”. | Muchas veces no se dice: basta con マヤです, «soy Maya». |
| 二階 | Le rez-de-chaussée compte : 一階 est en bas, 二階 juste au-dessus. | The ground floor counts as one: 一階 is downstairs, 二階 just above. | La planta baja cuenta: 一階 es abajo, 二階 la de encima. |
| 百円 | 円 se dit « en ». C'est ailleurs qu'on dit « yen ». | 円 is said “en”. It's elsewhere that people say “yen”. | 円 se dice «en». Es fuera donde se dice «yen». |
| 女の子 | 女, une femme, et 子, un enfant. | 女, a woman, and 子, a child. | 女, una mujer, y 子, un niño. |
| 山 | Le dessin de trois sommets. | A drawing of three peaks. | El dibujo de tres cumbres. |
| 雨 | Un nuage, et des gouttes qui tombent. | A cloud, and drops falling. | Una nube, y gotas que caen. |
| 電車 | 電, l'électricité, et 車, le véhicule. | 電, electricity, and 車, vehicle. | 電, electricidad, y 車, vehículo. |
| 電話 | 電, l'électricité, et 話, parler. | 電, electricity, and 話, to talk. | 電, electricidad, y 話, hablar. |
| 大雨 | 大, grand, et 雨, la pluie. | 大, big, and 雨, rain. | 大, grande, y 雨, lluvia. |
| ラーメン | En katakana, l'écriture des mots venus d'ailleurs. Le trait ー allonge le son. | In katakana, the letters for words from abroad. The dash ー makes the sound longer. | En katakana, la escritura de las palabras de fuera. La raya ー alarga el sonido. |
| ハル | Même nom que はる, écrit avec d'autres lettres. Et « haru », c'est le printemps. | The same name as はる, in other letters. And “haru” means spring. | El mismo nombre que はる, con otras letras. Y «haru» es la primavera. |
| ひらがな | 46 lettres, une par syllabe. Tout le japonais peut s'écrire avec. | 46 letters, one for each syllable. All of Japanese can be written with them. | 46 letras, una por sílaba. Con ellas se puede escribir todo el japonés. |
| 行ってらっしゃい | On le dit à quelqu'un de la maison qui sort. Jamais à un client. | Said to someone from the house who's going out. Never to a guest. | Se dice a alguien de la casa que sale. Nunca a un cliente. |
