// Programfanen: øvelsesbank, ferdige programmer og forslag etter hva man vil trene.
// Navnene må gi treff i muskler.js, ellers kommer de ikke med på kroppen (testes i tests/program.test.mjs).

const GRUPPER = {
  bryst: { navn: "Bryst", muskler: ["bryst"] },
  rygg: { navn: "Rygg", muskler: ["lats", "ovreRygg", "trapes", "korsrygg"] },
  sete: { navn: "Sete", muskler: ["sete"] },
  lar: { navn: "Lår", muskler: ["forsideLar", "baksideLar", "innsideLar"] },
  skuldre: { navn: "Skuldre", muskler: ["fremreSkulder", "sideSkulder", "bakreSkulder"] },
  armer: { navn: "Armer", muskler: ["biceps", "triceps", "underarm"] },
  legger: { navn: "Legger", muskler: ["legger"] },
  mage: { navn: "Mage", muskler: ["mage", "skraMage"] },
};

// [navn, reps, kroppsvekt]. De tyngste øvelsene står først, og det er også rekkefølgen i økta.
const OVELSESBANK = {
  bryst: [["Benkpress", "6–10"], ["Brystpress i maskin", "8–12"], ["Skrå benkpress med manualer", "8–12"], ["Armhevinger", "8–15", true], ["Flyes i kabel", "10–15"]],
  rygg: [["Nedtrekk", "8–12"], ["Stangroing", "8–10"], ["Sittende roing", "8–12"], ["Enarms manualroing", "8–12"], ["Pullups med strikk", "6–10", true], ["Pullover i kabel", "10–15"], ["Rygghev", "10–15", true]],
  sete: [["Hip thrust", "8–12"], ["Bulgarske utfall", "8–12"], ["Step up", "8–12"], ["Kickback i kabel", "10–15"], ["Abduktor i maskin", "12–15"]],
  lar: [["Knebøy", "6–10"], ["Rumensk markløft", "8–10"], ["Beinpress", "8–12"], ["Goblet squat", "8–12"], ["Gående utfall", "10–12"], ["Lårcurl", "10–12"], ["Leg extension", "10–15"], ["Adduktor i maskin", "12–15"]],
  skuldre: [["Skulderpress med manualer", "8–12"], ["Skulderpress i maskin", "8–12"], ["Sidehev", "12–15"], ["Reverse flyes", "12–15"], ["Face pull", "12–15"]],
  armer: [["Biceps curl", "8–12"], ["Triceps pushdown", "10–12"], ["Hammercurl", "8–12"], ["Fransk press", "10–12"], ["Preacher curl", "10–12"]],
  legger: [["Stående tåhev", "10–15"], ["Sittende tåhev", "12–15"], ["Tåhev i beinpress", "12–15"]],
  mage: [["Kabelcrunch", "10–15"], ["Beinhev", "8–15", true], ["Crunches", "12–20", true], ["Russian twist", "12–20", true], ["Pallof press", "10–12"]],
};
const BANK = new Map(Object.values(OVELSESBANK).flat().map(([navn, reps, kroppsvekt]) => [navn, { navn, reps, kroppsvekt: !!kroppsvekt }]));
const medSett = (navn, sett) => ({ navn, sett, reps: BANK.get(navn)?.reps ?? "8–12" });

const PROGRAMMER = [
  { dag: "Overkropp", beskrivelse: "Bryst, rygg, skuldre og armer", varianter: [
    { navn: "Overkropp i apparater", ovelser: [["Brystpress i maskin", 3], ["Nedtrekk", 3], ["Skulderpress i maskin", 3], ["Sittende roing", 3], ["Biceps curl", 2], ["Triceps pushdown", 2]] },
    { navn: "Overkropp med frivekter", ovelser: [["Benkpress", 3], ["Enarms manualroing", 3], ["Skulderpress med manualer", 3], ["Sidehev", 3], ["Hammercurl", 2], ["Fransk press", 2]] }] },
  { dag: "Underkropp", beskrivelse: "Mest sete og bakside lår", varianter: [
    { navn: "Underkropp i apparater", ovelser: [["Hip thrust", 3], ["Beinpress", 3], ["Lårcurl", 3], ["Kickback i kabel", 2], ["Abduktor i maskin", 2]] },
    { navn: "Underkropp med frivekter", ovelser: [["Hip thrust", 3], ["Rumensk markløft", 3], ["Bulgarske utfall", 3], ["Goblet squat", 2], ["Stående tåhev", 2]] }] },
  { dag: "Rygg", beskrivelse: "Lats, øvre rygg og korsrygg", varianter: [
    { navn: "Rygg i apparater", ovelser: [["Nedtrekk", 3], ["Sittende roing", 3], ["Pullover i kabel", 3], ["Face pull", 3], ["Rygghev", 2]] },
    { navn: "Rygg med frivekter", ovelser: [["Stangroing", 3], ["Pullups med strikk", 3], ["Enarms manualroing", 3], ["Reverse flyes", 3], ["Rygghev", 2]] }] },
  { dag: "Bein", beskrivelse: "Mest forside lår og legger", varianter: [
    { navn: "Bein i apparater", ovelser: [["Beinpress", 3], ["Leg extension", 3], ["Lårcurl", 3], ["Adduktor i maskin", 2], ["Sittende tåhev", 3]] },
    { navn: "Bein med frivekter", ovelser: [["Knebøy", 3], ["Rumensk markløft", 3], ["Gående utfall", 3], ["Stående tåhev", 3]] }] },
].map(d => ({ ...d, varianter: d.varianter.map(v => ({ navn: v.navn, ovelser: v.ovelser.map(o => medSett(...o)) })) }));

// Forslag til økt for gruppene som er valgt. «runde» bytter til andre øvelser i samme gruppe.
function foreslaOkt(grupper, runde = 0) {
  const valgte = Object.keys(GRUPPER).filter(g => grupper.includes(g));
  const antall = [0, 5, 3, 2, 2][valgte.length] ?? 1;
  return valgte.flatMap(g => {
    const bank = OVELSESBANK[g], n = Math.min(antall, bank.length);
    const plasser = new Set(Array.from({ length: n }, (_, i) => (runde * n + i) % bank.length));
    return bank.filter((_, i) => plasser.has(i)).map(([navn]) => medSett(navn, 3));
  });
}

// Det som lagres: uten tomme øvelser, med fornuftige grenser.
function ryddPlan({ navn, ovelser }) {
  return {
    navn: String(navn ?? "").trim().slice(0, 60),
    ovelser: ovelser.map(o => ({
      navn: String(o.navn ?? "").trim().slice(0, 80),
      sett: Math.min(10, Math.max(1, Math.round(+o.sett) || 3)),
      reps: String(o.reps ?? "").trim().slice(0, 12),
    })).filter(o => o.navn).slice(0, 20),
  };
}

if (typeof module !== "undefined") module.exports = { GRUPPER, OVELSESBANK, BANK, PROGRAMMER, foreslaOkt, ryddPlan };
