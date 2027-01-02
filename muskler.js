// Hvilke muskler en øvelse trener, og tegningen av kroppen.
// Listen er generell: den dekker vanlige øvelser på norsk og engelsk, ikke bare de som er logget.

const MUSKLER = {
  bryst: "Bryst", fremreSkulder: "Fremre skulder", sideSkulder: "Midtre skulder", bakreSkulder: "Bakre skulder",
  trapes: "Trapes", ovreRygg: "Øvre rygg", lats: "Lats", korsrygg: "Korsrygg",
  biceps: "Biceps", triceps: "Triceps", underarm: "Underarm",
  mage: "Mage", skraMage: "Skrå mage",
  sete: "Sete", forsideLar: "Forside lår", baksideLar: "Bakside lår", innsideLar: "Innside lår", legger: "Legger",
};

// [mønster, hovedmuskler, hjelpemuskler]. Første treff gjelder, så det mest spesielle står øverst.
const OVELSER = [
  // Bein, før de generelle ordene «press», «curl» og «hev»
  [/calf|calves|tåhev|legghev|leggpress/, ["legger"], []],
  [/nordic|(leg|ham(string)?|bein|ben|lår).?curl|lårcurl/, ["baksideLar"], ["legger"]],
  [/(leg|bein|ben|kne).?(extension|ekstensjon|spark|strekk)/, ["forsideLar"], []],
  [/leg press|beinpress|benpress(?! ?m)|hack/, ["forsideLar"], ["sete", "innsideLar"]],
  [/adductor|adduktor|innside lår/, ["innsideLar"], []],
  [/abduct|abduktor|lateral band|monster walk|clamshell/, ["sete"], []],
  [/hip.?thrust|glute|hofteløft|seteløft|(?<!tri.*)kickback/, ["sete"], ["baksideLar"]],
  [/bulgar|split squat|lunge|utfall|step.?up/, ["forsideLar", "sete"], ["baksideLar", "innsideLar"]],
  [/squat|knebøy/, ["forsideLar", "sete"], ["innsideLar", "korsrygg"]],
  [/(rumensk|romanian|stiff|strak).*(mark|dead|løft)|\brdl\b/, ["baksideLar", "sete"], ["korsrygg"]],
  [/deadlift|markløft/, ["sete", "baksideLar", "korsrygg"], ["trapes", "ovreRygg", "underarm", "forsideLar"]],
  [/good.?morning/, ["baksideLar", "korsrygg"], ["sete"]],
  [/rygghev|back extension|hyperext|ryggstrekk/, ["korsrygg"], ["sete", "baksideLar"]],

  // Mage
  [/side.?bend|sideplank|side plank|russian twist|oblique|woodchop|pallof/, ["skraMage"], ["mage"]],
  [/crunch|sit.?up|plank|ab.?wheel|magerull|leg raise|knee raise|beinhev|benhev|kneløft|mage/, ["mage"], ["skraMage"]],

  // Skuldre og trapes
  [/face.?pull/, ["bakreSkulder"], ["ovreRygg", "trapes"]],
  [/(reverse|omvendt|rear|bakre).*(fly|flies|delt|pec|skulder)|(fly|flies).*(reverse|omvendt)/, ["bakreSkulder"], ["ovreRygg"]],
  [/shrug|skulderhev/, ["trapes"], ["underarm"]],
  [/upright row|stående roing/, ["sideSkulder", "trapes"], ["biceps"]],
  [/lateral.?raise|side.?raise|sidehev|side.?løft/, ["sideSkulder"], ["trapes"]],
  [/front.?raise|fronthev|frontløft/, ["fremreSkulder"], ["sideSkulder"]],
  [/shoulder.?press|skulderpress|military|militærpress|overhead press|\bohp\b|arnold/, ["fremreSkulder"], ["sideSkulder", "triceps"]],

  // Armer
  [/close.?grip.*(bench|press)|smal.*benk/, ["triceps"], ["bryst", "fremreSkulder"]],
  [/triceps|push.?down|skull.?crusher|fransk press|french press/, ["triceps"], []],
  [/wrist|håndledd|farmer/, ["underarm"], []],
  [/hammer|reverse curl/, ["biceps", "underarm"], []],
  [/curl|biceps/, ["biceps"], ["underarm"]],

  // Rygg
  [/pull.?over/, ["lats"], ["bryst", "triceps"]],
  [/pull.?down|pull.?up|pullup|\bchins?\b|nedtrekk/, ["lats"], ["ovreRygg", "biceps"]],
  [/t.?bar|bent.?over|barbell row|stangroing|foroverbøyd/, ["ovreRygg", "lats"], ["bakreSkulder", "biceps", "korsrygg"]],
  [/\brow(s|ing)?\b|roing/, ["ovreRygg", "lats"], ["bakreSkulder", "biceps"]],

  // Bryst
  [/\bdips?\b/, ["bryst", "triceps"], ["fremreSkulder"]],
  [/\bfly(e|es|s)?\b|flies|\bpec\b|cross.?over/, ["bryst"], ["fremreSkulder"]],
  [/bench|benk|chest|bryst|push.?up|armheving|incline|decline/, ["bryst"], ["fremreSkulder", "triceps"]],
];

