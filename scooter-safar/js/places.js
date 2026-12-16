// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do seasons that change the road's grip, and gap-squeezing that earns a boost, make each Indian place feel like a different ride?
// Date: 2026-12-15
// places.js: the twelve stops and the five seasons. A place gives the shape of the land, its road and
// its traffic; a season gives the sky, the ground's tint, the weather and the grip.
'use strict';
// tint: [colour, how much] laid over the place's own ground. patch: what lies slick on the road.
const SEASONS = {
  basant:  { name: 'Spring',  en: 'spring',  sky: ['#78b0e0', '#b4d9f0', '#f6dccb', '#fdeccd'], tint: ['#a4cc5c', 0.25], leaf: ['#6fae4a', '#a6d060'], bloom: '#f08ab0', glow: '#ffe0a8', sunCol: '#fff8dc', cloud: '#fffaf4', fog: '#f4ecd8', dens: 4, weather: 'petal', patch: 'gravel', patchRate: 0.5, grip: 1 },
  garmi:   { name: 'Summer',   en: 'summer',  sky: ['#8fc0da', '#d2dccd', '#f4d89c', '#fae4b2'], tint: ['#dcb878', 0.32], leaf: ['#7a9448', '#a0a850'], bloom: '#f2622e', glow: '#ffd27a', sunCol: '#fffbe0', cloud: '#fff2dc', fog: '#f4dfb4', dens: 5, weather: 'dust', patch: 'sand', patchRate: 0.9, grip: 1, gust: 'Loo' },
  barsaat: { name: 'Monsoon', en: 'monsoon', sky: ['#455468', '#68798c', '#93a1a9', '#b4bebd'], tint: ['#4c9048', 0.38], leaf: ['#3f7f3c', '#62a04a'], bloom: null, glow: '#c8d4d8', sunCol: '#dfe6e4', cloud: '#55637a', fog: '#a9b6ba', dens: 8, weather: 'rain', patch: 'puddle', patchRate: 1.7, grip: 'grip_wet' },
  sharad:  { name: 'Autumn',  en: 'autumn',  sky: ['#3f8ad0', '#86bfe8', '#f4d8a8', '#fde4ba'], tint: ['#cda650', 0.26], leaf: ['#d8782c', '#eab040'], bloom: null, glow: '#ffcf8a', sunCol: '#fff4d0', cloud: '#fffdf8', fog: '#f4e4c8', dens: 4, weather: 'leaf', patch: 'leaves', patchRate: 1, grip: 1 },
  sard:    { name: 'Winter',   en: 'winter',  sky: ['#94aac4', '#bccad8', '#e4dcd6', '#f2e6d8'], tint: ['#b4b48c', 0.25], leaf: ['#6a8a50', '#8f9a5c'], bloom: null, glow: '#ffe6c0', sunCol: '#fffaf0', cloud: '#f4f2f0', fog: '#e2e2e0', dens: 5, weather: 'mote', patch: 'gravel', patchRate: 0.5, grip: 1 },
};
const SEASON_IDS = ['basant', 'garmi', 'barsaat', 'sharad', 'sard'];
// what winter means depends on where you are: snow in the high hills, fog on the plains, clear air by the sea
const WINTER = {
  hills:  { en: 'snow',  sky: ['#8ea6c6', '#bccbe0', '#e8e4ea', '#f6eee8'], tint: ['#f1f5fa', 0.9], fog: '#e8edf4', dens: 7, weather: 'snow', patch: 'ice', patchRate: 1.6, grip: 'grip_snow', snow: true },
  plains: { en: 'fog',   sky: ['#b4bcc6', '#ccd0d4', '#dedcd6', '#e6e0d6'], fog: '#d4d6d6', dens: 24, weather: 'mote', foggy: true },
  coast:  { sky: ['#5fa8dc', '#a8d6ee', '#fbe0bc', '#fdecd0'], fog: '#f0ecdc', dens: 4 },
};
/* Each place. sea: -1 left, 1 right, 2 both sides. back: [layer, options] for the far, middle and near hills.
   scenery: stamped close by the road; decor: [type, chance, nearest offset, extra]; across: [type, every].
   track: [enter, hold, leave, curve, hill] per piece; the loop closes itself. */
