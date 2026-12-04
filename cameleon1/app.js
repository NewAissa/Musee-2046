const wanted = new URLSearchParams(location.search).get("p");
const state = { id: PRODUCTS.some(p => p.id === wanted) ? wanted : PRODUCTS[0].id,
  expert: false, calm: false, variant: 0, size: null, qty: 1, part: "cadre", usage: "mixte", height: "", shoe: "", service: null, goal: "debuter", freq: "hebdo", cart: [] };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const product = () => PRODUCTS.find(p => p.id === state.id);
const variant = () => product().variants[state.variant];
const size = () => variant().sizes.find(s => s.label === state.size) || variant().sizes.find(s => s.available) || variant().sizes[0];
const euros = n => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const list = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;
const pressed = (attr, value, current, label, off) =>
  `<button data-${attr}="${value}" aria-pressed="${value === current}"${off ? " disabled" : ""}>${label}</button>`;
const feature = key => Object.entries(product().features).find(([k]) => k.includes(key))?.[1] || "";

// Textes rédigés à partir des données du défi (aucune donnée ajoutée)
const TEXTS = {
  chaussettes: {
    short: "Chaussettes de sport",
    debutant: "Pour débuter le tennis : du coton confortable, et un tissu renforcé là où le pied frotte.",
    expert: "Tige haute mi-mollet, épaisseur fine, majorité coton, talon et pointe renforcés, bouclette sous le pied.",
    simple: "Lot de 3 paires. Surtout en coton. Renforcées au talon et à la pointe."
  },
  velo: {
    short: "Vélo gravel",
    debutant: "Un vélo pour la route et les chemins, avec des pneus larges et des freins à disque, pensé pour une position confortable.",
    expert: "Cadre aluminium 6061 double épaisseur, fourche carbone, SRAM Apex 1x12 (40T, 11/44), disques hydrauliques 160 mm, 700x45.",
    simple: "Vélo pour la route et les chemins. 12 vitesses. Freins à disque. Poids maximal avec bagages : 110 kg."
  }
};
const STATS = {
  chaussettes: [["3","paires par lot"],["79 %","de coton"],["2","zones renforcées : talon, pointe"],["40 °C","lavage maximal"]],
  velo: [["12","vitesses"],["160 mm","disques de frein"],["10,88 kg","en taille M"],["110 kg","charge maximale"]]
};
const GUIDE = [["XS",154,165],["S",165,173],["M",173,180],["L",180,188],["XL",188,200]];
// [poids kg, cintre mm, potence mm, manivelle mm, tige de selle mm]
const FIT = { XS:[10.50,400,60,165,300], S:[10.70,420,70,165,300], M:[10.88,440,80,172.5,350], L:[10.95,440,90,172.5,350], XL:[10.98,460,100,175,350] };
const PARTS = {
  cadre: ["Cadre", "Un cadre en aluminium, vif et confortable.", "CADRE ALUMINIUM"],
  fourche: ["Fourche", "Une fourche en carbone qui accepte des sacoches.", "FOURCHE CARBONE"],
  transmission: ["Transmission", "12 vitesses et un seul plateau : plus simple à utiliser.", "TRANSMISSION"],
  freins: ["Freins", "Des freins à disque hydrauliques à l'avant et à l'arrière.", "FREINAGE"],
  roues: ["Roues et pneus", "Des pneus larges de 45 mm pour les chemins.", "PNEUS"]
};
const bikeSvg = part => {
  const z = (name, d) => `<path data-zone="${name}" class="${part === name ? "lit" : ""}" d="${d}"/>`;
  const wheel = x => `M${x - 42} 105a42 42 0 1 0 84 0a42 42 0 1 0-84 0`;
  return `<svg class="bike" viewBox="0 0 260 160" aria-hidden="true">${z("roues", wheel(55) + wheel(205))}
    ${z("cadre", "M55 105 95 50h76l-52 57zM95 50l24 57M95 50l-6-18M76 32h26")}${z("fourche", "M171 50 205 105M171 50l-7-22h20")}
    ${z("transmission", "M104 107a15 15 0 1 0 30 0a15 15 0 1 0-30 0M55 105h64")}${z("freins", "M45 105a10 10 0 1 0 20 0a10 10 0 1 0-20 0M195 105a10 10 0 1 0 20 0a10 10 0 1 0-20 0")}</svg>`;
};

