// Places locals go, per port. note can be a string or per-day { dayId: text }.
// Hours are as published; holiday hours weren't confirmed, so those say "check hours".
const BCN = "Barcelona", SETE = "Sète", MRS = "Marseille", VF = "Villefranche-sur-Mer", NICE = "Nice", PISA = "Pisa", FLO = "Florence";
export const spots = {
  barcelona: [
    { name: "Granja La Pallaresa", city: BCN, get: "Thick hot chocolate and churros", where: "Gothic Quarter, 2 min off La Rambla", note: "Mon to Sat 9 to 1, 4 to 9" },
    { name: "Bar Cañete", city: BCN, get: "Tapas: anchovies, fried artichokes", where: "Raval, 3 min off La Rambla", note: "Mon to Sat from 1 PM" },
    { name: "Bar del Pla", city: BCN, get: "Tapas and wine by the glass", where: "El Born, 15 min walk", note: "Mon to Thu 12 to 11" }
  ],
  sete: [
    { name: "Les Halles de Sète", city: SETE, get: "Oysters and a glass of local white", where: "Town centre, by the Canal Royal", note: "Daily 7 to 3" },
    { name: "Tielles Cianni", city: SETE, get: "Tielle, the spicy octopus pie", where: "Stand 31 inside Les Halles", note: "Daily 8 to 2" },
    { name: "Bistrot du Marché", city: SETE, get: "Oysters, mussels, tielles", where: "Next to Les Halles", note: "Check hours" }
  ],
  marseille: [
    { name: "La Caravelle", city: MRS, get: "Coffee or pastis with a port view", where: "Vieux-Port, foot of Le Panier", note: "Daily 7 AM to 2 AM" },
    { name: "Chez Etienne", city: MRS, get: "Marseille-style pizza since 1943", where: "Le Panier, 10 min uphill", note: "Mon to Sat 12 to 11" },
    { name: "Le Four des Navettes", city: MRS, get: "Navettes, orange-blossom biscuits", where: "South side of the Vieux-Port, 15 min", note: "Daily 8 to 7, check hours" },
    { name: "Vieux-Port fish market", city: MRS, get: "The morning catch on the quay", where: "Quai de la Fraternité", note: "Mornings" }
  ],
  riviera: [
    { name: "Bar Le Phare", city: VF, get: "Sandwich and a drink, old-town local bar", where: "Villefranche old town", note: "Daily from 10:30, check NYE" },
    { name: "Chez Thérésa", city: NICE, get: "Socca from a wood fire", where: "Vieux Nice, 10 min by train", note: "Tue to Sun 9:30 to 3" },
    { name: "Cours Saleya market", city: NICE, get: "Fruit, flowers, socca stand", where: "Vieux Nice", note: "Tue to Sun mornings" },
    { name: "Chez Pipo", city: NICE, get: "Socca", where: "Nice port, 10 min from Vieux Nice", note: "Wed to Sun from 11:30" }
  ],
  tuscany: [
    { name: "Pizzeria Il Montino", city: PISA, get: "Cecina, Pisa's chickpea flatbread", where: "Pisa, 10 min from the Tower", note: { jan1: "Likely closed today", jan2: "Open 10:30 to 3" } },
    { name: "Pasticceria Da Tripoli", city: PISA, get: "Torta pisana, cantucci", where: "Pisa, Borgo Largo", note: { jan1: "Check hours", jan2: "Open 7:30 to 8" } },
    { name: "Mercato Centrale", city: FLO, get: "Lampredotto and a glass of Chianti", where: "Florence, near the station", note: { jan1: "Check hours", jan2: "Open 9 AM to midnight" } },
    { name: "Gelateria La Carraia", city: FLO, get: "Gelato", where: "Florence, Oltrarno by the bridge", note: "Daily 11 to midnight" },
    { name: "Il Santo Bevitore", city: FLO, get: "Ribollita and Tuscan classics", where: "Florence, Oltrarno", note: { jan1: "Check hours, book", jan2: "Lunch 12:30 to 2, book" } }
  ]
};
export const daySpots = { dec27: "barcelona", dec28: "barcelona", dec29: "sete", dec30: "marseille", dec31: "riviera", jan1: "tuscany", jan2: "tuscany" };
export const mapsUrl = s => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${s.name}, ${s.city}`);
