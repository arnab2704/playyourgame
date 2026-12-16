// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does the food you carry change how you ride enough to make choosing and delivering each order a fresh decision?
// Date: 2026-12-16
// What you carry, who you carry it to, and the eight cities with three shifts each.
(function () {
'use strict';
// cool: points lost a second; spill: from hard turns; jolt: lost on a pothole; hot, rain, cold: how the weather changes cool
const ITEMS = {
  thali:   { name: 'Thali',         pay: 70,  cool: 0.6, spill: 0.35, jolt: 5,  rain: 1.2, hot: 1,   cold: 1.5, slots: 1, rule: 'Steady food. Forgives a bump or two.', worry: 'cools' },
  chai:    { name: 'Kulhad chai',   pay: 65,  cool: 0.8, spill: 1.5,  jolt: 8,  rain: 1.3, hot: 0.8, cold: 1.5, slots: 1, rule: 'Spills when you turn hard. Go gently.', worry: 'spills' },
  biryani: { name: 'Biryani',       pay: 100, cool: 2.1, spill: 0.1,  jolt: 3,  rain: 1.4, hot: 0.8, cold: 1.35, slots: 1, rule: 'Goes cold fast. Bumps are fine, so fly.', worry: 'cools' },
  kulfi:   { name: 'Matka kulfi',   pay: 85,  cool: 1.6, spill: 0.2,  jolt: 4,  rain: 0.8, hot: 1.7, cold: 0.2, slots: 1, rule: 'Melts, much faster in the heat.', worry: 'melts' },
  cake:    { name: 'Birthday cake', pay: 150, cool: 0.1, spill: 0.6,  jolt: 19, rain: 1,   hot: 3,   cold: 0.5, slots: 1, rule: 'Potholes ruin it. Slow down for bumps.', worry: 'breaks' },
  degh:    { name: 'Daawat degh',   pay: 260, cool: 0.5, spill: 0.4,  jolt: 4,  rain: 1.2, hot: 1,   cold: 1.4, slots: 2, rule: 'Fills the whole box and slows you down.', worry: 'cools', heavy: 0.8 },
};
const PEOPLE = {
  dadi:    { name: 'Dadi ji',        time: 1.3,  tip: 45,  rule: 'Patient. Good food earns you extra shift time.', good: 'Bless you, dear!', bad: 'It is cold, dear...' },
  office:  { name: 'Office babu',    time: 0.85, tip: 65,  rule: 'In a hurry. Tips for every second you save.', good: 'Superb! Meeting saved.', bad: 'My break is over!' },
  student: { name: 'Hostel student', time: 1.4,  tip: 15,  rule: 'Small tip, but never minds cold food.', good: 'You are a legend!', bad: 'That will do.' },
  uncle:   { name: 'Phone uncle',    time: 1.15, tip: 60,  rule: 'Gives the wrong address, then calls you.', good: 'Yes, yes, this is the place!', bad: 'Who takes this long?' },
  parent:  { name: 'New parent',     time: 1.1,  tip: 100, rule: 'Baby is asleep. No horn near the door.', good: 'Shhh... thank you!', bad: 'You woke the baby!' },
  shaadi:  { name: 'Wedding aunty',   time: 1.3,  tip: 120, rule: 'Feeds the whole wedding party. Pays the most.', good: 'Wonderful! The wedding party is happy.', bad: 'What will the guests say?' },
  doctor:  { name: 'Doctor',         time: 0.72, tip: 120, rule: 'Between two patients. Very little time.', good: 'Perfect timing!', bad: 'I have to go, sorry.' },
  walker:  { name: 'Morning walker',   time: 1.2,  tip: 60,  rule: 'Never stops walking. Meet them on the road.', good: 'Ha! You kept up.', bad: 'I did two rounds waiting!' },
};
const SKY = { // name, and what it does
  clear: ['Clear', 'Dry roads, good grip'], heat: ['Heat', 'Kulfi and cake melt faster'], rain: ['Rain', 'Slippery roads, food cools faster'],
  storm: ['Heavy rain', 'Slippery, with flooded roads'], fog: ['Fog', 'You see only what is near'], dust: ['Dust storm', 'Gusts push you, dust hides the road'], snow: ['Snow', 'Snow, black ice, food cools fast'],
};
// haz: hole potholes, breaker speed breakers, flood, dig dug-up roads, jam, market, sand, ice, cow
const CITIES = [
  { id: 'indore', name: 'Indore', hi: 'इंदौर', land: 'rajwada', tag: 'Where the first order comes in', cells: [6, 4], mainX: [3], mainY: [2], galX: [], galY: [], cars: ['auto', 'car', 'bike', 'car', 'bus'],
    walls: ['#e9b872', '#f0cf9a', '#d98f6a', '#8fb8a8', '#e8dcc0', '#c9785a'], roofs: ['#b9a48c', '#c8b59b', '#a58f7c'], trim: '#7a3f2c', ground: '#cdb48a', grass: '#8fa860', road: '#746c70', path: '#cbb79a', style: 'arch', tree: '#6f9448', sky: ['#f6c98a', '#f9e6bd'],
    shifts: [
      { name: 'Lunch rush', time: 110, target: 450, sky: 'clear', items: ['thali'], people: ['dadi', 'office', 'student'], haz: { hole: 4 }, cars: 14, police: 0, tip: 'Collect from the kitchen, then follow the line to the door.' },
      { name: 'Chai time', time: 120, target: 550, sky: 'clear', items: ['thali', 'chai', 'chai'], people: ['dadi', 'office', 'student'], haz: { hole: 8, breaker: 4, cow: 2 }, cars: 18, police: 1, tip: 'Chai spills on hard turns. Police watch one signal.' },
      { name: 'Sarafa nights', time: 120, target: 650, sky: 'clear', night: 1, items: ['thali', 'chai', 'biryani'], people: ['dadi', 'office', 'student', 'walker'], haz: { hole: 10, breaker: 4, market: 1, cow: 3 }, cars: 20, police: 1, tip: 'The box holds two orders. Pair kitchens that are close.' }] },
  { id: 'jaipur', name: 'Jaipur', hi: 'जयपुर', land: 'hawa', tag: 'Pink walls, hot wind, melting kulfi', cells: [6, 4], mainX: [2, 5], mainY: [2], galX: [4], galY: [], cars: ['auto', 'car', 'bike', 'camel', 'bus'],
    walls: ['#dd8a72', '#e59f84', '#d27a63', '#e8b193', '#cf8468'], roofs: ['#c98e74', '#d7a084', '#bd8068'], trim: '#fff0dc', ground: '#dcb98a', grass: '#a9a35c', road: '#84736c', path: '#dcbd98', style: 'arch', tree: '#8a9a48', sky: ['#f0a070', '#fbdcae'],
    shifts: [
      { name: 'Afternoon sun', time: 120, target: 600, sky: 'heat', items: ['kulfi', 'thali', 'kulfi'], people: ['dadi', 'student', 'office'], haz: { hole: 8, sand: 5, breaker: 3 }, cars: 18, police: 1, tip: 'Kulfi melts in this sun. Take the short way.' },
      { name: 'Bazaar rush', time: 125, target: 680, sky: 'heat', items: ['kulfi', 'chai', 'thali', 'biryani'], people: ['dadi', 'uncle', 'office', 'walker'], haz: { hole: 8, sand: 5, market: 2, cow: 3 }, cars: 20, police: 1, tip: 'Phone uncle will change his address on the way.' },
      { name: 'Dust storm!', time: 125, target: 740, sky: 'dust', items: ['kulfi', 'biryani', 'chai'], people: ['dadi', 'uncle', 'student', 'office'], haz: { hole: 10, sand: 9, market: 1, dig: 1 }, cars: 18, police: 1, tip: 'The wind shows its direction before it pushes.' }] },
  { id: 'bengaluru', name: 'Bengaluru', hi: 'ಬೆಂಗಳೂರು', land: 'soudha', tag: 'Garden city, parking-lot roads', cells: [7, 4], mainX: [2, 5], mainY: [2], galX: [], galY: [], cars: ['auto', 'car', 'car', 'bike', 'bus', 'car'],
    walls: ['#d8d3c6', '#b8c6c9', '#e6c8a0', '#9fb59a', '#c9a58c', '#e9e2d2'], roofs: ['#a3a09a', '#b4b0a8', '#8f9ba0'], trim: '#51606b', ground: '#b98f6c', grass: '#6f9c53', road: '#6a686f', path: '#bcb3a6', style: 'grid', tree: '#4f8a45', sky: ['#9cc4c4', '#e9efd6'],
    shifts: [
      { name: 'Cubicle lunch', time: 125, target: 720, sky: 'clear', items: ['thali', 'biryani', 'cake'], people: ['office', 'office', 'student', 'dadi'], haz: { hole: 10, jam: 2, breaker: 5 }, cars: 24, police: 1, tip: 'A scooter fits down the middle of a jam.' },
      { name: 'Silk Board evening', time: 130, target: 780, sky: 'rain', items: ['cake', 'biryani', 'chai', 'thali'], people: ['office', 'uncle', 'student', 'parent'], haz: { hole: 12, jam: 3, dig: 1, breaker: 4 }, cars: 24, police: 1, tip: 'New parent: no horn near their door.' },
      { name: 'Birthday night', time: 130, target: 860, sky: 'rain', night: 1, items: ['cake', 'cake', 'biryani', 'kulfi'], people: ['parent', 'student', 'office', 'dadi'], haz: { hole: 16, jam: 2, dig: 2, breaker: 5 }, cars: 20, police: 2, tip: 'Cake hates potholes. Slow down or go around.' }] },
  { id: 'varanasi', name: 'Varanasi', hi: 'वाराणसी', land: 'ghat', tag: 'Lanes older than the map', water: 'bottom', cells: [7, 5], mainX: [3], mainY: [2], galX: [1, 5], galY: [1, 4], cars: ['auto', 'rickshaw', 'bike', 'rickshaw', 'car'],
    walls: ['#e0a458', '#d9744f', '#e8c98c', '#b9705a', '#8da6a8', '#e7b7a0'], roofs: ['#b6977a', '#a7876f', '#c2a688'], trim: '#8a2f2a', ground: '#c9a87c', grass: '#93a05c', road: '#7c7270', path: '#c9ae8c', style: 'arch', tree: '#6d8f4a', sky: ['#e88e5c', '#f8d9a8'],
    shifts: [
      { name: 'Banaras morning', time: 130, target: 680, sky: 'fog', items: ['chai', 'thali', 'chai'], people: ['dadi', 'walker', 'walker', 'student'], haz: { hole: 10, cow: 7, market: 1 }, cars: 18, police: 1, tip: 'Cars and the police jeep cannot enter the narrow lanes.' },
      { name: 'Lane by lane', time: 130, target: 780, sky: 'clear', items: ['chai', 'kulfi', 'thali', 'biryani'], people: ['dadi', 'uncle', 'walker', 'student'], haz: { hole: 12, cow: 9, market: 2, dig: 1 }, cars: 20, police: 2, tip: 'The horn clears people. It does nothing to cows.' },
      { name: 'Aarti crowd', time: 130, target: 880, sky: 'clear', night: 1, items: ['thali', 'chai', 'degh', 'kulfi'], people: ['dadi', 'shaadi', 'uncle', 'walker'], haz: { hole: 12, cow: 7, market: 3 }, cars: 18, police: 2, tip: 'The daawat degh slows you, but pays the most.' }] },
  { id: 'mumbai', name: 'Mumbai', hi: 'मुंबई', land: 'gateway', tag: 'Monsoon, and the tide is in', water: 'left', cells: [7, 5], mainX: [3, 6], mainY: [1, 4], galX: [2], galY: [], rail: 5, cars: ['blacktaxi', 'auto', 'car', 'bus', 'bike'],
    walls: ['#c9c2b0', '#a9bcc0', '#d9b48a', '#b88a78', '#8fa39a', '#dccbb0'], roofs: ['#8d9296', '#9ba0a0', '#7f8a94'], trim: '#3f5566', ground: '#a89274', grass: '#66924f', road: '#5d6068', path: '#aea899', style: 'grid', tree: '#4a8550', tarp: 1, sky: ['#7f9aa8', '#cfdcd6'],
    shifts: [
      { name: 'Dabba hour', time: 130, target: 740, sky: 'rain', items: ['thali', 'thali', 'biryani', 'chai'], people: ['office', 'office', 'dadi', 'uncle'], haz: { hole: 12, flood: 2, jam: 1 }, cars: 24, police: 1, tip: 'Watch the railway gates. Trains do not wait.' },
      { name: 'High tide', time: 135, target: 760, sky: 'storm', items: ['biryani', 'chai', 'thali', 'cake'], people: ['office', 'parent', 'uncle', 'student'], haz: { hole: 14, flood: 5, jam: 1 }, cars: 20, police: 1, tip: 'Flooded roads halve your speed. Go around.' },
      { name: 'Wedding in the rain', time: 135, target: 860, sky: 'storm', night: 1, items: ['degh', 'biryani', 'cake', 'chai'], people: ['shaadi', 'uncle', 'parent', 'doctor'], haz: { hole: 14, flood: 5, dig: 1, jam: 1 }, cars: 18, police: 2, tip: 'Deliver to the doctor first.' }] },
  { id: 'kolkata', name: 'Kolkata', hi: 'কলকাতা', land: 'victoria', tag: 'Trams, yellow taxis and pujo lights', water: 'left', cells: [7, 5], mainX: [2, 5], mainY: [3], galX: [4], galY: [1], cars: ['taxi', 'tram', 'taxi', 'rickshaw', 'car', 'bike'],
    walls: ['#d8a24e', '#c4563f', '#e6cf9a', '#b6463c', '#d9c3a0', '#9aa58a'], roofs: ['#a8927a', '#b79f86', '#96806e'], trim: '#2f6b4e', ground: '#b59a72', grass: '#6d9a55', road: '#67646a', path: '#b9aa92', style: 'shutter', tree: '#55894a', sky: ['#c9a878', '#f3e2bb'],
    shifts: [
      { name: 'Para lunch', time: 130, target: 780, sky: 'heat', items: ['thali', 'kulfi', 'biryani', 'biryani'], people: ['dadi', 'uncle', 'student', 'office'], haz: { hole: 10, market: 2, breaker: 4 }, cars: 24, police: 1, tip: 'Trams are long and slow. Pass when the road opens.' },
      { name: 'Summer storm', time: 135, target: 800, sky: 'storm', items: ['biryani', 'chai', 'cake', 'thali'], people: ['doctor', 'uncle', 'parent', 'dadi'], haz: { hole: 12, flood: 4, market: 1, dig: 1 }, cars: 20, police: 2, tip: 'Brake before the corner, not in it.' },
      { name: 'Pujo night', time: 135, target: 920, sky: 'clear', night: 1, items: ['degh', 'cake', 'biryani', 'kulfi'], people: ['shaadi', 'dadi', 'walker', 'student'], haz: { hole: 10, market: 4, jam: 2 }, cars: 20, police: 2, tip: 'Crowds fill the markets tonight. Horn early.' }] },
  { id: 'delhi', name: 'Delhi', hi: 'दिल्ली', land: 'indiagate', tag: 'Wide roads, thick fog, more police', cells: [8, 5], mainX: [2, 4, 6], mainY: [1, 3], galX: [7], galY: [], rail: 5, cars: ['car', 'auto', 'bus', 'car', 'bike', 'truck'],
    walls: ['#d9b894', '#c98a70', '#e6dac4', '#b7736a', '#cfc6b4', '#d9a06a'], roofs: ['#a99c8e', '#b8ab9a', '#998a80'], trim: '#6d2f2a', ground: '#bfa27c', grass: '#86a058', road: '#68666c', path: '#c2b39c', style: 'grid', tree: '#66894c', sky: ['#c8b8a8', '#efe4d0'],
    shifts: [
      { name: 'Cold morning', time: 135, target: 780, sky: 'fog', items: ['chai', 'thali', 'chai', 'biryani'], people: ['walker', 'office', 'dadi', 'doctor'], haz: { hole: 10, jam: 1, breaker: 5 }, cars: 28, police: 2, tip: 'The map still shows police through the fog.' },
      { name: 'VIP route', time: 135, target: 880, sky: 'clear', items: ['biryani', 'cake', 'thali', 'degh'], people: ['office', 'doctor', 'shaadi', 'uncle'], haz: { hole: 10, jam: 2, dig: 3 }, cars: 28, police: 4, tip: 'Four police posts. Lose a chase in a narrow lane.' },
      { name: 'Wedding season', time: 140, target: 1020, sky: 'fog', night: 1, items: ['degh', 'degh', 'biryani', 'cake'], people: ['shaadi', 'doctor', 'parent', 'uncle'], haz: { hole: 14, jam: 2, dig: 2, market: 1 }, cars: 26, police: 3, tip: 'Big pots pay more than small boxes.' }] },
  { id: 'shimla', name: 'Shimla', hi: 'शिमला', land: 'church', tag: 'Black ice and the last hot meal', cells: [6, 5], mainX: [], mainY: [2], galX: [1, 4], galY: [3], cars: ['car', 'jeep', 'bike', 'truck', 'car'],
    walls: ['#8fae9a', '#d9c08c', '#b9705a', '#a9b8c4', '#e2d6bc', '#7f9fa8'], roofs: ['#a8453a', '#3f7a62', '#b5583f', '#4b6f8c'], trim: '#f4ead4', ground: '#9aa088', grass: '#7f9a78', road: '#74757c', path: '#b6b0a6', style: 'slope', tree: '#3f6f55', pine: 1, snow: 1, sky: ['#9ab4c8', '#eef2ee'],
    shifts: [
      { name: 'First snow', time: 135, target: 680, sky: 'snow', items: ['chai', 'thali', 'biryani'], people: ['dadi', 'student', 'walker', 'office'], haz: { hole: 8, ice: 8 }, cars: 14, police: 1, tip: 'Pale blue ice has no grip. Cross it straight.' },
      { name: 'Mall Road', time: 140, target: 760, sky: 'snow', items: ['cake', 'chai', 'biryani', 'thali'], people: ['parent', 'uncle', 'doctor', 'dadi'], haz: { hole: 10, ice: 12, market: 2, dig: 1 }, cars: 16, police: 1, tip: 'Ease off before ice. You cannot turn on it.' },
      { name: 'Last hot meal', time: 145, target: 880, sky: 'snow', night: 1, items: ['degh', 'biryani', 'chai', 'cake'], people: ['shaadi', 'doctor', 'parent', 'uncle', 'dadi'], haz: { hole: 12, ice: 16, dig: 2, market: 1 }, cars: 16, police: 2, tip: 'Everything you have learned, in the dark, on ice.' }] },
];
window.DATA = { ITEMS, PEOPLE, SKY, CITIES };
})();