const select = (id, label, options) => `<label>${label} <select id="${id}">${Object.entries(options).map(([k, v]) => `<option value="${k}"${state[id] === k ? " selected" : ""}>${v}</option>`).join("")}</select></label>`;
const BLOCKS = {
  profil: p => ["Mon profil sportif", `<p>${select("goal", "Mon objectif", GOALS)}</p><p>${select("freq", "Ma fréquence", FREQS)}</p>
    <ul>${advise(p.id, state).tips.map(([t, why]) => `<li>${t} <small>(affiché car ${why})</small></li>`).join("")}</ul>`],
  achat: p => {
    const v = variant(), s = size(), n = p.id === "chaussettes" ? state.qty : 1;
    return ["Votre choix", `${p.variants.length > 1 ? `<label>Modèle <select id="variant">${p.variants.map((x, i) =>
        `<option value="${i}" ${i === state.variant ? "selected" : ""}>${esc(x.color)}, réf. ${x.id}${x.sizes.some(z => z.available) ? "" : " (indisponible)"}</option>`).join("")}</select></label>` : `<p>Couleur : ${esc(v.color)}</p>`}
      <p id="sizes-label">Taille</p><div class="choices" role="group" aria-labelledby="sizes-label">${v.sizes.map(x => pressed("size", x.label, s.label, x.label, !x.available)).join("")}</div>
      ${p.id === "chaussettes" ? `<p id="qty-label">Nombre de lots de 3 paires</p><div class="choices" role="group" aria-labelledby="qty-label">${[1,2,3].map(q => pressed("qty", q, state.qty, `${q} (${q * 3} paires)`)).join("")}</div>` : ""}
      <p class="price">${euros(s.price * n)}</p>
      ${s.initial > s.price ? `<p>Prix initial indiqué : <s>${euros(s.initial * n)}</s></p>` : ""}
      <p>${s.available ? `Disponible${s.stores ? ` · ${s.stores} magasin(s) référencé(s)` : ""}` : "Indisponible"} (données du ${p.dateDonnees.split("-").reverse().join("/")})</p>
      <button data-buy${s.available ? "" : " disabled"}>Ajouter au panier (démo)</button>`];
  },
  pointure: () => ["Trouver ma taille", `<label>Ma pointure <input id="shoe" type="number" min="30" max="50" value="${esc(state.shoe)}"></label><p id="shoe-out" aria-live="polite">Saisissez votre pointure.</p>`],
  resistance: p => ["Résistance et confort", list(p.benefits.map(([k, v]) => `<strong>${esc(k)}</strong> : ${esc(v)}`)) + (state.expert ? `<h3>Tests annoncés</h3><p class="pre">${esc(p.labTests)}</p>` : "")],
  matiere: () => ["Composition", (variant().composition.replace(/^.*?:/, "").match(/[\d.]+% [^,]+/g) || []).map(x => {
    const [pc, ...name] = x.split("% "); return `<p>${esc(name.join(""))} : ${Number(pc)} %</p><div class="bar" style="width:${Number(pc)}%"></div>`; }).join("")],
  taille: () => ["Guide des tailles", `<label>Ma taille en cm <input id="height" type="number" min="140" max="210" value="${esc(state.height)}"></label><div id="height-out" aria-live="polite"></div>`],
  anatomie: () => {
    const [title, simple, key] = PARTS[state.part];
    return ["Explorer le vélo", `${bikeSvg(state.part)}<div class="choices" role="group" aria-label="Partie du vélo">${Object.entries(PARTS).map(([k, x]) => pressed("part", k, state.part, x[0])).join("")}</div>
      <div aria-live="polite"><h3>${title}</h3><p class="pre">${esc(state.expert ? feature(key) : simple)}</p></div>`];
  },
  reglages: () => ["Montage selon la taille", `<div class="table" tabindex="0"><table><thead><tr>${["Taille","Poids (kg)","Cintre (mm)","Potence (mm)","Manivelle (mm)","Tige de selle (mm)"].map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${
    Object.entries(FIT).map(([k, r]) => `<tr class="${k === size().label ? "on" : ""}"><th scope="row">${k}</th>${r.map(x => `<td>${x.toLocaleString("fr-FR")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${size().label === "XXL" ? "<p>Les données ne précisent pas le montage de la taille XXL.</p>" : ""}`],
  terrain: () => {
    const advice = { route: "Surtout route : restez vers le haut de la plage, près de 3,5 bar.", mixte: "Route et chemins : visez environ 3 bar.", chemins: "Chemins et boue : descendez vers 2,5 bar pour gagner en accroche." };
    return ["Sur mon terrain", `<div class="choices" role="group" aria-label="Terrain principal">${[["route","Route"],["mixte","Mixte"],["chemins","Chemins"]].map(([k, l]) => pressed("usage", k, state.usage, l)).join("")}</div>
      <p aria-live="polite">${advice[state.usage]}</p><p>Conseil indicatif. Plage donnée avec chambre à air : 2,5 à 3,5 bar. Charge maximale : 110 kg.</p>`];
  },
  accessoires: p => {
    if (p.id === "chaussettes") return ["Pour compléter (nos suggestions)", list(["Chaussures adaptées à votre sport de raquette", "Filet de lavage pour le programme délicat"])];
    const all = [["route","Pédales automatiques, conseillées par la fiche (le vélo est livré avec des pédales plates)"], ["chemins","Passage en tubeless : valves réf. 8551979 et préventif réf. 8363393"],
      ["mixte","Stickers de protection du cadre, réf. 8486947, si vous ajoutez des sacoches"]];
    all.sort((a, b) => (b[0] === state.usage) - (a[0] === state.usage));
    return ["Accessoires selon mon terrain", list(all.map(a => a[1])) + "<p>Dans la boîte : éclairages avant et arrière, sonnette, pédales plates, clé dynamométrique.</p>"];
  },
  vie: p => ["Faire durer", `<p class="pre">${esc(p.entretien)}</p>` + (p.id === "velo"
    ? "<p>Garantie : cadre à vie, fourche carbone 5 ans, peinture et composants 2 ans.</p><p>Idée Seconde Vie (non fournie dans les données) : contrôle en atelier puis reprise.</p>"
    : `<p>Impact climatique indiqué : ${p.co2.toLocaleString("fr-FR")} kg CO2e.</p><p>Idée : déposer les paires usées dans une collecte textile.</p>`)],
  atelier: () => {
    const slots = ["Réglage de la position","Contrôle freins et transmission","Passage en tubeless"];
    return ["Atelier (simulation)", `<p>Les fichiers du défi ne donnent pas la disponibilité atelier. Voici le parcours que nous proposons, sans réservation réelle.</p>
      <div class="choices" role="group" aria-label="Prestation souhaitée">${slots.map((x, i) => pressed("service", i, state.service, x)).join("")}</div>
      <p aria-live="polite">${state.service === null ? "Choisissez une prestation." : `Demande simulée : ${slots[state.service].toLowerCase()}, taille ${size().label}.`}</p>`];
  },
  avis: p => {
    const ranked = rankReviews(REVIEWS[p.id], advise(p.id, state).words, state.expert ? "expert" : "debutant");
    return ["Avis", `<p class="price">${p.note.toLocaleString("fr-FR")}/5</p><p>${p.nbAvis.toLocaleString("fr-FR")} avis (donnée du fichier).</p>
      <h3>${REVIEWS.fictifs ? "Exemples fictifs, triés selon votre profil" : "Avis triés selon votre profil"}</h3>
      <ol>${ranked.map(r => `<li>${esc(r.text)} <small>(${r.level === "expert" ? "expert" : "débutant"}${r.hits.length ? `, parle de : ${r.hits.join(", ")}` : ""})</small></li>`).join("")}</ol>`];
  }
};
const LAYOUT = { essentiel: ["achat","pointure","resistance","matiere","vie","accessoires","avis"],
  technique: ["achat","taille","anatomie","reglages","terrain","accessoires","atelier","vie","avis"] };

// Le profil place le bloc le plus utile juste après l'achat
function order(p) {
  const first = advise(p.id, state).first;
  return ["profil", "achat", first, ...LAYOUT[p.type].filter(k => k !== "achat" && k !== first)];
}
function sizeAdvice() {
  const out = $("#height-out"); if (!out) return;
  const h = Number(state.height);
  if (!state.height) return void (out.textContent = "Saisissez votre taille.");
  const fits = GUIDE.filter(([, a, b]) => h >= a && h <= b).map(g => g[0]);
  if (!fits.length) return void (out.textContent = "Hors du guide (154 à 200 cm) : demandez conseil en magasin.");
  // Entre deux tailles, la fiche conseille la plus petite
  out.innerHTML = `<p>Taille conseillée : <strong>${fits[0]}</strong>${fits[1] ? ` (entre ${fits[0]} et ${fits[1]}, la plus petite est plus confortable)` : ""}. Les jambes et les bras comptent aussi.</p><button data-size="${fits[0]}">Choisir la taille ${fits[0]}</button>`;
}
function shoeAdvice(value) {
  const n = Number(value), found = variant().sizes.find(s => { const [a, b] = s.label.split("/").map(Number); return n >= a && n <= b; });
  $("#shoe-out").textContent = !value ? "Saisissez votre pointure." : found ? `Taille conseillée : ${found.label}${found.available ? "" : " (indisponible sur ce modèle)"}.` : "Pointure hors des tailles proposées.";
}
const stopSpeech = () => { window.speechSynthesis?.cancel(); $("#speak").setAttribute("aria-pressed", "false"); };

function render() {
  const p = product(), t = TEXTS[p.id], active = document.activeElement;
  const key = active && ["size","qty","part","usage","product","service"].find(k => active.dataset?.[k] !== undefined);
  const again = active?.id ? `#${active.id}` : key ? `[data-${key}="${active.dataset[key]}"]` : active?.hasAttribute?.("data-buy") ? "[data-buy]" : null;
  document.documentElement.dataset.type = p.type;
  document.body.classList.toggle("calm", state.calm);
  document.title = `${t.short} · Musée 2046`;
  // Produit du quotidien : achat dès la bannière. Produit technique : grande mise en scène.
  const quick = p.type === "essentiel" && !state.calm;
  const card = k => { const [title, body] = BLOCKS[k](p);
    return `<section class="${["anatomie","reglages","vie","avis"].includes(k) ? "wide" : ""}${k === "achat" ? " buy" : ""}"><h2>${title}</h2>${body}</section>`; };
  const photo = `<div class="shot"><span class="fallback">Photo produit non chargée (connexion Internet requise)</span><img src="${esc(variant().image)}" alt="${esc(t.short)}, ${esc(variant().color)}" onload="this.previousElementSibling.remove()" onerror="this.remove()"></div>`;
  const actions = state.calm ? "" : `<p>${quick ? "" : '<a class="btn primary" href="#fiche">Choisir ma taille</a> '}<button data-tour="1">Écouter la fiche</button></p>`;
  const intro = `<p class="eyebrow">${esc(p.brand)}</p><h1>${esc(p.name)}</h1><p>${state.calm ? t.simple : state.expert ? t.expert : t.debutant}</p>${actions}`;
  const stats = `<ul class="stats" aria-label="Repères clés">${STATS[p.id].map(([v, l]) => `<li><strong>${v}</strong>${l}</li>`).join("")}</ul>`;
  const blocks = state.calm ? ["achat"] : order(p).filter(k => !(quick && k === "achat"));
  $("#contenu").innerHTML = `<div class="hero${quick ? " quick" : ""}"><div>${intro}${quick ? photo : ""}</div>${quick ? card("achat") : photo}</div>
    ${stats}<div class="grid" id="fiche">${blocks.map(card).join("")}</div>`;
  $("#products").innerHTML = PRODUCTS.map(x => pressed("product", x.id, state.id, TEXTS[x.id].short)).join("");
  $("#level").setAttribute("aria-pressed", state.expert);
  $("#calm").setAttribute("aria-pressed", state.calm);
  $("#cart").textContent = `Panier de démonstration : ${state.cart.length ? state.cart.join(" ; ") : "vide"}`;
  sizeAdvice();
  if ($("#shoe")) shoeAdvice(state.shoe);
  if (again) $(again)?.focus();
}

document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (b.id === "speak") {
    if (!window.speechSynthesis) return void ($("#status").textContent = "Synthèse vocale indisponible.");
    if (b.getAttribute("aria-pressed") === "true") return stopSpeech();
    const t = TEXTS[state.id];
    const u = new SpeechSynthesisUtterance(`${product().name}. ${state.calm ? t.simple : state.expert ? t.expert : t.debutant} Taille ${size().label}, ${size().price} euros.`);
    u.lang = "fr-FR"; u.onend = () => b.setAttribute("aria-pressed", "false");
    b.setAttribute("aria-pressed", "true");
    return speechSynthesis.speak(u);
  }
  if (PREFS.includes(b.id)) return void setPref(b.id, b.getAttribute("aria-pressed") !== "true");
  if (d.tour) return void $("#speak").click();
  stopSpeech();
  if (d.product) { Object.assign(state, { id: d.product, variant: 0, size: null, qty: 1 });
    try { history.replaceState(null, "", `?p=${d.product}`); } catch {} }
  if (d.size) state.size = d.size;
  if (d.qty) state.qty = Number(d.qty);
  if (d.part) state.part = d.part;
  if (d.usage) state.usage = d.usage;
  if (d.service) state.service = Number(d.service);
  if (b.hasAttribute("data-buy")) state.cart.push(`${TEXTS[state.id].short} ${size().label}${state.id === "chaussettes" ? `, ${state.qty} lot(s)` : ""}`);
  if (b.id === "level") state.expert = !state.expert;
  if (b.id === "calm") state.calm = !state.calm;
  render();
  if (b.id === "level") $("#status").textContent = state.expert ? "Mode expert activé." : "Mode débutant activé.";
  if (b.id === "calm") $("#status").textContent = state.calm ? "Lecture épurée activée." : "Lecture complète rétablie.";
});
document.addEventListener("input", e => {
  if (e.target.id === "height") { state.height = e.target.value; sizeAdvice(); }
  if (e.target.id === "shoe") { state.shoe = e.target.value; shoeAdvice(state.shoe); }
});
document.addEventListener("change", e => {
  const id = e.target.id;
  if (id === "variant") { state.variant = Number(e.target.value); state.size = null; render(); }
  if (id === "goal" || id === "freq") { state[id] = e.target.value; render(); $("#status").textContent = "Conseils, ordre de la page et avis mis à jour."; }
});
// Préférences d'affichage mémorisées sur cet appareil
const PREFS = ["big", "contrast", "space"];
function setPref(name, on) {
  document.documentElement.classList.toggle(name, on);
  $(`#${name}`).setAttribute("aria-pressed", on);
  try { localStorage.setItem(KEY + name, on ? "1" : ""); } catch {}
}
// Clés préfixées : en file://, tous les fichiers locaux partagent le même localStorage
// et d'anciennes valeurs « contrast », « big », « space » forçaient l'affichage noir et jaune.
const KEY = "cameleon2046.";
PREFS.forEach(n => { try { if (localStorage.getItem(KEY + n)) setPref(n, true); } catch {} });
render();
