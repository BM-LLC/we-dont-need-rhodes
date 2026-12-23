// Phrases for getting around, by language, plus local words per port.
// Each line: [local words, English]. Tap to hear (recorded clips in audio/, made by tools/list-phrases.mjs + a TTS script).
const es = {
  lang: "es-ES", tl: "es", name: "Spanish",
  cats: {
    Basics: [["Hola", "Hello"], ["Gracias", "Thank you"], ["Por favor", "Please"], ["Perdón", "Sorry / excuse me"], ["¿Habla inglés?", "Do you speak English?"]],
    Directions: [["¿Dónde está…?", "Where is…?"], ["¿Dónde está el baño?", "Where's the bathroom?"], ["A la derecha", "To the right"], ["A la izquierda", "To the left"], ["Todo recto", "Straight ahead"]],
    Taxi: [["Al puerto, por favor", "To the port, please"], ["¿Cuánto cuesta?", "How much is it?"], ["Pare aquí, por favor", "Stop here, please"]],
    Food: [["Una mesa para tres, por favor", "A table for three, please"], ["Agua, por favor", "Water, please"], ["La cuenta, por favor", "The check, please"]],
    Pay: [["¿Puedo pagar con tarjeta?", "Can I pay by card?"], ["¿Cuánto es?", "How much?"]],
    Help: [["¡Ayuda!", "Help!"], ["Necesito un médico", "I need a doctor"], ["Llame a la policía", "Call the police"]]
  }
};
const fr = {
  lang: "fr-FR", tl: "fr", name: "French",
  cats: {
    Basics: [["Bonjour", "Hello"], ["Merci", "Thank you"], ["S'il vous plaît", "Please"], ["Pardon", "Sorry / excuse me"], ["Parlez-vous anglais ?", "Do you speak English?"]],
    Directions: [["Où est… ?", "Where is…?"], ["Où sont les toilettes ?", "Where's the bathroom?"], ["À droite", "To the right"], ["À gauche", "To the left"], ["Tout droit", "Straight ahead"]],
    Taxi: [["Au port, s'il vous plaît", "To the port, please"], ["C'est combien ?", "How much is it?"], ["Arrêtez-vous ici, s'il vous plaît", "Stop here, please"]],
    Food: [["Une table pour trois, s'il vous plaît", "A table for three, please"], ["Une carafe d'eau, s'il vous plaît", "Tap water, please"], ["L'addition, s'il vous plaît", "The check, please"]],
    Pay: [["Je peux payer par carte ?", "Can I pay by card?"], ["Combien ça coûte ?", "How much does it cost?"]],
    Help: [["Au secours !", "Help!"], ["J'ai besoin d'un médecin", "I need a doctor"], ["Appelez la police !", "Call the police!"]]
  }
};
const it = {
  lang: "it-IT", tl: "it", name: "Italian",
  cats: {
    Basics: [["Buongiorno", "Good morning"], ["Grazie", "Thank you"], ["Per favore", "Please"], ["Scusi", "Excuse me"], ["Parla inglese?", "Do you speak English?"]],
    Directions: [["Dov'è…?", "Where is…?"], ["Dov'è il bagno?", "Where's the bathroom?"], ["A destra", "To the right"], ["A sinistra", "To the left"], ["Sempre dritto", "Straight ahead"]],
    Taxi: [["Al porto, per favore", "To the port, please"], ["Quanto costa?", "How much is it?"], ["Si fermi qui, per favore", "Stop here, please"]],
    Food: [["Un tavolo per tre, per favore", "A table for three, please"], ["Acqua naturale, per favore", "Still water, please"], ["Il conto, per favore", "The check, please"]],
    Pay: [["Posso pagare con la carta?", "Can I pay by card?"], ["Quant'è?", "How much?"]],
    Help: [["Aiuto!", "Help!"], ["Ho bisogno di un medico", "I need a doctor"], ["Chiami la polizia!", "Call the police!"]]
  }
};
export const langs = { es, fr, it };

// Local words: [word, meaning, voice language]
export const local = {
  barcelona: { title: "Catalan", words: [["Bon dia", "Good morning", "ca-ES"], ["Gràcies", "Thank you", "ca-ES"], ["Si us plau", "Please", "ca-ES"], ["Adéu", "Bye", "ca-ES"], ["Bon profit", "Enjoy your meal", "ca-ES"], ["Pa amb tomàquet", "Bread rubbed with tomato", "ca-ES"]] },
  sete: { title: "Sète food words", words: [["Tielle", "Sète's octopus pie", "fr-FR"], ["Macaronade", "Sète's pasta and meat dish", "fr-FR"], ["Zézette", "Sète's local biscuit", "fr-FR"]] },
  marseille: { title: "Marseille talk", words: [["Peuchère", "Poor thing", "fr-FR"], ["Fada", "Crazy", "fr-FR"], ["Dégun", "Nobody", "fr-FR"], ["Boulègue", "Hurry up", "fr-FR"], ["Tè vé !", "Oh, look!", "fr-FR"]] },
  riviera: { title: "Riviera", words: [["Bonne année !", "Happy New Year!", "fr-FR"], ["Socca", "Nice's chickpea pancake", "fr-FR"], ["Pan bagnat", "Nice's tuna sandwich", "fr-FR"]] },
  tuscany: { title: "Tuscany", words: [["Buon anno!", "Happy New Year!", "it-IT"], ["Schiacciata", "Tuscan flatbread", "it-IT"], ["Lampredotto", "Florence street-food sandwich", "it-IT"], ["Bistecca alla fiorentina", "Florence's big T-bone steak", "it-IT"]] },
  rome: { title: "Roman talk", words: [["Daje!", "Come on! Let's go!", "it-IT"], ["Ammazza!", "Wow!", "it-IT"], ["Avoja", "Of course! / Loads", "it-IT"]] }
};

// Which language and local list each day uses.
export const dayTalk = {
  dec27: ["es", "barcelona"], dec28: ["es", "barcelona"], dec29: ["fr", "sete"], dec30: ["fr", "marseille"],
  dec31: ["fr", "riviera"], jan1: ["it", "tuscany"], jan2: ["it", "tuscany"], jan3: ["it", "rome"]
};
