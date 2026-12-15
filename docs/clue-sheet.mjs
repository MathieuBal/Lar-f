// Each room only decodes the atlases used by its props.
export async function clueSheet(name){
 const image=new Image();
 image.src=new URL('./art/clues-'+name+'.webp',import.meta.url).href;
 await image.decode();
 return image;
}

// The blind review uses exactly the same crops as the game.
export const frames3d={
 wed:[1010,504,525,510],
 b99:[500,523,509,489],
 bear:[1022,3,510,499],
 muppet:[501,8,518,494],
 perry:[10,519,487,497],
 sonic:[21,14,470,496],
 kirby:[19,30,476,469],
 dq:[509,13,513,486],
 sack:[535,9,461,501],
 kratos:[10,516,474,486],
 over:[1008,7,506,498],
 trek:[515,534,495,455],
 interstellar:[4,552,503,438],
 kerbal:[1016,514,511,487],
 bebop:[485,537,517,469],
 expanse:[1027,123,505,353],
 shrek:[1031,0,501,502],
 stitch:[10,12,498,491],
 baymax:[522,12,489,488],
 bioshock:[1015,512,506,499],
 totoro:[59,515,438,497],
 treasure:[512,512,502,489],
 pulp:[13,35,485,465],
 spacejam:[514,34,499,469],
 taxi:[1025,24,504,466],
 grease:[513,517,503,483],
 freddy:[1,536,507,462],
 futurama:[1030,561,490,431],
 mask:[1030,540,505,447],
 walle:[21,5,473,496],
};
export const sheets={
 tv:['wed','b99','bear','muppet','perry','walle'],
 play:['sonic','sack','kratos','over','kerbal','bebop'],
 tales:['shrek','stitch','baymax','bioshock','totoro','treasure'],
 diner:['pulp','spacejam','taxi','grease','freddy','futurama'],
 extra:['kirby','dq','trek','interstellar','expanse','mask'],
};
