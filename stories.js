export const stories = [
  {
    id: "metro",
    game: true,
    live: true,
    title: "Metro Justice",
    genre: "Beat ’em up",
    track: "Digital Lemonade",
    isrc: "USUAN1700010",
    hook: "The last train is stuck at the station. Help Nova clear two blocks of rogue ticket bots before the city shuts down.",
    lesson: "Give the player time to react",
    tech: "Stage a punch",
    beats: [
      [
        0,
        "Last train",
        "Two ticket bots close in on Nova under the station sign.",
      ],
      [
        2,
        "Read the warning",
        "An exclamation mark gives Nova half a second to raise a shield.",
      ],
      [
        3,
        "Counterattack",
        "The pink glove connects. A star marks the hit and the bots slide back.",
      ],
      [
        5,
        "Follow GO",
        "The first block is clear. Walk right to scroll the street.",
      ],
      [
        8,
        "Hold the platform",
        "Three bots crowd the second block. Nova can hit several with one swing.",
      ],
      [14, "Line open", "The last bot drops out. The route home is clear."],
    ],
    code: "if (b.wind) {\n  if (--b.wind === 0) {\n    // Resolve the attack here.\n  }\n}",
    explain:
      "A nearby bot starts a countdown at 15. At 30 game updates per second that gives you half a second to guard. A hit interrupts the countdown. The final color pass uses the Arcade CPS-1 palette study.",
    challenge:
      "Try a slower bot. Set its warning to 24 ticks and give its eyes a different color. Can you read the timing without the exclamation mark?",
  },
  {
    id: "sky",
    game: true,
    live: true,
    title: "Skybound Courier",
    genre: "Platformer",
    track: "Inspired",
    isrc: "USUAN1600022",
    hook: "Pip has three letters to collect, seven rooftops to cross and one last postbox to reach before the morning flight.",
    lesson: "Build a jump with two numbers",
    tech: "Plot a jump",
    beats: [
      [
        0,
        "Find the gap",
        "Pip starts on the lowest roof. The first letter is one jump away.",
      ],
      [
        3,
        "First pickup",
        "The mail counter changes as Pip passes through the envelope.",
      ],
      [
        7,
        "Drop onto the fourth roof",
        "A longer fall buys Pip more time to travel sideways.",
      ],
      [11, "Above the clouds", "The third letter waits on the highest roof."],
      [
        14,
        "Special delivery",
        "All three letters reach the postbox on the final roof.",
      ],
    ],
    code: "// At takeoff, vy starts at -6.5\na.vy += 0.39\na.y += a.vy",
    explain:
      "The screen counts down from the top. Negative velocity lifts Pip. Each update adds gravity until Pip slows, turns and falls. Landing is possible only when Pip crosses a rooftop on the way down.",
    challenge:
      "Try changing gravity to 0.45. Predict which gaps will get harder, then play the route and check your prediction.",
  },
  {
    id: "midnight",
    game: true,
    live: true,
    title: "After Midnight",
    genre: "Demoscene",
    track: "Fluidscape",
    isrc: "USUAN1100393",
    hook: "At midnight a signal slips through the city lights. Mix its three scenes live and see who answers.",
    lesson: "Color a moving pattern",
    tech: "Mix a signal",
    beats: [
      [0, "The city sleeps", "A wireframe beacon turns in a field of plasma."],
      [
        6,
        "A signal rises",
        "A striped sun emerges over a grid of lights. The grid lines spread as they approach you.",
      ],
      [
        12,
        "We are not alone",
        "The beacon returns inside a tunnel. Expanding rings carry the reply.",
      ],
    ],
    code: '{ "type": "tunnel", "rings": 14, "speed": 0.32 }',
    explain:
      "Try this layer with the retro vocabulary. The demo draws AnimSpec’s plasma, gridhorizon and tunnel in grayscale. The scene code maps each brightness to a color, then adds the skyline, wireframe and captions. Pause and swap palettes to see which details stand out.",
    challenge:
      "Add a six-color palette in midnight.mjs, darkest first. Keep one bright color for the signal. Does the same sequence now feel like a warning or an invitation?",
  },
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
].map((story) => ({
  ...story,
  filmHref: "#" + story.id,
  href: (story.game ? "#play-" : "#") + story.id,
}));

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
