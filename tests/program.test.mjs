import test from "node:test";
import assert from "node:assert/strict";
import p from "../program.js";
import m from "../muskler.js";

test("hver øvelse i banken trener gruppen den står i", () => {
  for (const [g, liste] of Object.entries(p.OVELSESBANK)) for (const [navn] of liste)
    assert.ok(m.musklerFor(navn)?.hoved.some(x => p.GRUPPER[g].muskler.includes(x)), `${navn} (${g})`);
});

test("gruppene dekker hver muskel nøyaktig én gang", () => {
  assert.deepEqual(Object.values(p.GRUPPER).flatMap(g => g.muskler).sort(), Object.keys(m.MUSKLER).sort());
});

test("programmene bruker bare øvelser fra banken, uten gjentakelser", () => {
  for (const v of p.PROGRAMMER.flatMap(d => d.varianter)) {
    for (const o of v.ovelser) assert.ok(p.BANK.has(o.navn), o.navn);
    assert.equal(new Set(v.ovelser.map(o => o.navn)).size, v.ovelser.length, v.navn);
  }
});

test("forslag dekker alt som er valgt, og «andre øvelser» gir noe nytt", () => {
  assert.deepEqual(p.foreslaOkt([]), []);
  for (let n = 1; n <= 8; n++) {
    const valgte = Object.keys(p.GRUPPER).slice(0, n), navn = p.foreslaOkt(valgte).map(o => o.navn);
    for (const g of valgte) assert.ok(p.OVELSESBANK[g].some(([x]) => navn.includes(x)), g);
    assert.ok(navn.length <= 8 && new Set(navn).size === navn.length);
  }
  assert.notDeepEqual(p.foreslaOkt(["rygg", "lar"], 1), p.foreslaOkt(["rygg", "lar"], 0));
});

test("egen plan ryddes før lagring", () => {
  assert.deepEqual(p.ryddPlan({ navn: "  Min ", ovelser: [{ navn: " " }, { navn: "Knebøy", sett: "99", reps: "5" }, { navn: "X", sett: "" }] }),
    { navn: "Min", ovelser: [{ navn: "Knebøy", sett: 10, reps: "5" }, { navn: "X", sett: 3, reps: "" }] });
});
