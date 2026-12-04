// Moteur de règles (niveau 4) : chaque conseil explique pourquoi il apparaît.
const GOALS = { debuter: "Débuter", confort: "Confort", performance: "Performance" };
const FREQS = { rare: "De temps en temps", hebdo: "Chaque semaine", souvent: "Plusieurs fois par semaine" };
const RULES = {
  velo: {
    goal: {
      debuter: ["La fiche classe ce vélo au niveau « confirmé » : faites un essai et demandez conseil avant d'acheter.", "vous débutez", "taille", ["taille","position","confiance","débu"]],
      confort: ["La tige de selle de 27,2 mm filtre une partie des vibrations. Entre deux tailles, la fiche conseille la plus petite.", "vous cherchez le confort", "taille", ["confort","position","selle","vibration"]],
      performance: ["La fiche conseille des pédales automatiques pour exploiter le vélo (il est livré avec des pédales plates).", "vous cherchez la performance", "anatomie", ["pédale","vitesse","relance","poids","transmission"]]
    },
    freq: {
      rare: "Avant chaque sortie, vérifiez la pression et les freins.",
      hebdo: "Vérifiez pression et freins avant chaque sortie, et nettoyez le vélo ensuite.",
      souvent: "Vérifiez avant chaque sortie, nettoyez après la boue, sans jet haute pression, et lubrifiez la transmission."
    }
  },
  chaussettes: {
    goal: {
      debuter: ["Adaptées à votre profil : la fiche les destine au joueur de tennis débutant.", "vous débutez", "pointure", ["début","premier","facile"]],
      confort: ["La bouclette sous le talon, les orteils et la plante ajoute de l'épaisseur là où ça frotte.", "vous cherchez le confort", "resistance", ["confort","doux","ampoule","chaud"]],
      performance: ["Attention : la fiche indique une intensité faible. Pour un jeu intense, comparez avec un modèle plus technique.", "vous cherchez la performance", "resistance", ["usure","intense","match","maintien"]]
    },
    freq: {
      rare: "Un lot de 3 paires suffit pour commencer.",
      hebdo: "Un lot de 3 paires permet d'alterner entre les lavages.",
      souvent: "Pour alterner sans lessive quotidienne, envisagez 2 lots."
    }
  }
};
function advise(id, profile) {
  const r = RULES[id], [text, why, first, words] = r.goal[profile.goal];
  return { first, words, tips: [[text, why], [r.freq[profile.freq], `vous pratiquez : ${FREQS[profile.freq].toLowerCase()}`]] };
}
// Trie les avis : mots liés à l'objectif d'abord, puis même niveau, puis note.
function rankReviews(reviews, words, level) {
  return reviews.map(r => {
    const hits = words.filter(w => r.text.toLowerCase().includes(w));
    return { ...r, hits, score: hits.length * 3 + (r.level === level ? 2 : 0) + (r.note || 0) / 10 };
  }).sort((a, b) => b.score - a.score);
}
