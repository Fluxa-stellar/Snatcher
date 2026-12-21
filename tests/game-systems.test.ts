import assert from "node:assert/strict";
import test from "node:test";
import { ComboSystem } from "../src/game-engine/systems/ComboSystem.ts";
import { ScoringSystem } from "../src/game-engine/systems/ScoringSystem.ts";
import { SpawnSystem } from "../src/game-engine/systems/SpawnSystem.ts";
import { TimerSystem } from "../src/game-engine/systems/TimerSystem.ts";

test("combo multiplier rises every five catches and resets after a miss", () => {
  const combo = new ComboSystem();
  for (let hit = 0; hit < 5; hit += 1) {
    assert.equal(combo.hit().multiplier, 1);
  }
  assert.deepEqual(combo.hit(), { combo: 6, multiplier: 2 });
  combo.miss();
  assert.equal(combo.combo, 0);
  assert.equal(combo.multiplier, 1);
  assert.equal(combo.maxCombo, 6);
});

test("scoring applies combos, bonus boost, and a zero score floor", () => {
  const scoring = new ScoringSystem();
  assert.equal(scoring.award("regular", 2, false), 20);
  assert.equal(scoring.award("golden", 2, true), 120);
  assert.equal(scoring.score, 140);
  assert.equal(scoring.penalize(), -20);
  assert.equal(scoring.score, 120);

  const emptyScore = new ScoringSystem();
  assert.equal(emptyScore.penalize(), 0);
  assert.equal(emptyScore.score, 0);
});

test("timer clamps at zero and reports second changes", () => {
  const timer = new TimerSystem(2);
  assert.deepEqual(timer.advance(1250), {
    secondsLeft: 1,
    secondChanged: true,
    finished: false,
  });
  assert.deepEqual(timer.advance(1000), {
    secondsLeft: 0,
    secondChanged: true,
    finished: true,
  });
  assert.equal(timer.advance(100).secondsLeft, 0);
});

test("spawning uses weighted token ranges and avoids consecutive holes", () => {
  const spawn = new SpawnSystem();
  assert.equal(spawn.chooseToken(0.1), "regular");
  assert.equal(spawn.chooseToken(0.75), "golden");
  assert.equal(spawn.chooseToken(0.9), "penalty");
  assert.equal(spawn.chooseToken(0.98), "bonus");
  assert.equal(spawn.chooseHole([0, 1], 0), 0);
  assert.equal(spawn.chooseHole([0, 1], 0), 1);
  assert.equal(spawn.chooseHole([], 0), null);
});