const PLACES = [
  { id: 'goa', name: 'Goa', area: 'Beach road', climate: 'coast', home: 'sard', sea: 1, lanes: 2, roadWidth: 1800, drink: 'nariyal', root: 0,
    ground: '#d8c08a', road: '#75716e', rumble: ['#f3ecdc', '#3a8a9a'], lane: '#f3ecdc', water: ['#3f9fb4', '#4aabbd'], skyMix: ['#f8b88a', 0.12],
    back: [['sea', { boats: 5 }], ['palms', { col: '#7fae62' }], ['village', { col: '#8fae5c', church: 1 }]],
    scenery: ['palm', 'shack', 'palm', 'villa', 'palm', 'bloomtree'], gap: 3, decor: [['stall', 0.08, 1.3, 0.1], ['sign', 0.05, 1.22, 0.1]], seaDecor: [['umbrella', 0.16, 1.5, 0.35], ['palm', 0.1, 1.45, 0.2], ['boat', 0.05, 2.6, 1.6]], across: [['mlights', 130]],
    traffic: [['scooter', 12], ['car', 9], ['taxi', 5], ['bike', 8], ['cycle', 6], ['bus', 3]], peds: [['ped', 14]], animals: [['cow', 4]], breakers: 2,
    track: [[40, 60, 40, 0, 0], [40, 50, 40, 2, 0], [30, 40, 30, -3, 8], [40, 40, 40, 0, -8], [40, 60, 40, 3, 0], [40, 60, 40, 0, 0], [30, 50, 30, -2, 0], [40, 40, 40, 2, 0]] },
  { id: 'jaipur', name: 'Jaipur', area: 'The pink city', climate: 'plains', home: 'garmi', lanes: 2, roadWidth: 1900, drink: 'nimbu', root: 2,
    ground: '#d6a878', road: '#7c6c64', rumble: ['#f6e6d0', '#c8604e'], lane: '#f6e6d0', skyMix: ['#f4b48c', 0.15],
    back: [['fortridge', { col: '#c89a78' }], ['roofs', { cols: ['#e89a84', '#dc8872', '#efae94', '#d87c68'], mark: 'hawamahal' }], ['bushes', { col: '#b0a060' }]],
    scenery: ['haveli', 'haveli', 'shop', 'haveli2', 'tree', 'haveli'], gap: 2, decor: [['stall', 0.1, 1.28, 0.1], ['sign', 0.06, 1.22, 0.1], ['matka', 0.08, 1.25, 0.15]], across: [['gateway', 210], ['mlights', 90]],
    traffic: [['auto', 13], ['scooter', 12], ['car', 8], ['cycle', 6], ['rickshaw', 7], ['bus', 4], ['bike', 7]], peds: [['ped', 20]], animals: [['camel', 7], ['cow', 4]], breakers: 4,
    track: [[40, 40, 40, 0, 0], [25, 30, 25, 4, 0], [25, 40, 25, -4, 0], [40, 50, 40, 0, 14], [25, 30, 25, 5, -14], [40, 60, 40, 0, 0], [25, 35, 25, -5, 0], [25, 25, 25, 3, 0], [40, 50, 40, 0, 0]] },
  { id: 'mumbai', name: 'Mumbai', area: 'The sea-face drive', climate: 'coast', home: 'barsaat', sea: -1, lanes: 3, roadWidth: 2200, drink: 'chai', root: -2, lit: true,
    ground: '#8a8888', road: '#565a66', rumble: ['#dcd8cc', '#4a4e5a'], lane: '#efe6d2', water: ['#54707e', '#5c7988'], skyMix: ['#6a6f92', 0.15],
    back: [['skyline', { col: '#8494ac' }], ['skyline', { col: '#5f6c88', low: 1 }], ['lights', { col: '#4e5a72' }]],
    scenery: ['tower', 'deco', 'tower2', 'palm', 'billboard', 'deco', 'lamp'], gap: 3, decor: [['stall', 0.08, 1.25, 0.1], ['lamp', 0.12, 1.15, 0.05]], seaDecor: [['seawall', 1, 1.42, 0], ['palm', 0.12, 1.3, 0.04], ['lamp', 0.12, 1.12, 0.03]], across: [['flyover', 190]],
    traffic: [['taxi', 18], ['bus', 9], ['car', 14], ['scooter', 10], ['bike', 12], ['auto', 6]], peds: [['ped', 22]], animals: [['cow', 1]], breakers: 2, taxi: ['#1a1a1a', '#f2d000'],
    track: [[50, 60, 50, 0, 0], [60, 120, 60, 2, 0], [50, 50, 50, 0, 22], [50, 50, 50, 0, -22], [50, 90, 50, 2, 0], [40, 40, 40, -3, 0], [50, 70, 50, 0, 0], [40, 50, 40, 3, 0]] },
  { id: 'punjab', name: 'Punjab', area: 'Mustard fields', climate: 'plains', home: 'basant', lanes: 1, roadWidth: 1450, drink: 'lassi', root: 5,
    ground: '#a4c058', road: '#8a8078', rumble: ['#c8b488', '#a88c60'], lane: null, skyMix: ['#ffe6a8', 0.1],
    back: [['hills', { col: '#a9c3a4', low: 1 }], ['fields', { col: '#a6c15c', mark: 'domes' }], ['village', { col: '#8db159' }]],
    scenery: ['mustard', 'tree', 'mustard', 'hut2', 'mustard', 'haystack', 'tubewell'], gap: 2, decor: [['tree', 0.16, 1.8, 1.2], ['cattle', 0.08, 1.6, 0.8], ['dhaba', 0.04, 1.6, 0.2]], across: [],
    traffic: [['tractor', 9], ['cart', 4], ['bike', 8], ['cycle', 7], ['scooter', 6], ['car', 3], ['truck', 2]], peds: [['ped', 8], ['goat', 8]], animals: [['cow', 8]], breakers: 2,
    track: [[40, 50, 40, 0, 0], [30, 30, 30, 0, 12], [30, 30, 30, 2, -12], [40, 60, 40, -3, 0], [30, 30, 30, 0, 16], [30, 30, 30, 3, -16], [40, 70, 40, 0, 0], [30, 40, 30, -4, 0], [40, 40, 40, 2, 0]] },
  { id: 'kolkata', name: 'Kolkata', area: 'Puja evening', climate: 'plains', home: 'sharad', lanes: 2, roadWidth: 1900, drink: 'chai', root: 4, lit: true,
    ground: '#9a8a78', road: '#605c62', rumble: ['#efe2c8', '#b84a3c'], lane: '#efe6d2', skyMix: ['#8a4a78', 0.34],
    back: [['roofs', { cols: ['#a08090', '#8c7488', '#b09094'], lit: 1, mark: 'bridge' }], ['roofs', { cols: ['#c08a70', '#a87468', '#cda07c', '#8f7a80'], lit: 1 }], ['lights', { col: '#5c4a5c' }]],
    scenery: ['oldhouse', 'shop', 'pandal', 'oldhouse', 'tree', 'shop2', 'lamp'], gap: 2, decor: [['stall', 0.12, 1.27, 0.1], ['kash', 0.1, 1.35, 0.3], ['sign', 0.05, 1.22, 0.1]], across: [['mlights', 45]],
    traffic: [['taxi', 18], ['bus', 8], ['rickshaw', 10], ['car', 7], ['cycle', 7], ['bike', 7], ['auto', 6]], peds: [['ped', 30]], animals: [['cow', 4]], breakers: 4, taxi: ['#f2b81e', '#f2b81e'],
    track: [[40, 40, 40, 0, 0], [25, 35, 25, -4, 0], [40, 40, 40, 0, 18], [40, 40, 40, 0, -18], [25, 30, 25, 5, 0], [25, 30, 25, -3, 0], [40, 60, 40, 0, 0], [25, 35, 25, 5, 0], [40, 50, 40, -2, 0]] },
  { id: 'varkala', name: 'Varkala', area: 'Kerala cliffs', climate: 'coast', home: 'barsaat', sea: -1, lanes: 2, roadWidth: 1600, drink: 'nariyal', root: -3,
    ground: '#5f9a4c', road: '#6c6664', rumble: ['#e8dcc4', '#a8503c'], lane: '#f0e6d0', water: ['#3f7f88', '#478a92'], skyMix: ['#5a8a80', 0.12],
    back: [['sea', { boats: 3 }], ['cliffs', { col: '#b86a48', top: '#4f8a48' }], ['palms', { col: '#4f8a44', thick: 1 }]],
    scenery: ['palm', 'palm', 'keralahouse', 'palm', 'banana', 'palm'], gap: 2, decor: [['banana', 0.2, 1.4, 0.9], ['stall', 0.05, 1.3, 0.1]], seaDecor: [['palm', 0.22, 1.35, 0.2], ['guard', 0.4, 1.12, 0], ['boat', 0.05, 2.8, 1.6]], across: [],
    traffic: [['auto', 8], ['bus', 4], ['scooter', 7], ['bike', 7], ['car', 5], ['cycle', 3]], peds: [['ped', 9], ['goat', 4]], animals: [['cow', 4]], breakers: 2,
    track: [[40, 40, 40, 0, 0], [25, 35, 25, 4, 18], [25, 30, 25, -5, 14], [30, 30, 30, 3, -20], [40, 50, 40, 0, 0], [25, 30, 25, 5, 16], [25, 35, 25, -4, -28], [40, 50, 40, 0, 0], [25, 35, 25, -4, 0]] },
  { id: 'delhi', name: 'Delhi', area: 'The grand avenue', climate: 'plains', home: 'sard', lanes: 3, roadWidth: 2300, drink: 'chai', root: 0,
    ground: '#8fa868', road: '#66666c', rumble: ['#eeeae0', '#b4483c'], lane: '#f4eede', skyMix: ['#e0b890', 0.12],
    back: [['roofs', { cols: ['#b8b0a8', '#c4b8a8', '#a8a4a4'], mark: 'domes' }], ['bushes', { col: '#7f9a68', tall: 1, mark: 'arch' }], ['bushes', { col: '#6f8e58' }]],
    scenery: ['tree', 'tree', 'bungalow', 'lamp', 'tree', 'sandwall', 'billboard'], gap: 3, decor: [['stall', 0.06, 1.25, 0.1], ['lamp', 0.1, 1.15, 0.04]], across: [['flyover', 230]],
    traffic: [['car', 22], ['bus', 9], ['auto', 13], ['taxi', 9], ['bike', 14], ['scooter', 9], ['rickshaw', 4], ['truck', 5]], peds: [['ped', 20]], animals: [['cow', 5]], breakers: 3, taxi: ['#2a6a3a', '#f2d000'],
    track: [[60, 100, 60, 0, 0], [40, 60, 40, 3, 0], [50, 50, 50, 0, 24], [50, 50, 50, 0, -24], [40, 70, 40, -3, 0], [50, 80, 50, 0, 0], [40, 40, 40, 4, 0], [40, 40, 40, -4, 0], [40, 50, 40, 3, 0]] },
  { id: 'dhanushkodi', name: 'Dhanushkodi', area: "The land's end road", climate: 'coast', home: 'garmi', sea: 2, lanes: 2, roadWidth: 1500, drink: 'nariyal', root: -5,
    ground: '#ecd8a4', road: '#7e7a76', rumble: ['#f6eeda', '#e8c878'], lane: '#f6eeda', water: ['#2f9fc0', '#3aaac8'], skyMix: ['#a0e0e8', 0.12],
    back: [['sea', { boats: 4 }], ['dunes', { col: '#ecd49a', mark: 'ruins' }], ['dunes', { col: '#f2e0b0', low: 1 }]],
    scenery: ['ruin', 'thatch', 'signboard', 'kash', 'thatch', 'kash'], gap: 5, decor: [['boat', 0.06, 1.35, 0.1]], seaDecor: [['boat', 0.08, 2.4, 1.8], ['seawall', 0.5, 1.5, 0]], across: [],
    traffic: [['jeep', 8], ['bus', 5], ['bike', 8], ['car', 6], ['auto', 5], ['scooter', 5]], peds: [['ped', 10], ['goat', 7]], animals: [['cow', 2]], breakers: 1,
    track: [[60, 120, 60, 0, 0], [50, 70, 50, 2, 0], [50, 80, 50, 0, 6], [50, 70, 50, -3, -6], [60, 100, 60, 0, 0], [40, 50, 40, 4, 0], [50, 60, 50, -2, 0]] },
  { id: 'darjeeling', name: 'Darjeeling', area: 'Eastern Himalaya · tea hills', climate: 'hills', home: 'basant', lanes: 2, roadWidth: 1500, drink: 'chai', root: 3,
    ground: '#86b05e', road: '#69656e', rumble: ['#f0d36e', '#4a3f46'], lane: '#f6efdc', skyMix: ['#f0b8c8', 0.14],
    back: [['peaks', { col: '#a5b0d1', big: 1 }], ['forest', { col: '#7f9db4' }], ['tea', { col: '#6e9d55' }]],
    scenery: ['tea', 'pine', 'tea', 'rhodo', 'hillhouse', 'tea', 'pine'], gap: 2, decor: [['tea', 0.4, 1.6, 1.4], ['flags', 0.1, 1.3, 0.3], ['milestone', 0.03, 1.2, 0], ['dhaba', 0.04, 1.5, 0.2]], across: [],
    traffic: [['jeep', 12], ['truck', 5], ['bus', 4], ['bike', 7], ['car', 5]], peds: [['ped', 12], ['goat', 5]], animals: [['cow', 3]], breakers: 1,
    track: [[40, 40, 40, 0, 0], [25, 30, 25, 5, 35], [20, 30, 20, -6, 28], [20, 30, 20, 6, 24], [30, 40, 30, 0, 12], [20, 30, 20, -6, -24], [20, 35, 20, 6, -36], [25, 30, 25, -5, -26], [40, 40, 40, 2, -13]] },
  { id: 'kashmir', name: 'Kashmir', area: 'Western Himalaya · chinar valley', climate: 'hills', home: 'sharad', lanes: 2, roadWidth: 1650, drink: 'kahwa', root: 5, sea: -1, lake: true,
    ground: '#a8a858', road: '#6e6868', rumble: ['#efe4cc', '#8a5a3c'], lane: '#f6efdc', water: ['#5f93b0', '#699dba'], skyMix: ['#c8d8f0', 0.12],
    back: [['peaks', { col: '#9aaccc' }], ['forest', { col: '#8a9a78' }], ['chinars', { col: '#b89048' }]],
    scenery: ['chinar', 'poplar', 'chinar', 'hillhouse', 'poplar', 'stonewall'], gap: 2, decor: [['stall', 0.05, 1.3, 0.1], ['cattle', 0.05, 1.6, 0.6]], seaDecor: [['houseboat', 0.07, 2.2, 0.8], ['shikara', 0.08, 1.9, 1.4], ['poplar', 0.14, 1.35, 0.1]], across: [],
    traffic: [['jeep', 8], ['car', 9], ['bus', 5], ['truck', 6], ['bike', 6], ['auto', 5]], peds: [['ped', 12], ['goat', 14]], animals: [['cow', 4]], breakers: 2,
    track: [[40, 60, 40, 0, 0], [40, 60, 40, 3, 0], [25, 30, 25, -5, 20], [25, 30, 25, 5, 16], [30, 40, 30, -3, -36], [40, 70, 40, 0, 0], [25, 40, 25, 5, 10], [25, 35, 25, -5, -10], [40, 50, 40, 3, 0]] },
  { id: 'manali', name: 'Manali', area: 'Himachal · deodar slopes', climate: 'hills', home: 'sard', lanes: 2, roadWidth: 1500, drink: 'kahwa', root: 1,
    ground: '#7fa862', road: '#707078', rumble: ['#f0d36e', '#3f4450'], lane: '#f6efdc', skyMix: ['#b8c8e8', 0.14],
    back: [['peaks', { col: '#9fb0cc', big: 1 }], ['forest', { col: '#6f8f9a' }], ['forest', { col: '#4f7a5c', near: 1 }]],
    scenery: ['pine', 'pine', 'hillhouse', 'pine', 'rock', 'pine', 'guard'], gap: 2, decor: [['pine', 0.3, 1.8, 1.4], ['dhaba', 0.05, 1.5, 0.2], ['flags', 0.04, 1.3, 0.3]], across: [],
    traffic: [['jeep', 10], ['truck', 9], ['bus', 5], ['car', 7], ['bike', 4]], peds: [['ped', 9], ['goat', 9]], animals: [['yak', 5]], breakers: 1,
    track: [[40, 40, 40, 0, 0], [25, 30, 25, 4, 36], [20, 30, 20, -6, 28], [30, 40, 30, 3, 20], [30, 40, 30, 0, 10], [20, 30, 20, 6, -22], [20, 35, 20, -6, -32], [25, 30, 25, 4, -28], [40, 50, 40, -2, -12]] },
  { id: 'ladakh', name: 'Ladakh', area: 'Trans-Himalaya · the high pass', climate: 'hills', home: 'garmi', dry: true, lanes: 2, roadWidth: 1450, drink: 'kahwa', root: -1, patch: 'gravel',
    ground: '#c8a884', road: '#6a6468', rumble: ['#f0d36e', '#4a3f46'], lane: '#f6efdc', skyMix: ['#2a62b0', 0.45],
    back: [['peaks', { col: '#b0a0a8', big: 1 }], ['bare', { col: '#b88c6c', mark: 'gompa' }], ['bare', { col: '#cca880', near: 1 }]],
    scenery: ['rock', 'chorten', 'rock', 'stonewall', 'milestone', 'rock'], gap: 4, decor: [['flags', 0.16, 1.3, 0.3], ['chorten', 0.06, 1.6, 0.8], ['tent', 0.05, 1.7, 0.6], ['rock', 0.1, 2, 1.4]], across: [],
    traffic: [['truck', 13], ['jeep', 10], ['bike', 8], ['bus', 3]], peds: [['ped', 5], ['goat', 12]], animals: [['yak', 9]], breakers: 0,
    track: [[40, 50, 40, 0, 0], [25, 30, 25, 5, 45], [20, 30, 20, -7, 35], [20, 30, 20, 7, 32], [30, 40, 30, -3, 24], [40, 50, 40, 0, 0], [20, 30, 20, 7, -34], [20, 35, 20, -7, -44], [25, 30, 25, 5, -36], [40, 40, 40, -2, -22]] },
];
const PID = Object.fromEntries(PLACES.map((p, i) => [p.id, i]));
// a place in a season: one flat look, used by both the painting and the rules
function seasonAt(place, sid) {
  const S = Object.assign({}, SEASONS[sid], { id: sid });
  if (sid === 'sard') Object.assign(S, WINTER[place.climate]);
  if (sid === 'garmi' && place.climate === 'hills') Object.assign(S, { sky: ['#5fa0dc', '#a4d0ee', '#f2e2c0', '#f8ead0'], tint: ['#a8c068', 0.12], fog: '#f0e8d8', dens: 4, weather: 'mote', patch: 'gravel', gust: null, bloom: null });
  if (sid !== 'sard' && place.climate === 'coast' && !S.gust) S.gust = 'Sea wind';
  if (place.dry && sid !== 'sard') { S.tint = ['#c8a884', 0.5]; S.patch = sid === 'barsaat' ? 'puddle' : 'gravel'; S.gust = 'Pass wind'; S.bloom = null; S.patchRate = 1.3; }
  if (place.climate === 'coast' && sid === 'sard') { S.patch = 'sand'; S.patchRate = 0.7; S.gust = null; }
  return S;
}
