// PROTOTYPE - NOT FOR PRODUCTION
// Every number worth tuning. The game reads .value live.
const n=(value,min,max,step)=>({value,min,max,step})
window.CONFIG={
 seed:n(2027,1,9999,1),
 length:n(1000,400,2000,50),          // metres from start to finish
 beatStart:n(.88,.6,1.3,.01),         // seconds between drum beats at the start
 beatEnd:n(.66,.45,1,.01),            // and in the last stretch
 perfect:n(.085,.03,.2,.005),         // seconds either side of the beat
 good:n(.17,.08,.3,.005),
 stroke:n(1.3,.6,2.5,.05),            // push of a perfect stroke, metres a second
 drag:n(.012,.004,.03,.001),
 turn:n(.27,.1,.6,.01),               // how fast a boat turns, radians a second
 cheerBeats:n(8,3,16,1), cheerPush:n(1.24,1,1.6,.01),
 // Easy rowing: a slower drum, wider timing, gentler mistakes, and holding the button rows by itself
 easyPerfect:n(.13,.05,.2,.005), easyGood:n(.28,.1,.32,.005), easyBeat:n(1.15,1,1.4,.01),
 easyHold:n(.74,.4,1,.01),           // push of a stroke rowed by holding
 easyLearn:n(.07,0,.12,.005),         // most seconds the drum shifts towards a player who is always late or early
 points1:n(10,1,20,1), points2:n(7,0,20,1), points3:n(5,0,20,1), points4:n(3,0,20,1), // championship
 weed:n(.55,.2,1,.05),                // speed kept in water hyacinth
}
