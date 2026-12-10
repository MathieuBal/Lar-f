const lines = `zodiacfilm|film|Zodiac|Feuille chiffrée et symbole circulaire|zodiac;zodiac 2007;le zodiac|Le message en symboles est une piste pour les enquêteurs.|David Fincher a réalisé ce film avec Jake Gyllenhaal.
gothampress|serie|Gotham|Journal avec Falcone à la une|gotham;gotham tv|On y suit notamment un jeune Jim Gordon.|La série revient sur les années qui précèdent l’arrivée de Batman.
luthercoat|serie|Luther|Manteau gris, cravate rouge et carte de la police londonienne|luther;john luther|Le manteau et la cravate font partie de la silhouette du policier.|Idris Elba interprète l’inspecteur John dans cette série britannique.
broadcliffs|serie|Broadchurch|Photo de falaises et cabanes de plage|broadchurch;broad church|La côte anglaise sert de décor à l’enquête.|David Tennant et Olivia Colman jouent les deux enquêteurs.
fargosnow|serie|Fargo|Maquette sous la neige et liasse de billets|fargo;fargo serie;fargo film;fargo 1996|L’objet sous la neige renvoie au film qui a inspiré la série.|Le film des frères Coen et la série anthologique partagent un titre.
mindtapedeck|serie|Mindhunter|Magnétophone à bobines et dossier du FBI|mindhunter;mind hunter|Les enquêteurs enregistrent des entretiens pour comprendre leurs suspects.|Holden Ford et Bill Tench travaillent à l’unité des sciences du comportement.
arsenebook|serie|Lupin|Livre d’Arsène Lupin et gant blanc|lupin;arsene lupin;lupin dans lombre darsene;dans lombre darsene|Le livre inspire les coups d’un personnage contemporain.|Omar Sy joue Assane Diop dans cette série.
billboards|film|Three Billboards : Les Panneaux de la vengeance|Trois panneaux rouges sur une petite route|three billboards;three billboards outside ebbing missouri;les panneaux de la vengeance;3 billboards|Une mère interpelle la police avec trois panneaux publicitaires.|Frances McDormand joue Mildred Hayes dans ce film.
foxrivercrane|serie|Prison Break|Combinaison de Fox River et grue en papier|prison break;prisonbreak|Le pliage est associé à Michael Scofield.|Fox River est la prison de la première saison.
heistmask|serie|La Casa de Papel|Masque aux moustaches relevées et capuche rouge|la casa de papel;casa de papel;money heist;la maison de papier|Le masque représente Salvador Dalí.|Le Professeur recrute une équipe dont les surnoms sont des noms de villes.
cluebox|film|Cluedo|Pions de couleur et enveloppe à point d’interrogation|clue;cluedo;clue 1985;cluedo le film|Ce film est adapté d’un jeu où l’on accuse un suspect dans une pièce.|Dans la version originale, le titre est Clue.
windenwatch|serie|Dark|Imperméable jaune et carte aux trois cercles|dark;dark netflix;dark 2017|L’imperméable rappelle Jonas.|Les mystères commencent dans la petite ville allemande de Winden.
boschbadge|serie|Bosch|Insigne de Los Angeles et disque de jazz|bosch;harry bosch|L’inspecteur aime le jazz presque autant que son travail.|La série adapte les romans de Michael Connelly.
vertigospiral|film|Sueurs froides|Spirale et voiture miniature|vertigo;sueurs froides;vertigo 1958|La spirale rappelle le générique de Saul Bass.|James Stewart joue Scottie, un ancien policier sujet au vertige.
mementopols|film|Memento|Photos instantanées annotées et appareil noir|memento;memento 2000|Le personnage note des informations sur ses photos pour s’en souvenir.|Christopher Nolan construit cette enquête autour de la mémoire de Leonard.`;
export const crimePack=lines.split('\n').map(line=>{
 const [id,kind,title,label,aliases,...hints]=line.split('|');
 return {id,kind,title,label,aliases:aliases.split(';'),hints};
});
