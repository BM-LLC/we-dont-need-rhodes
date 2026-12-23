// Trip facts for the Med Trip app. All times carry their own UTC offset:
// Europe (CET) +01:00, Boston/Detroit -05:00, San Diego -08:00.
// Swap this file to reuse the app for another trip.

export const trip = {
  title: "Med Trip",
  ship: "Viking Saturn",
  people: [
    { id: "davey", name: "Davey" },
    { id: "sb", name: "Sarah & Brenda" }
  ],
  homeClocks: [
    { label: "Eastern", tz: "America/New_York" },
    { label: "Pacific", tz: "America/Los_Angeles" }
  ],
  localTz: "Europe/Paris",
  start: "2026-12-26T17:34:00-05:00",
  end: "2027-01-04T02:19:00Z"
};

const fr = {
  lang: "fr-FR", language: "French",
  words: [["Bonjour", "Hello"], ["Merci", "Thank you"], ["S'il vous plaît", "Please"], ["Au revoir", "Goodbye"]]
};
const it = {
  lang: "it-IT", language: "Italian",
  words: [["Buongiorno", "Good morning"], ["Grazie", "Thank you"], ["Per favore", "Please"], ["Arrivederci", "Goodbye"]]
};

export const days = [
  {
    id: "dec26", date: "2026-12-26", dow: "Sat", short: "Dec 26", place: "Boston", country: "USA",
    kind: "fly",
    hero: { label: "Wheels up", at: "2026-12-26T17:34:00-05:00" },
    flights: {
      all: [
        { from: "Boston", to: "New York JFK", flight: "American", dep: "2026-12-26T17:34:00-05:00", arr: "2026-12-26T19:11:00-05:00" },
        { from: "New York JFK", to: "Barcelona", flight: "American (LEVEL)", dep: "2026-12-26T23:45:00-05:00", arr: "2026-12-27T13:10:00+01:00" }
      ]
    },
    together: "All three fly together tonight.",
    pep: "Bags packed, passports in hand. Tonight the three of you trade snow for the Mediterranean. Enjoy every minute, starting with the airport snacks.",
    quiz: null
  },
  {
    id: "dec27", photo: { src: "img/barcelona.jpg", alt: "Barcelona, Spain", by: "Davey" }, date: "2026-12-27", dow: "Sun", short: "Dec 27", place: "Barcelona", country: "Spain",
    kind: "embark",
    hero: { label: "Land in Barcelona", at: "2026-12-27T13:10:00+01:00" },
    events: [
      { at: "2026-12-27T13:10:00+01:00", label: "Land in Barcelona" },
      { at: "2026-12-27T14:00:00+01:00", label: "Rooms open on the ship" }
    ],
    together: "Viking's transfer takes you from the airport to the ship.",
    pep: "You made it! Drop the bags, find the deck, and take a deep breath of sea air. A week of adventure starts now.",
    phrases: "barcelona",
    quiz: null
  },
  {
    id: "dec28", photo: { src: "img/barcelona.jpg", alt: "Barcelona, Spain", by: "Davey" }, date: "2026-12-28", dow: "Mon", short: "Dec 28", place: "Barcelona", country: "Spain",
    kind: "port",
    port: { ashore: "2026-12-28T08:00:00+01:00", sails: "2026-12-28T18:00:00+01:00" },
    hero: { label: "Ship sails", at: "2026-12-28T18:00:00+01:00" },
    tours: {
      davey: { name: "Iconic Barcelona", at: "2026-12-28T12:30:00+01:00", hours: 4.5 },
      sb: { name: "Iconic Barcelona", at: "2026-12-28T12:00:00+01:00", hours: 4.5 }
    },
    pep: "Gaudí spent over 40 years on one building. Today you only need one good look. Soak in every spire and every street corner.",
    phrases: "barcelona", quiz: "barcelona", sheet: "barcelona"
  },
  {
    id: "dec29", photo: { src: "img/sete.jpg", alt: "Sète, France", by: "Davey" }, date: "2026-12-29", dow: "Tue", short: "Dec 29", place: "Sète", country: "France",
    kind: "port",
    port: { arrive: "2026-12-29T08:00:00+01:00", sails: "2026-12-29T21:00:00+01:00" },
    hero: { label: "Ship sails", at: "2026-12-29T21:00:00+01:00" },
    tours: {
      davey: { name: "Scenic Sète by Foot", at: "2026-12-29T09:15:00+01:00", hours: 2 },
      sb: { name: "Scenic Sète by Foot", at: "2026-12-29T14:00:00+01:00", hours: 2 }
    },
    pep: "Canals, boats and a slow French morning. Not every day has to be big. Some of the best memories are the small, sunny ones.",
    phrases: "france", quiz: "sete", sheet: "sete"
  },
  {
    id: "dec30", photo: { src: "img/marseille.jpg", alt: "Marseille, France", by: "Davey" }, date: "2026-12-30", dow: "Wed", short: "Dec 30", place: "Marseille", country: "France",
    kind: "port",
    port: { arrive: "2026-12-30T07:30:00+01:00", sails: "2026-12-30T18:00:00+01:00" },
    hero: { label: "Ship sails", at: "2026-12-30T18:00:00+01:00" },
    tours: {
      davey: { name: "Panier District on Foot", at: "2026-12-30T09:30:00+01:00", hours: 3 },
      sb: { name: "Panier District on Foot", at: "2026-12-30T10:00:00+01:00", hours: 3 }
    },
    pep: "Marseille has welcomed travelers for about 2,600 years. Today it welcomes you. Walk the old streets like you belong there, because today you do.",
    phrases: "france", quiz: "marseille", sheet: "marseille"
  },
  {
    id: "dec31", photo: { src: "img/monte-carlo.jpg", alt: "Monte Carlo, Monaco", by: "Davey" }, date: "2026-12-31", dow: "Thu", short: "Dec 31", place: "Villefranche", country: "France",
    kind: "port",
    port: { arrive: "2026-12-31T08:00:00+01:00", sails: "2026-12-31T20:00:00+01:00" },
    hero: { label: "Ship sails", at: "2026-12-31T20:00:00+01:00" },
    nye: "2027-01-01T00:00:00+01:00",
    tours: {
      davey: { name: "Monte Carlo on Foot", at: "2026-12-31T09:30:00+01:00", hours: 4 },
      sb: { name: "Monte Carlo on Foot", at: "2026-12-31T13:45:00+01:00", hours: 4 }
    },
    pep: "Last day of the year, on the Riviera, with family. Think of one great thing from this year and say it out loud to each other tonight.",
    phrases: "france", quiz: "riviera", sheet: "riviera"
  },
  {
    id: "jan1", photo: { src: "img/florence.jpg", alt: "Florence, Italy", by: "Davey" }, date: "2027-01-01", dow: "Fri", short: "Jan 1", place: "Livorno", country: "Italy",
    kind: "port",
    port: { arrive: "2027-01-01T08:00:00+01:00", sails: "2027-01-02T18:00:00+01:00", overnight: true },
    hero: { label: "Ship sails tomorrow", at: "2027-01-02T18:00:00+01:00" },
    tours: {
      davey: { name: "Pisa by Foot", at: "2027-01-01T08:30:00+01:00", hours: 4 },
      sb: { name: "Pisa by Foot", at: "2027-01-01T13:45:00+01:00", hours: 4 }
    },
    pep: "Buon anno! A tower that has leaned for over 800 years is still standing tall. A little tilt never stopped anything great. Here's to the new year.",
    phrases: "italy", quiz: "pisa", sheet: "pisa"
  },
  {
    id: "jan2", photo: { src: "img/florence.jpg", alt: "Florence, Italy", by: "Davey" }, date: "2027-01-02", dow: "Sat", short: "Jan 2", place: "Livorno", country: "Italy",
    kind: "port",
    port: { ashore: "2027-01-02T08:00:00+01:00", sails: "2027-01-02T18:00:00+01:00" },
    hero: { label: "Ship sails", at: "2027-01-02T18:00:00+01:00" },
    tours: {},
    pep: "A free day together, no tours. Pick one thing you all want to do and make it yours.",
    phrases: "italy", quiz: "pisa", sheet: "pisa"
  },
  {
    id: "jan3", photo: { src: "img/rome.jpg", alt: "Rome, Italy", by: "Davey" }, date: "2027-01-03", dow: "Sun", short: "Jan 3", place: "Rome", country: "Italy",
    kind: "fly",
    hero: { label: "First flight out", at: "2027-01-03T10:00:00+01:00" },
    events: [
      { at: "2027-01-03T05:00:00+01:00", label: "Ship arrives at Civitavecchia" }
    ],
    flights: {
      davey: [
        { from: "Rome", to: "Detroit", flight: "Delta / KLM", dep: "2027-01-03T10:00:00+01:00", arr: "2027-01-03T14:30:00-05:00" },
        { from: "Detroit", to: "San Diego", flight: "Delta", dep: "2027-01-03T16:25:00-05:00", arr: "2027-01-03T18:19:00-08:00" }
      ],
      sb: [
        { from: "Rome", to: "Boston", flight: "Delta", dep: "2027-01-03T10:55:00+01:00", arr: "2027-01-03T14:31:00-05:00" }
      ]
    },
    heroFor: {
      davey: { label: "Wheels up", at: "2027-01-03T10:00:00+01:00" },
      sb: { label: "Wheels up", at: "2027-01-03T10:55:00+01:00" }
    },
    together: "You split at Rome's airport. Hugs before the gates.",
    pep: "What a week. Take one last photo together and say thank you to each other. Then go home and tell everyone all about it.",
    phrases: "italy", quiz: "rome", sheet: "rome"
  }
];

