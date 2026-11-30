window.BODIES = [
  {
    id: 'sun',
    name: 'Sun',
    type: 'G-type star',
    color: '#ffb02e',
    radius: 14,
    focusScale: 3.4,
    stats: [
      ['Diameter', '1,391,000 km'],
      ['Surface temperature', '5,500 °C'],
      ['Core temperature', '15 million °C'],
      ['Age', '4.6 billion years']
    ],
    fact: 'The Sun holds 99.86% of all the mass in the solar system. Over a million Earths could fit inside it.'
  },
  {
    id: 'mercury',
    name: 'Mercury',
    type: 'Terrestrial planet',
    color: '#a69c92',
    radius: 1,
    distance: 28,
    period: 0.241,
    spin: 1407.6,
    tilt: 0.03,
    angle: 0.6,
    stats: [
      ['Diameter', '4,879 km'],
      ['Distance from Sun', '57.9 million km'],
      ['Year', '88 Earth days'],
      ['Day', '58.6 Earth days'],
      ['Moons', '0']
    ],
    fact: 'The smallest planet swings from 430 °C in sunlight to −180 °C at night, because it has almost no atmosphere to hold heat.'
  },
  {
    id: 'venus',
    name: 'Venus',
    type: 'Terrestrial planet',
    color: '#e3b873',
    radius: 1.9,
    distance: 40,
    period: 0.615,
    spin: 5832,
    tilt: 177.4,
    angle: 2.4,
    atmosphere: { color: 0xffc880, scale: 1.08, strength: 0.6 },
    stats: [
      ['Diameter', '12,104 km'],
      ['Distance from Sun', '108.2 million km'],
      ['Year', '224.7 Earth days'],
      ['Day', '243 Earth days'],
      ['Moons', '0']
    ],
    fact: 'Venus spins backwards and is the hottest planet at about 465 °C, hot enough to melt lead.'
  },
  {
    id: 'earth',
    name: 'Earth',
    type: 'Terrestrial planet',
    color: '#4f9bff',
    radius: 2,
    distance: 54,
    period: 1,
    spin: 24,
    tilt: 23.4,
    angle: 4.1,
    atmosphere: { color: 0x4da6ff, scale: 1.1, strength: 0.95 },
    stats: [
      ['Diameter', '12,742 km'],
      ['Distance from Sun', '149.6 million km'],
      ['Year', '365.25 days'],
      ['Day', '24 hours'],
      ['Moons', '1']
    ],
    fact: 'Our home is the only known world with liquid water on its surface, and the only one known to host life.'
  },
  {
    id: 'mars',
    name: 'Mars',
    type: 'Terrestrial planet',
    color: '#d1663f',
    radius: 1.4,
    distance: 68,
    period: 1.881,
    spin: 24.6,
    tilt: 25.2,
    angle: 5.3,
    atmosphere: { color: 0xd98a5f, scale: 1.05, strength: 0.4 },
    stats: [
      ['Diameter', '6,779 km'],
      ['Distance from Sun', '227.9 million km'],
      ['Year', '687 Earth days'],
      ['Day', '24 h 37 min'],
      ['Moons', '2']
    ],
    fact: 'Mars is home to Olympus Mons, a volcano about 22 km high, nearly three times the height of Mount Everest.'
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    type: 'Gas giant',
    color: '#d8a47a',
    radius: 6.5,
    distance: 112,
    period: 11.86,
    spin: 9.9,
    tilt: 3.1,
    angle: 1.1,
    stats: [
      ['Diameter', '139,820 km'],
      ['Distance from Sun', '778.5 million km'],
      ['Year', '11.9 Earth years'],
      ['Day', '9 h 56 min'],
      ['Moons', '95+']
    ],
    fact: 'Jupiter is more than twice as massive as every other planet combined. Its Great Red Spot is a storm wider than Earth.'
  },
  {
    id: 'saturn',
    name: 'Saturn',
    type: 'Gas giant',
    color: '#e6cf9a',
    radius: 5.6,
    distance: 144,
    period: 29.46,
    spin: 10.7,
    tilt: 26.7,
    angle: 3.4,
    ring: { inner: 1.24, outer: 2.3 },
    stats: [
      ['Diameter', '116,460 km'],
      ['Distance from Sun', '1.43 billion km'],
      ['Year', '29.5 Earth years'],
      ['Day', '10 h 33 min'],
      ['Moons', '270+']
    ],
    fact: 'Saturn is less dense than water. Its rings stretch hundreds of thousands of kilometres yet are often only about ten metres thick.'
  },
  {
    id: 'uranus',
    name: 'Uranus',
    type: 'Ice giant',
    color: '#9fe3ec',
    radius: 3.6,
    distance: 176,
    period: 84.01,
    spin: 17.2,
    tilt: 97.8,
    angle: 5.9,
    atmosphere: { color: 0x8fe3ee, scale: 1.06, strength: 0.55 },
    stats: [
      ['Diameter', '50,724 km'],
      ['Distance from Sun', '2.87 billion km'],
      ['Year', '84 Earth years'],
      ['Day', '17 h 14 min'],
      ['Moons', '28+']
    ],
    fact: 'Uranus rolls around the Sun on its side, tilted at 98 degrees, so each pole gets 42 years of sunlight followed by 42 years of darkness.'
  },
  {
    id: 'neptune',
    name: 'Neptune',
    type: 'Ice giant',
    color: '#4f78f0',
    radius: 3.5,
    distance: 205,
    period: 164.8,
    spin: 16.1,
    tilt: 28.3,
    angle: 2,
    atmosphere: { color: 0x4f7bff, scale: 1.07, strength: 0.65 },
    stats: [
      ['Diameter', '49,244 km'],
      ['Distance from Sun', '4.5 billion km'],
      ['Year', '164.8 Earth years'],
      ['Day', '16 h 6 min'],
      ['Moons', '16']
    ],
    fact: 'Neptune has the fastest winds in the solar system, reaching about 2,100 km/h, and it has completed just one orbit since its discovery in 1846.'
  }
];
