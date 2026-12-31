// Kjør: node --test tests/*.mjs
import test from "node:test";
import assert from "node:assert/strict";
import m from "../muskler.js";

const hoved = navn => m.musklerFor(navn)?.hoved;

test("like ord havner på riktig muskel", () => {
  for (const [navn, forventet] of [
    ["Leg curl", "baksideLar"], ["Biceps curl", "biceps"], ["Leg press", "forsideLar"], ["Skulderpress", "fremreSkulder"],
    ["Benkpress", "bryst"], ["Bench press", "bryst"], ["Close grip bench press", "triceps"],
    ["Tåhev", "legger"], ["Sidehev", "sideSkulder"], ["Skulderhev", "trapes"], ["Beinhev", "mage"], ["Rygghev", "korsrygg"],
    ["Reverse flyes", "bakreSkulder"], ["Reverse pec deck", "bakreSkulder"], ["Cable flyes", "bryst"], ["Pec deck", "bryst"],
    ["Upright row", "sideSkulder"], ["Dumbbell row", "ovreRygg"], ["Nedtrekk", "lats"], ["Triceps pushdown", "triceps"],
    ["Triceps kickback", "triceps"], ["Cable kickback", "sete"], ["Chest press machine", "bryst"], ["Chins", "lats"], ["Knebøy", "forsideLar"], ["Rumensk markløft", "baksideLar"], ["Dips", "bryst"],
  ]) assert.equal(hoved(navn)?.[0], forventet, navn);
});

test("ukjent øvelse gjettes ikke", () => {
  assert.equal(m.musklerFor("Noe helt annet"), null);
  assert.deepEqual(m.musklerIOkt([{ ovelse: "Noe helt annet" }]), { liste: [], ukjente: ["Noe helt annet"] });
});

test("oppvarming telles ikke", () => {
  const { liste } = m.musklerIOkt([{ ovelse: "Benkpress", oppvarming: true }, { ovelse: "Benkpress" }, { ovelse: "Dips" }]);
  assert.equal(liste.find(g => g.id === "bryst").hoved, 2);
  assert.deepEqual([liste.find(g => g.id === "triceps").hoved, liste.find(g => g.id === "triceps").hjelp], [1, 1]);
});

test("alle muskler i listen har navn og er tegnet", () => {
  const tegnet = new Set([...m.FORSIDE, ...m.BAKSIDE].map(d => d[0]));
  for (const [, a, b] of m.OVELSER) for (const id of [...a, ...b]) assert.ok(m.MUSKLER[id] && tegnet.has(id), id);
  assert.deepEqual([...tegnet].sort(), Object.keys(m.MUSKLER).sort());
});