export const phrases = {
  barcelona: {
    lang: "ca-ES", language: "Catalan",
    note: "Spanish works too: Hola, Gracias.",
    words: [["Hola", "Hello"], ["Bon dia", "Good morning"], ["Gràcies", "Thank you"], ["Si us plau", "Please"]]
  },
  france: { ...fr, nye: ["Bonne année !", "Happy New Year"] },
  italy: { ...it, nye: ["Buon anno!", "Happy New Year"] }
};

export const sheets = {
  barcelona: ["Sagrada Família, Gaudí's church, begun in 1882", "Gothic Quarter, built over the Roman town of Barcino", "Columbus Monument at the foot of La Rambla"],
  sete: ["Canals and fishing boats in the old port", "Mont Saint-Clair for the view", "Thau lagoon, famous for oysters and mussels"],
  marseille: ["Le Panier, the oldest part of town", "Vieux-Port, the old harbor", "Notre-Dame de la Garde on the hill"],
  riviera: ["Jean Cocteau's fishermen's chapel", "Monaco is about 10 km away", "Nice is right next door"],
  pisa: ["Leaning Tower and cathedral square in Pisa", "Florence, home of Michelangelo's David", "Livorno's seafront"],
  rome: ["Civitavecchia is Rome's port", "Ship arrives 5:00 AM", "Viking transfer to Rome's airport"]
};