function musklerFor(ovelse) {
  const navn = String(ovelse).normalize("NFC").toLowerCase();
  const treff = OVELSER.find(([monster]) => monster.test(navn));
  return treff ? { hoved: treff[1], hjelp: treff[2] } : null;
}

// Teller arbeidssett per muskelgruppe. Oppvarming telles ikke, som ellers i appen.
function musklerIOkt(sett) {
  const grupper = new Map(), ukjente = new Set();
  for (const s of sett) {
    if (s.oppvarming) continue;
    const m = musklerFor(s.ovelse);
    if (!m) { ukjente.add(s.ovelse); continue; }
    for (const type of ["hoved", "hjelp"]) for (const id of m[type]) {
      if (!grupper.has(id)) grupper.set(id, { id, hoved: 0, hjelp: 0, ovelser: new Set() });
      const g = grupper.get(id);
      g[type]++; g.ovelser.add(s.ovelse);
    }
  }
  const liste = [...grupper.values()].map(g => ({ ...g, ovelser: [...g.ovelser] }))
    .sort((a, b) => b.hoved - a.hoved || b.hjelp - a.hjelp);
  return { liste, ukjente: [...ukjente] };
}

// ---------- tegningen ----------
// Høyre halvdel, med midtlinjen på x = 0. Venstre side er den samme, speilvendt.
const OMRISS = "M0 8C10 8 15 17 15 28C15 38 11 46 8 50L9 59C14 66 28 67 38 71C48 75 53 86 53 99C54 112 58 122 60 138C62 150 67 170 69 190C70 200 71 208 72 216C75 224 74 238 69 244C65 246 62 238 62 228L60 216C56 200 50 182 47 164C44 150 41 134 38 117C36 133 29 146 28 160C28 175 34 190 35 208C37 235 34 265 30 295C29 308 31 320 31 335C31 355 25 375 22 396C22 402 27 410 27 415C21 418 10 417 8 412C7 405 9 398 9 392C7 370 6 350 8 330C9 315 8 300 7 290C5 265 2 240 1.5 222L0 220Z";
const UNDERARM = "M48 161C52 157 57 155 60 150C64 166 67 186 69 208C67 212 64 212 62 209C57 193 51 178 48 161Z";
const FORSIDE = [
  ["trapes", "M9.5 61C15 67 24 68 31 71L14 75C9 73 7.5 67 9.5 61Z"],
  ["bryst", "M1.2 80C9 75 24 74 31 78C36 86 37 98 34 107C27 116 10 116 1.2 110Z"],
  ["fremreSkulder", "M32 73C38 72 42 75 43 80C44 91 42 101 38.5 109C38.5 96 37 84 32 73Z"],
  ["sideSkulder", "M43.5 75.5C50 79 53 90 52 105C50 109 46 111 42 112C45 100 46 87 43.5 75.5Z"],
  ["biceps", "M41 115C45 114 50 112 53 108C56 121 58 134 57 147C54 154 49 154 47.5 149C44 138 42 127 41 115Z"],
  ["underarm", UNDERARM],
  ["mage", "M1.2 115C7 118 12 119 17 118C18.5 138 17 166 14 190C10 202 5 210 1.2 213Z"],
  ["skraMage", "M20 118C26 117 31 114 35 111C33 131 27 146 26 160C26 175 30 186 32.5 197L17 199C20 172 21 144 20 118Z"],
  ["innsideLar", "M3 224C7 220 12 217 17 215C13 231 10 250 9 270C6 255 3.5 239 3 224Z"],
  ["forsideLar", "M33 204C36 230 33 264 28.5 288C24 297 14 297 10.5 288C10 268 14 240 20 217C24 210 29 206 33 204Z"],
  ["legger", "M28 316C31 332 28 354 21.5 384C18.5 372 18.5 344 21 322ZM10 320C14 332 15 352 11 380C8 360 7.5 338 10 320Z"],
];
const BAKSIDE = [
  ["trapes", "M1.2 55L8 60C14 67 26 69 35 72C27 78 14 81 1.2 81Z"],
  ["ovreRygg", "M1.2 84C14 84 24 82 32 78C35 86 34 94 31 100C20 105 8 117 1.2 133Z"],
  ["bakreSkulder", "M36 74C41 75 44 78 45 82C46 92 45 101 42 109C39 104 38 100 36 94C36 87 35 81 34 78Z"],
  ["sideSkulder", "M46 79C51 84 53 93 52.5 104C50 108 47 110 44.5 110C47 100 48 90 46 79Z"],
  ["lats", "M32 103C35 104 37 108 37.5 114C36 131 29 146 27 159C19 158 10 150 3.5 137C10 119 21 107 32 103Z"],
  ["korsrygg", "M1.2 139C8 151 16 159 26 163C26 173 28 180 29.5 187C19 185 8 188 1.2 193Z"],
  ["triceps", "M41 113C46 113 50 111 53 107C56 121 59 134 59 146C55 153 50 153 48 150C44 138 42 126 41 113Z"],
  ["underarm", UNDERARM],
  ["sete", "M1.2 197C10 190 22 188 31 191C35 201 36 212 34.5 222C26 231 10 231 1.5 222Z"],
  ["baksideLar", "M4 230C14 235 26 233 34.5 227C35 250 33 272 28.5 292C22 299 14 297 9 290C7 270 4.5 250 4 230Z"],
  ["legger", "M9.5 312C15 305 24 305 28 314C31 332 28 350 22 368C18 373 14 373 11 368C7.5 350 7 330 9.5 312Z"],
];

// niva: { muskel: "hoved" | "hjelp" }. Resten tegnes som ikke trent.
function tegnKroppSvg(niva, valgt, beskrivelse = "Kroppen forfra og bakfra med musklene du trente") {
  const halvdel = deler => `<path class="omriss" d="${OMRISS}"/>` + deler.map(([id, d]) =>
    `<path class="muskel ${niva[id] || ""}${id === valgt ? " valgt" : ""}" data-muskel="${id}" d="${d}"/>`).join("");
  const figur = (deler, x, navn) => `<g transform="translate(${x} 0)"><g>${halvdel(deler)}</g>
    <g transform="scale(-1 1)">${halvdel(deler)}</g><text y="440" text-anchor="middle">${navn}</text></g>`;
  return `<svg class="kropp" viewBox="0 0 340 446" role="img" aria-label="${beskrivelse}">
    ${figur(FORSIDE, 85, "Forside")}${figur(BAKSIDE, 255, "Bakside")}</svg>`;
}

if (typeof module !== "undefined") module.exports = { MUSKLER, OVELSER, FORSIDE, BAKSIDE, musklerFor, musklerIOkt, tegnKroppSvg };
