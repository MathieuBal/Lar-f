// One entry replaces the flat board everywhere, preserving its scene and clue IDs.
export const panoramas={
 garage:{card:0,name:'Garage',image:'workshop',load:()=>import('./workshop-world.mjs?v=clues2')},
 studio:{card:1,name:'Studio TV',image:'studio-room',load:()=>import('./studio-world.mjs?v=clues2')},
 arcade:{card:2,name:'Arcade',image:'arc360-room',load:()=>import('./arcade-world.mjs?v=clues2')},
 diner:{card:3,name:'Diner',image:'diner360-room',load:()=>import('./diner-world.mjs?v=clues2')},
 space:{card:5,name:'Relais',image:'orbit-room',load:()=>import('./space-world.mjs?v=clues2')},
 attic:{card:6,name:'Grenier',image:'loft-room',load:()=>import('./attic-world.mjs?v=clues2')},
 museum:{card:4,name:'Musée',image:'mus360-room',load:()=>import('./museum-world.mjs?v=clues2')}
};
export const isRoom=s=>Object.hasOwn(panoramas,s.id);
export const isBoard=s=>!isRoom(s);