export const quizzes = {
  barcelona: { title: "Barcelona", qs: [
    ["Who designed the Sagrada Família?", ["Antoni Gaudí", "Pablo Picasso", "Salvador Dalí"], 0],
    ["Barcelona hosted the Summer Olympics in…", ["1988", "1992", "1996"], 1],
    ["Besides Spanish, Barcelona speaks…", ["Basque", "Portuguese", "Catalan"], 2],
    ["The Romans called the city…", ["Barcino", "Lutetia", "Londinium"], 0]
  ]},
  sete: { title: "Sète", qs: [
    ["Sète's nickname is the Venice of…", ["Provence", "Languedoc", "Brittany"], 1],
    ["Sète's famous summer sport on the canals?", ["Water jousting", "Gondola races", "Ice skating"], 0],
    ["Which singer-songwriter was born in Sète?", ["Édith Piaf", "Charles Aznavour", "Georges Brassens"], 2],
    ["Sète is where this famous canal begins:", ["Suez Canal", "Canal du Midi", "Panama Canal"], 1]
  ]},
  marseille: { title: "Marseille", qs: [
    ["Marseille was founded around 600 BC by…", ["Greeks", "Romans", "Vikings"], 0],
    ["Le Panier is…", ["A fish soup", "The oldest neighborhood", "A football club"], 1],
    ["Marseille's famous fish stew:", ["Paella", "Bouillabaisse", "Goulash"], 1],
    ["France's anthem is named for Marseille because…", ["It was written there", "A king from Marseille ordered it", "Marseille volunteers sang it marching to Paris"], 2]
  ]},
  riviera: { title: "Riviera", qs: [
    ["Monaco is the world's ___ smallest country.", ["2nd", "5th", "10th"], 0],
    ["Which family has ruled Monaco since 1297?", ["Medici", "Grimaldi", "Bourbon"], 1],
    ["Which Hollywood star became Princess of Monaco in 1956?", ["Grace Kelly", "Audrey Hepburn", "Marilyn Monroe"], 0],
    ["Who painted the murals in Villefranche's fishermen's chapel?", ["Henri Matisse", "Marc Chagall", "Jean Cocteau"], 2]
  ]},
  pisa: { title: "Pisa & Florence", qs: [
    ["The Leaning Tower is the bell tower of…", ["Pisa's cathedral", "A castle", "The town hall"], 0],
    ["Work on the tower began in…", ["1173", "1492", "1776"], 0],
    ["Which scientist was born in Pisa?", ["Isaac Newton", "Galileo Galilei", "Leonardo da Vinci"], 1],
    ["Florence's famous Michelangelo statue:", ["David", "The Thinker", "Venus de Milo"], 0]
  ]},
  rome: { title: "Rome", qs: [
    ["Which emperor built the harbor at Civitavecchia?", ["Nero", "Trajan", "Julius Caesar"], 1],
    ["Toss a coin in the Trevi Fountain and legend says…", ["You'll get rich", "You'll return to Rome", "You'll marry soon"], 1],
    ["Legend says Rome was founded by…", ["Romulus", "Hercules", "Caesar"], 0]
  ]}
};
