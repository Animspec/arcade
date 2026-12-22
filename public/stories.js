export const stories = [
  {
    id: "bloom",
    game: true,
    title: "Rune Bloom",
    genre: "Turn-based RPG",
    track: "Dream Culture",
    isrc: "USUAN1300046",
    hook: "Mira must free a forest owl from a curse. The owl warns her before every attack.",
    lesson: "Let the player see the next hit",
    tech: "Plan a turn",
    beats: [
      [
        0,
        "Read the room",
        "Mira has 12 HP. The owl carries 20 curse points. A 3-point attack is coming.",
      ],
      [
        2,
        "Use Spark",
        "The curse falls to 16. Mira takes 3 damage. The next hit would cost 10 HP.",
      ],
      [
        5,
        "Guard the heavy hit",
        "A ring of light blocks all 10 points and charges Spark.",
      ],
      [
        8,
        "Answer with a stronger spell",
        "A charged Spark removes 8 curse points. Mira takes 3 damage.",
      ],
      [
        11,
        "Guard again",
        "The second heavy hit meets a shield. Mira is ready for the last turn.",
      ],
      [
        14,
        "Restore the guardian",
        "The last Spark lifts the curse. The owl changes color as the grove wakes up.",
      ],
    ],
    code: "const threat = a => a.turn % 2 ? 3 : 10",
    explain:
      "Odd turns bring a small hit. Even turns bring a heavy one. The game shows the threat before you move. The film chooses moves at fixed times. Both call the same choose function, so try the film’s moves yourself.",
    challenge:
      "Change the heavy hit from 10 to 6. Can you win using the herb instead of a second guard?",
  },
  {
    id: "relay",
    game: true,
    title: "Neon Relay",
    genre: "Racing",
    track: "Digital Lemonade",
    isrc: "USUAN1700010",
    hook: "Race the blackout. One car, three lanes and sixteen seconds to bring a coastal city back online.",
    lesson: "Make a flat road feel deep",
    tech: "Drive a Mode 7 road",
    beats: [
      [
        0,
        "Follow the sunset",
        "A courier heads toward the skyline. The first cell approaches in the left lane.",
      ],
      [
        2,
        "Build momentum",
        "The car catches a cell on the left, then crosses to the right for another.",
      ],
      [
        6,
        "Miss a turn",
        "The car stays on the right. The center cell slips past.",
      ],
      [
        8,
        "Recover",
        "The driver swings left, right and back to the center to reach five cells.",
      ],
      [
        14,
        "Go for a bonus",
        "The last cell is on the right. The driver catches it before time runs out.",
      ],
      [
        16,
        "Bring the lights back",
        "The city is online. The courier has delivered six of seven cells.",
      ],
    ],
    code: "const depth = height * 80 / (row - horizon)",
    explain:
      "The Pixel Sprite kit’s mode7 function samples a flat map one row at a time. The horizon is at row 60. With a 160-pixel screen, half its height is 80. Rows closer to the horizon sample farther down the road. The power cells use that same projection.",
    challenge:
      "Change the route array in relay.mjs. Use -1 for left, 0 for center and 1 for right. Can you make a slalom with no repeated lane?",
  },
  {
    id: "save",
    title: "The Last Save",
    genre: "Fantasy RPG",
    track: "Dream Culture",
    isrc: "USUAN1300046",
    hook: "A traveler learns who keeps the village alive between visits.",
    lesson: "Let one light tell the story",
    tech: "Freeze time",
    beats: [
      [
        0,
        "Cross the village",
        "A traveler in a red cloak carries a lantern toward the castle. The stars shimmer and fireflies drift across the road.",
      ],
      [4, "Ask a question", "The elder asks, “What happens when you log off?”"],
      [
        9,
        "Stop the clock",
        "The village loses its color. The fireflies hang in the air. Only the lantern still pulses.",
      ],
      [11, "Let the lantern answer", "“I stay awake for you.”"],
      [
        15,
        "Make a choice",
        "The traveler chooses to leave the light on. Three windows glow in reply.",
      ],
    ],
    code: "const clock = Math.min(t, 9)",
    explain:
      "The stars and fireflies use clock. At nine seconds it stops advancing. The lantern still uses t, so it breathes while the village sleeps. The fade takes two more seconds.",
    challenge:
      "Move the freeze to six seconds. Give one firefly its own clock. Who is awake now?",
  },
  {
    id: "round",
    title: "Final Round",
    genre: "Fighting",
    track: "Digital Lemonade",
    isrc: "USUAN1700010",
    hook: "Childhood friends Kai and Ren have a title to win and a promise to keep.",
    lesson: "Make the audience expect a hit",
    tech: "Stage a reversal",
    beats: [
      [
        0,
        "Establish a rhythm",
        "Kai and Ren trade three blows on a rooftop. Their health bars shrink as the timer counts down.",
      ],
      [
        6,
        "Break the pattern",
        "Kai asks, “Remember our first rule?” The next punch never comes.",
      ],
      [8, "Lower the guard", "First Kai, then Ren, drops a fist."],
      [
        10,
        "Remember the promise",
        "Ren replies, “We walk home together.” They step closer.",
      ],
      [
        14,
        "Change the meaning",
        "At zero, their gloves meet in a fist bump. The scoreboard calls it a draw.",
      ],
    ],
    code: "t > 14 ? 'touch' : t > 8 + side ? 'down' : …",
    explain:
      "The two fighters share one drawing function. The side value is 0 for Kai and 1 for Ren. That extra second makes Ren’s gesture feel like an answer. Watch the gap between the gloves as the clock runs down.",
    challenge:
      "Reverse who lowers a fist first. Replace the last line with a memory only these two would share.",
  },
  {
    id: "home",
    title: "Four Shades of Home",
    genre: "Adventure",
    track: "Fluidscape",
    isrc: "USUAN1100393",
    hook: "A little robot follows a faint signal through an overgrown factory.",
    lesson: "Tell a story without dialogue",
    tech: "Echo a shape",
    beats: [
      [
        0,
        "Search",
        "A small robot walks beneath vines and power lines. Everything is drawn in four shades of green.",
      ],
      [
        6,
        "Listen",
        "The robot stops beside a dark terminal. Its antenna bobs.",
      ],
      [
        8,
        "Receive a signal",
        "A spark appears. The terminal lights up with a heart.",
      ],
      [
        12,
        "Answer",
        "The same shape lights up on the robot’s chest. A third heart floats between them.",
      ],
    ],
    code: "if (t > 9) heart(s, 165, 103, 2)",
    explain:
      "The terminal shows a heart first. Three seconds later the same drawing appears on the robot. A shared shape connects the two characters without a line of dialogue. The brightest shade draws your eye to the signal.",
    challenge:
      "Replace the heart with a seedling. Try a one-second delay, then five. Which feels more like recognition?",
  },
];
export const vocab = [
  [
    "grid",
    "Draw a hero",
    "Place a tiny picture using a pattern. A dot is transparent.",
    '{"type":"grid","solid":true,"gap":0,"cols":5,"rows":5,"pattern":".#.#./#####/#####/.###./..#.."}',
  ],
  [
    "sprite",
    "Move an actor",
    "Start with a built-in actor. Use the arcade kit for this extended primitive.",
    '{"type":"sprite","character":"bot"}',
  ],
  [
    "image",
    "Play a sprite sheet",
    "All five shorts use this layer to read 216 drawings. The reel asset must be declared and supplied.",
    '{"type":"image","asset":"reel","sheetCols":18,"sheetRows":12,"frames":216,"fps":12,"loop":"once","smoothing":"nearest"}',
  ],
  [
    "versus-bars",
    "Show damage",
    "Supply two coordinates. Each x is health and y sets the trailing damage bar.",
    '{"type":"versus-bars"}',
  ],
  [
    "hud-score",
    "Add a scoreboard",
    "Pass score, high score and credits through the frame labels.",
    '{"type":"hud-score"}',
  ],
  [
    "dither",
    "Shade a sky",
    "Mix adjacent pixels to suggest a gradient with a small palette.",
    '{"type":"dither"}',
  ],
  [
    "led",
    "Light a marquee",
    "Scroll a line of dialogue or a title across a dot matrix.",
    '{"type":"led","text":"INSERT COIN","scroll":true}',
  ],
  [
    "gridhorizon",
    "Race into the sunset",
    "Use the retro kit to put a perspective grid behind a vehicle.",
    '{"type":"gridhorizon"}',
  ],
  [
    "plasma",
    "Make a dream sequence",
    "Choose the retro kit and try a flowing field between story beats.",
    '{"type":"plasma"}',
  ],
  [
    "tunnel",
    "Travel through time",
    "Cut to a rushing tunnel from the retro kit when a character jumps through a portal.",
    '{"type":"tunnel"}',
  ],
  [
    "emitter",
    "Scatter sparks",
    "Place a small burst at the point of contact.",
    '{"type":"emitter","source":"point","x":0.5,"y":0.5}',
  ],
];
