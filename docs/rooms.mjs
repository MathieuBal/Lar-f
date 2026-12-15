// One entry replaces the flat board everywhere, preserving its scene and clue IDs.
export const panoramas={
 garage:{name:'Garage',image:'workshop',load:()=>import('./workshop-world.mjs?v=orb1')},
 studio:{name:'Studio TV',image:'studio-room',load:()=>import('./studio-world.mjs?v=orb1')},
 arcade:{name:'Arcade',image:'arc360-room',load:()=>import('./arcade-world.mjs?v=orb1')},
 diner:{name:'Diner',image:'diner360-room',load:()=>import('./diner-world.mjs?v=orb1')},
 space:{name:'Relais',image:'orbit-room',load:()=>import('./space-world.mjs?v=orb1')},
 attic:{name:'Grenier',image:'loft-room',load:()=>import('./attic-world.mjs?v=loft1')},
 museum:{name:'Musée',image:'mus360-room',load:()=>import('./museum-world.mjs?v=orb1')}
};
export const isRoom=s=>Object.hasOwn(panoramas,s.id);
export const isBoard=s=>!isRoom(s);
