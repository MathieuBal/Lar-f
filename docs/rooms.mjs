// One entry replaces the flat board everywhere, preserving its scene and clue IDs.
export const panoramas={
 garage:{name:'Garage',image:'workshop',load:()=>import('./workshop-world.mjs?v=tv1')},
 studio:{name:'Studio TV',image:'studio-room',load:()=>import('./studio-world.mjs?v=tv1')},
 arcade:{name:'Arcade',image:'arc360-room',load:()=>import('./arcade-world.mjs?v=arc1')},
 diner:{name:'Diner',image:'diner360-room',load:()=>import('./diner-world.mjs?v=din1')},
 museum:{name:'Musée',image:'mus360-room',load:()=>import('./museum-world.mjs?v=mus1')}
};
export const isRoom=s=>Object.hasOwn(panoramas,s.id);
export const isBoard=s=>!isRoom(s);
