// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does urging on the gallop's beat, with stamina you win back by riding behind a rival, make a horse race feel like riding a horse rather than driving a car?
// Date: 2026-12-22
// meets.js: the eight race meets, the horses and the riders. Data only: the game and the painter read it.
(() => {
'use strict';
// How each breed is built: these numbers give every horse its own outline (size, legs, neck, head, ears, mane, tail).
const BREEDS = {
  marwari:      { name: 'Marwari',      size: 1.04, leg: 1.12, body: 1.0,  neck: 1.12, head: 1.0,  ear: 'curl',  mane: 'long',   tail: 'long',  dish: 0 },
  kathiawari:   { name: 'Kathiawari',   size: 0.97, leg: 1.02, body: 0.95, neck: 1.06, head: 0.94, ear: 'meet',  mane: 'long',   tail: 'high',  dish: 0.4 },
  manipuri:     { name: 'Manipuri pony', size: 0.84, leg: 0.84, body: 0.98, neck: 0.92, head: 1.08, ear: 'point', mane: 'shaggy', tail: 'thick', dish: 0 },
  thoroughbred: { name: 'Thoroughbred', size: 1.1,  leg: 1.16, body: 1.07, neck: 1.08, head: 1.02, ear: 'point', mane: 'short',  tail: 'long',  dish: 0 },
  arab:         { name: 'Arab',         size: 0.97, leg: 1.04, body: 0.93, neck: 1.1,  head: 0.86, ear: 'point', mane: 'long',   tail: 'high',  dish: 1 },
  spiti:        { name: 'Spiti pony',   size: 0.86, leg: 0.86, body: 1.04, neck: 0.9,  head: 1.12, ear: 'point', mane: 'shaggy', tail: 'thick', dish: 0 },
  deccani:      { name: 'Deccani',      size: 1.0,  leg: 1.0,  body: 1.0,  neck: 1.0,  head: 1.0,  ear: 'point', mane: 'roach',  tail: 'long',  dish: 0 },
  zanskari:     { name: 'Zanskari',     size: 0.9,  leg: 0.9,  body: 1.02, neck: 0.95, head: 1.05, ear: 'point', mane: 'shaggy', tail: 'thick', dish: 0 },
};
// Your three horses. top: m/s flat out; accel: m/s per second; drain: breath used, times; lane: lanes per second; air: seconds in a jump.
const HORSES = [
  { id: 'badal', name: 'Badal', breed: 'marwari', note: 'Marwari · the most breath', coat: '#ece6da', shade: '#b9b0a2', mane: '#f8f5ee', socks: null, blaze: false,
    top: 18.6, accel: 1.7, drain: 0.86, lane: 2.7, air: 0.58 },
  { id: 'bijli', name: 'Bijli', breed: 'kathiawari', note: 'Kathiawari · quickest to speed up', coat: '#a5531f', shade: '#6e3412', mane: '#5a2a10', socks: '#f3ece0', blaze: true,
    top: 19.0, accel: 2.5, drain: 1.1, lane: 2.9, air: 0.56 },
  { id: 'chingkhei', name: 'Chingkhei', breed: 'manipuri', note: 'Manipuri pony · nimble in lanes and jumps', coat: '#5b3b25', shade: '#3a2414', mane: '#1d130c', socks: null, blaze: false,
    top: 18.2, accel: 2.1, drain: 0.95, lane: 3.9, air: 0.68 },
];
const ME = { rider: 'You', silks: ['#ff8a1c', '#1f2d6e'], pattern: 'sash', hat: 'pagdi' };
// The four riders you meet at every meet, each with a way of racing.
//  front: goes hard from the gate and fades · closer: sits back, then comes late · steady: one pace
//  drafter: rides behind the leader and pounces in the final stretch
const RIVALS = [
  { name: 'Raja',   rider: 'Gopal', style: 'front',   breed: 'thoroughbred', coat: '#6c3b1d', shade: '#43230f', mane: '#1b110a', socks: '#efe7da', blaze: false, silks: ['#d4302c', '#f6d33c'], pattern: 'hoops', hat: 'cap', skill: 0, top: 18.8 },
  { name: 'Toofan', rider: 'Meher', style: 'closer',  breed: 'arab',         coat: '#c3bdb3', shade: '#8f877c', mane: '#ece8e0', socks: null, blaze: false, silks: ['#2459b8', '#f7f3ea'], pattern: 'diamond', hat: 'pagdi', skill: 0.05, top: 18.9 },
  { name: 'Moti',   rider: 'Ishaan', style: 'steady', breed: 'spiti',        coat: '#b88d55', shade: '#7f5d33', mane: '#3b2a1b', socks: null, blaze: true, silks: ['#2c9d5a', '#f4e4c4'], pattern: 'stripes', hat: 'cap', skill: -0.05, top: 18.4 },
  { name: 'Shera',  rider: 'Zoya',  style: 'drafter', breed: 'deccani',      coat: '#2b2522', shade: '#151110', mane: '#0f0c0a', socks: '#e8e0d2', blaze: false, silks: ['#8d3fb0', '#f39a1a'], pattern: 'star', hat: 'cap', skill: 0, top: 18.7 },
];
// A jump across the course: at (metres), kind: bales (hay-bale hurdle), ditch (water ditch), stream, wall (stone wall).
// rail_pull: the chance, each look, that a rival with room moves toward the inside rail (lane 0): a tight field boxes in a horse sitting there.
// A patch in a lane: mud, sand (deep sand) or rocks, which slow a horse and cost breath.
const MEETS = [
  { id: 'pushkar', name: 'Pushkar Mela', area: 'Rajasthan', dist: 1000, skill: 0.12,
    note: 'Flat sand by the fair. Learn to pace your horse.',
    sky: ['#f6b76a', '#f9d9a0', '#fbecc8'], sun: [0.78, 0.2, '#fff1c8'], ground: ['#d9b27a', '#c49560'], lanes: '#cfa36c', rail: '#f4ece0',
    far: { kind: 'aravalli', col: '#c99a78' }, mid: { kind: 'pushkar', col: '#b4826a' }, crowd: 'mela', weather: null, hills: null, patches: null, jumps: [], air: 1,
    champ: { name: 'Garud', rider: 'Rao Bhim', breed: 'marwari', coat: '#2d2420', shade: '#16110f', mane: '#0d0a08', socks: '#f0e8dc', blaze: true, silks: ['#f2c230', '#b5172a'], pattern: 'diamond', hat: 'pagdi', top: 18.9 } },
  { id: 'jaisalmer', name: 'Sam Dunes', area: 'Jaisalmer', dist: 1200, skill: 0.24,
    note: 'Up and down the dunes, with deep sand in some lanes.',
    sky: ['#f3a65a', '#f8cf8a', '#fde9be'], sun: [0.2, 0.24, '#fff0c0'], ground: ['#e7bf7c', '#d3a160'], lanes: '#ddb070', rail: '#efe0c8',
    far: { kind: 'dunes', col: '#e0a868' }, mid: { kind: 'fort', col: '#c98b4e' }, crowd: 'camels', weather: 'dust', hills: { amp: 3.2, len: 140 }, patches: { kind: 'sand', every: 90, len: [10, 18] }, jumps: [], air: 1,
    champ: { name: 'Retila', rider: 'Kailash', breed: 'marwari', coat: '#d2a66c', shade: '#9e7442', mane: '#f1e3c4', socks: null, blaze: false, silks: ['#e8562a', '#fbe7b0'], pattern: 'hoops', hat: 'pagdi', top: 19.0 } },
  { id: 'mumbai', name: 'Mumbai Racecourse', area: 'by the Arabian Sea', dist: 1600, skill: 0.38,
    note: 'Fast turf and a tight field. Sit on the rail and you get boxed in.',
    sky: ['#5b6fb8', '#e78f86', '#f7c99a'], sun: [0.65, 0.42, '#ffd7a0'], ground: ['#69a64c', '#4f8a3a'], lanes: '#78b456', rail: '#fbfaf4',
    far: { kind: 'skyline', col: '#7b6d93' }, mid: { kind: 'sea', col: '#5d7fa8' }, crowd: 'stands', weather: null, rail_pull: 0.3, hills: null, patches: null, jumps: [], air: 1,
    champ: { name: 'Samundar', rider: 'Firdaus', breed: 'thoroughbred', coat: '#8e4a20', shade: '#5a2c10', mane: '#22140a', socks: '#f2ebe0', blaze: true, silks: ['#14857f', '#f4f0e6'], pattern: 'sash', hat: 'cap', top: 19.2 } },
  { id: 'kolkata', name: 'Kolkata Maidan', area: 'in the monsoon', dist: 1400, skill: 0.48,
    note: 'Rain on the maidan: mud in the lanes slows you and costs breath.',
    sky: ['#5f6b78', '#8b97a0', '#b9c0bf'], sun: null, ground: ['#5f8a45', '#4a7134'], lanes: '#6a9650', rail: '#f2f2ea',
    far: { kind: 'trees', col: '#55704f' }, mid: { kind: 'memorial', col: '#d9d8d0' }, crowd: 'umbrellas', weather: 'rain', hills: null, patches: { kind: 'mud', every: 70, len: [7, 13] }, jumps: [], air: 1,
    champ: { name: 'Bagha', rider: 'Anjan', breed: 'deccani', coat: '#5d3d29', shade: '#3a2416', mane: '#140d08', socks: null, blaze: false, silks: ['#f4f1e8', '#d62a2a'], pattern: 'hoops', hat: 'cap', top: 19.1 } },
  { id: 'punjab', name: 'Village Steeplechase', area: 'Punjab', dist: 1600, skill: 0.52,
    note: 'Hay-bale hurdles and a water ditch through the mustard. Jump on time.',
    sky: ['#7fb5e6', '#bcd9ef', '#eef3e6'], sun: [0.3, 0.16, '#fffbe8'], ground: ['#8fae4f', '#76963c'], lanes: '#9db95c', rail: '#f2e8d2',
    far: { kind: 'plain', col: '#9fb46a' }, mid: { kind: 'village', col: '#c7955d' }, crowd: 'village', weather: null, hills: null, patches: null,
    jumps: [[230, 'bales'], [470, 'bales'], [700, 'ditch'], [930, 'bales'], [1170, 'bales'], [1390, 'ditch']], air: 1,
    champ: { name: 'Sardar', rider: 'Gurpreet', breed: 'thoroughbred', coat: '#3a2418', shade: '#1f130b', mane: '#0f0905', socks: '#f2eadc', blaze: true, silks: ['#f6b81a', '#1b6c3a'], pattern: 'stripes', hat: 'pagdi', top: 19.2 } },
  { id: 'ooty', name: 'Nilgiri Hills', area: 'Ooty', dist: 1800, skill: 0.58,
    note: 'Long climbs and fast drops in the mist. Save breath for the hills.',
    sky: ['#9fb8c6', '#c9d6d8', '#e7ece6'], sun: [0.55, 0.3, '#f6f4e8'], ground: ['#5d9246', '#487a36'], lanes: '#6aa04f', rail: '#f2f2ea',
    far: { kind: 'nilgiri', col: '#6f8ea3' }, mid: { kind: 'tea', col: '#3f7a48' }, crowd: 'hill', weather: 'mist', hills: { amp: 5.5, len: 260 }, patches: null, jumps: [], air: 1,
    champ: { name: 'Neelam', rider: 'Rukmini', breed: 'arab', coat: '#e4ded4', shade: '#aaa296', mane: '#f7f4ee', socks: null, blaze: false, silks: ['#3a61c9', '#f6d04a'], pattern: 'star', hat: 'cap', top: 19.3 } },
  { id: 'manipur', name: 'Loktak Lake', area: 'Manipur', dist: 1600, skill: 0.64,
    note: 'The home of polo ponies: streams to jump and wet ground by the lake.',
    sky: ['#86b6d8', '#bfdbe6', '#e8f1ea'], sun: [0.82, 0.22, '#fffbe6'], ground: ['#6d9c47', '#577f37'], lanes: '#7aa752', rail: '#efe8d8',
    far: { kind: 'greenhills', col: '#5d8a6a' }, mid: { kind: 'lake', col: '#6ea0b8' }, crowd: 'lake', weather: null, hills: { amp: 1.4, len: 120 }, patches: { kind: 'mud', every: 120, len: [6, 10] },
    jumps: [[300, 'stream'], [640, 'stream'], [980, 'stream'], [1300, 'stream']], air: 1,
    champ: { name: 'Sagol', rider: 'Thoiba', breed: 'manipuri', coat: '#7a4a28', shade: '#4d2d17', mane: '#1a110a', socks: '#efe6d8', blaze: true, silks: ['#d8232f', '#1c1c1c'], pattern: 'sash', hat: 'cap', top: 18.9 } },
  { id: 'ladakh', name: 'Ladakh Plateau', area: 'high in the Himalaya', dist: 2000, skill: 0.72,
    note: 'Thin air: breath comes back slowly. Stone walls and rocks.',
    sky: ['#3d78c4', '#7fb0e2', '#cfe2ef'], sun: [0.26, 0.18, '#ffffff'], ground: ['#b79f7c', '#9c845f'], lanes: '#c0a984', rail: '#f2ead8',
    far: { kind: 'snowpeaks', col: '#8d9bb4' }, mid: { kind: 'monastery', col: '#c7a37a' }, crowd: 'ladakh', weather: 'wind', hills: { amp: 2.4, len: 200 }, patches: { kind: 'rocks', every: 110, len: [7, 12] },
    jumps: [[380, 'wall'], [800, 'wall'], [1220, 'wall'], [1640, 'wall']], air: 0.62,
    champ: { name: 'Himraj', rider: 'Stanzin', breed: 'zanskari', coat: '#8f8a84', shade: '#5f5a55', mane: '#e9e4dc', socks: null, blaze: false, silks: ['#7a1f8f', '#f2c34a'], pattern: 'diamond', hat: 'ladakhi', top: 19.4 } },
];
window.MEETS = { BREEDS, HORSES, ME, RIVALS, MEETS };
})();
