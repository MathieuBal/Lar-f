// Cibles mesurées sur une vue 1200 × 800 des photos 1536 × 1024.
export const SIZE={width:1200,height:800};
export const SCENES=[
 {id:'garage',title:'Le garage',image:'./art/garage-expanded.svg',alt:'Garage de nuit, voiture aux portes relevées au milieu, établi et étagères.',placements:{
   lights:[110,62,222,134],police:[125,209,102,146],delorean:[197,394,662,311],amber:[817,233,118,97],
   donut:[694,315,111,80],pick:[972,99,144,152],portal:[944,423,211,162],pills:[874,337,142,63],
   ring:[905,631,123,69],ball:[87,621,107,109],mask:[446,207,181,108],tri:[1038,267,114,130],
   walle:[133,354,89,64],scooby:[225,298,91,54],pipboy:[305,237,62,54],bb8:[7,605,69,77],minion:[1097,620,64,100]
 }},
 {id:'studio',title:'Le studio TV',image:'./art/studio-night.webp',alt:'Réserve d’un studio de télévision avec des objets de collection et des appareils anciens.',placements:{
   muppet:[49,82,121,178],queens:[176,127,140,75],friends:[36,262,216,67],office:[38,363,213,83],peaks:[108,497,263,73],
   b99:[486,110,183,68],xfiles:[596,194,103,126],bear:[363,344,441,98],spong:[529,451,158,124],hannah:[686,441,145,131],
   himym:[855,44,170,123],perry:[1006,61,170,104],got:[872,170,132,126],wed:[908,304,237,158],
   sever:[935,460,201,97],rick:[834,571,313,84]
 }},
 {id:'arcade',title:'La salle d’arcade',image:'./art/arcade-night.webp',alt:'Salle d’arcade nocturne avec des bornes allumées, des figurines et des banquettes.',placements:{
   mario:[143,3,155,145],pac:[225,226,139,112],sonic:[18,191,167,84],spyro:[22,289,132,143],
   halo:[19,492,211,142],kirby:[208,387,128,112],tetris:[437,180,112,123],invaders:[584,181,125,124],
   ac:[409,409,118,110],crash:[536,382,200,137],dq:[867,62,81,73],sack:[868,136,90,116],
   fort:[1002,185,158,168],kratos:[805,251,214,129],over:[800,388,278,124],among:[991,509,144,152],
   umbrella:[1059,57,139,127]
 }}
];
export function focusRect([x,y,w,h]){
 const width=Math.min(SIZE.width,Math.ceil(Math.max(w*1.23,h*1.58)));
 const height=Math.min(SIZE.height,Math.ceil(Math.max(h*1.24,w/2.5)));
 return [Math.max(0,Math.min(SIZE.width-width,Math.round(x+w/2-width/2))),
 Math.max(0,Math.min(SIZE.height-height,Math.round(y+h/2-height/2))),width,height];
}
