// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is careful ledge-climbing, trap-dodging and parry-timed sword duels, climbing up out of a stepwell fort, tense and fun for a twenty-minute session?
// Date: 2026-12-15
// The six levels of the baoli, from the deep tank up to the Senapati's gallery. Each row is one
// storey; a cell is 64 wide and 128 tall, and its floor slab is at its foot.
//   #  stone wall          -  floor slab            ' ' open air (no floor)   ~  water (deadly)
//   L  cracked slab: drops after you step on it      x  floor spears that rise and fall
//   S  pendulum blade      G  jaali gate (shut)     l  lever: opens the gates, in order, for a while
//   a / A  a wall with a makara spout shooting darts right / left
//   r  rope (no floor)     P  Veera starts          E  the way out      c  checkpoint diya
//   h  lota of water (+1 flame)    H  golden lota (+1 most flames)    k  the key (chaabi)
//   g  sipahi    f  chor    b  pahalwan    B  the Senapati
'use strict';

const CW = 64, RH = 128;
const LEVELS = [
  { name: 'The Deep Tank', sub: 'at the bottom of the stepwell', par: 120, map: [
    '##############',
    '#E---------  #',
    '#  -----L----#',
    '#h-g-----c-  #',
    '#   ---  ----#',
    '#--------    #',
    '#P----------h#',
    '##############',
  ] },
  { name: 'Ropes and Spears', sub: 'climb past the spikes', par: 150, map: [
    '##################',
    '#E---------    --#',
    '#   ---x- -----g-#',
    '#-c-     r       #',
    '#-h----- r       #',
    '#----    r    ---#',
    '#-----   r ----  #',
    '#P---xx-----g----#',
    '##################',
  ] },
  { name: 'The Lattice Gates', sub: 'race the closing gates', par: 160, map: [
    '##################',
    '#E----G-------   #',
    '#---   --l---f---#',
    'a-------G----lc  #',
    '#  -------  -----#',
    '#P------x----g-h-#',
    '##################',
  ] },
  { name: 'The Bell Tower', sub: 'the hall of blades', par: 170, map: [
    '##################',
    '#E--b-----       #',
    '#-h--------SL-   #',
    '#  ---------c----#',
    '#------LL---  ---#',
    '#   ---g------   #',
    '#P--------x------#',
    '##################',
  ] },
  { name: 'The Lost Key', sub: 'find it to get out', par: 200, map: [
    '##################',
    '#k---     -----E-#',
    '#----x-g--r------A',
    '#  -------r---   #',
    '#------LL-r-fc---#',
    '#   -----xr      #',
    '#P-------  ---H--#',
    '#########~~#######',
  ] },
  { name: 'The Commander\'s Court', sub: "the last duel", par: 220, map: [
    '##################',
    '#E---G----B-  --l#',
    '#-h---   ---S--- #',
    '#  --x--f---LL---#',
    '#-b-------   -c  #',
    '#   ---x---------#',
    '#P---------g----h#',
    '##################',
  ] },
];
const SLAB = '-LxGlhHgfbBPEkScS'; // cells that have a floor slab at their foot
const isWallCh = ch => ch === '#' || ch === 'a' || ch === 'A';
