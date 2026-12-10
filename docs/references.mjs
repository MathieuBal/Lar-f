import {crimePack} from './crime-pack.mjs';
import {SCENES} from "./scene-layout.mjs?v=dossiers-policiers-3";
import {extras} from "./extra-references.mjs?v=dossiers-policiers-3";
import {newBoardRefs} from './new-boards.mjs?v=9f958a547e3a';
import {expansion} from './expansion.mjs?v=9f958a547e3a';
import {ninthReel} from './ninth-reel.mjs?v=9f958a547e3a';
import {worldsPack} from './worlds-pack.mjs?v=9f958a547e3a';
import {horrorPack} from './horror-pack.mjs?v=9f958a547e3a';
import {genrePack} from './genre-pack.mjs?v=9f958a547e3a';
const initial=[
  {
    "id": "delorean",
    "kind": "film",
    "title": "Retour vers le futur",
    "aliases": [
      "retour vers le futur",
      "back to the future",
      "bttf",
      "retour vers le futur 1",
      "back to the future 1",
      "la delorean",
      "delorean",
      "dmc 12"
    ],
    "hints": [
      "Une voiture modifiée.",
      "Le tableau de bord ne règle pas seulement la vitesse."
    ],
    "label": "Véhicule modifié"
  },
  {
    "id": "amber",
    "kind": "film",
    "title": "Jurassic Park",
    "aliases": [
      "jurassic park",
      "le parc jurassique",
      "jurassic park 1",
      "jurassic park 1993"
    ],
    "hints": [
      "Un souvenir vieux de plusieurs millions d’années.",
      "Dans ce film, un moustique a suffi à faire revenir les dinosaures."
    ],
    "label": "Échantillon dans la résine"
  },
  {
    "id": "police",
    "kind": "serie",
    "title": "Doctor Who",
    "aliases": [
      "doctor who",
      "dr who",
      "docteur who",
      "tardis",
      "le tardis"
    ],
    "hints": [
      "Une cabine qui ne prend pas beaucoup de place… dehors.",
      "Le Docteur voyage dedans."
    ],
    "label": "Cabine bleue"
  },
  {
    "id": "portal",
    "kind": "jeu",
    "title": "Portal",
    "aliases": [
      "portal",
      "portal 1",
      "portal 2",
      "aperture science"
    ],
    "hints": [
      "Deux ouvertures et un cube qui ne prend pas le chemin normal.",
      "Une voix d’ordinateur promettait un gâteau."
    ],
    "label": "Deux anneaux et un cube"
  },
  {
    "id": "pills",
    "kind": "film",
    "title": "Matrix",
    "aliases": [
      "matrix",
      "la matrice",
      "the matrix",
      "matrix 1",
      "the matrix 1999"
    ],
    "hints": [
      "Deux choix, un seul réveil.",
      "C’est Morpheus qui présente les deux options."
    ],
    "label": "Deux gélules et des lunettes"
  },
  {
    "id": "lights",
    "kind": "serie",
    "title": "Stranger Things",
    "aliases": [
      "stranger things",
      "stranger thing",
      "strangerthings"
    ],
    "hints": [
      "Des lettres sur un mur et une guirlande qui répond.",
      "La première saison se passe à Hawkins."
    ],
    "label": "Alphabet et guirlande"
  },
  {
    "id": "pick",
    "kind": "jeu",
    "title": "Minecraft",
    "aliases": [
      "minecraft",
      "mine craft",
      "minecraft java",
      "minecraft bedrock"
    ],
    "hints": [
      "L’outil est fabriqué bloc par bloc.",
      "On y creuse, construit et fuit les creepers."
    ],
    "label": "Outil pixellisé"
  },
  {
    "id": "donut",
    "kind": "serie",
    "title": "Les Simpson",
    "aliases": [
      "les simpson",
      "les simpsons",
      "simpson",
      "simpsons",
      "the simpsons"
    ],
    "hints": [
      "Ce goûter rose traîne près d’un badge de centrale.",
      "Son propriétaire travaille à Springfield."
    ],
    "label": "Donut et badge vert"
  },
  {
    "id": "ring",
    "kind": "film",
    "title": "Le Seigneur des anneaux",
    "aliases": [
      "le seigneur des anneaux",
      "seigneur des anneaux",
      "lord of the rings",
      "the lord of the rings",
      "lotr",
      "la communaute de lanneau",
      "la communaute de l anneau",
      "le retour du roi",
      "les deux tours",
      "fellowship of the ring",
      "the fellowship of the ring"
    ],
    "hints": [
      "L’anneau n’a pas l’air aussi banal une fois chauffé.",
      "Frodon doit le porter jusqu’au Mordor."
    ],
    "label": "Anneau gravé"
  },
  {
    "id": "ball",
    "kind": "jeu",
    "title": "Pokémon",
    "aliases": [
      "pokemon",
      "pokémon",
      "pokeball",
      "poke ball",
      "pokemon rouge",
      "pokemon bleu",
      "pokemon go"
    ],
    "hints": [
      "Ça s’ouvre quand on le lance.",
      "Il faut les attraper tous."
    ],
    "label": "Sphère rouge et blanche"
  },
  {
    "id": "mask",
    "kind": "serie",
    "title": "Breaking Bad",
    "aliases": [
      "breaking bad",
      "breakingbad",
      "walter white",
      "heisenberg"
    ],
    "hints": [
      "Du matériel de chimie posé près de cristaux bleus.",
      "Un prof de chimie change de métier à Albuquerque."
    ],
    "label": "Masque et cristaux bleus"
  },
  {
    "id": "tri",
    "kind": "jeu",
    "title": "The Legend of Zelda",
    "aliases": [
      "zelda",
      "the legend of zelda",
      "legend of zelda",
      "la legende de zelda",
      "triforce",
      "ocarina of time",
      "breath of the wild",
      "tears of the kingdom"
    ],
    "hints": [
      "Trois triangles, trois vertus.",
      "Ce symbole revient dans le royaume d’Hyrule."
    ],
    "label": "Trois triangles sur un bouclier"
  }
];


const onMap=new Set(SCENES.flatMap(s=>Object.keys(s.placements)));
export const REFERENCES=[...new Map([...initial,...extras,...newBoardRefs,...expansion,...ninthReel,...worldsPack,...horrorPack,...genrePack,...crimePack].map(ref=>[ref.id,ref])).values()].filter(ref=>onMap.has(ref.id));
