// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does a once-a-day six-ball chase make people play, finish and share it?
// Date: 2026-12-11
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // practice overs and ?seed= use this; the daily over is seeded from the date
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // the chase
  target_min: { value: 14, min: 6, max: 30, step: 1 },        // runs, easiest daily target
  target_max: { value: 22, min: 6, max: 36, step: 1 },        // runs, hardest daily target
  wickets: { value: 2, min: 1, max: 5, step: 1 },             // wickets that end the chase (a super over has 2)

  // the delivery
  runup_time: { value: 1.25, min: 0.5, max: 3, step: 0.05 },  // s, bowler's run-up before release
  delivery_time: { value: 1.12, min: 0.6, max: 1.6, step: 0.05 }, // x, scales every ball's flight time
  first_ball_slow: { value: 1.2, min: 1, max: 2, step: 0.05 },  // x, the teaching first ball is this much slower
  between_balls: { value: 1.7, min: 0.6, max: 4, step: 0.1 }, // s, result shown before the next run-up

  // timing windows: seconds away from the perfect moment
  win_perfect: { value: 0.06, min: 0.01, max: 0.15, step: 0.005 },
  win_good: { value: 0.13, min: 0.03, max: 0.25, step: 0.005 },
  win_edge: { value: 0.2, min: 0.05, max: 0.35, step: 0.005 },
  like_bonus: { value: 1.3, min: 1, max: 2, step: 0.05 },      // x, timing windows grow when the shot suits the ball
  input_grace: { value: 0.1, min: 0, max: 0.25, step: 0.01 },   // s, a swipe has this long to show it goes up
  angle_spread: { value: 72, min: 20, max: 110, step: 1 },      // degrees, how far early/late timing sends the ball

  // the shot
  drive_perfect: { value: 33, min: 10, max: 50, step: 0.5 },    // m/s along the ground
  drive_good: { value: 25, min: 8, max: 45, step: 0.5 },
  drive_edge: { value: 13, min: 4, max: 30, step: 0.5 },
  loft_perfect: { value: 30, min: 15, max: 45, step: 0.5 },     // m/s in the air
  loft_good: { value: 26, min: 12, max: 40, step: 0.5 },
  loft_edge: { value: 17, min: 8, max: 30, step: 0.5 },
  loft_angle: { value: 35, min: 15, max: 60, step: 1 },         // degrees, launch angle of a clean loft
  gravity: { value: 9.8, min: 4, max: 20, step: 0.1 },          // m/s^2
  roll_decel: { value: 5.5, min: 1, max: 15, step: 0.25 },      // m/s^2, grass slowing a rolling ball
  boundary: { value: 65, min: 40, max: 90, step: 1 },           // m, rope radius from the ground's centre

  // the field
  fielder_speed: { value: 6.8, min: 3, max: 12, step: 0.1 },    // m/s
  fielder_react: { value: 0.35, min: 0, max: 1, step: 0.05 },   // s before a fielder moves
  catch_reach: { value: 1.6, min: 0.5, max: 4, step: 0.1 },     // m a fielder can reach for a catch
  field_reach: { value: 1.3, min: 0.5, max: 4, step: 0.1 },     // m a fielder can reach to stop a ball
  chase_radius: { value: 38, min: 10, max: 80, step: 1 },       // m, fielders this near the ball chase it
  run1_dist: { value: 15, min: 5, max: 40, step: 1 },           // m, fielded beyond this is 1 run
  run2_dist: { value: 34, min: 10, max: 60, step: 1 },          // m, beyond this 2 runs
  run3_dist: { value: 52, min: 20, max: 80, step: 1 },          // m, beyond this 3 runs

  // camera and feel
  cam_follow: { value: 3.2, min: 0.5, max: 10, step: 0.1 },     // how fast the camera chases the ball (1/s)
  cam_lift: { value: 0.55, min: 0, max: 1.5, step: 0.05 },      // how high the camera rises with a lofted ball
  music_volume: { value: 0.35, min: 0, max: 1, step: 0.05 },    // crowd and dhol under the effects
};
