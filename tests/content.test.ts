import test from "node:test";
import assert from "node:assert/strict";
import { LEGACY_SCENARIOS } from "../src/data/legacy-scenarios";
import { scanFlags } from "../src/lib/scan";

test("legacy educational scenarios retain one safe option each", () => {
  assert.equal(LEGACY_SCENARIOS.length, 5);
  for (const scenario of LEGACY_SCENARIOS) {
    assert.equal(scenario.options.length, 3);
    assert.equal(scenario.options.filter((option) => option.isCorrect).length, 1);
    assert.ok(scenario.options.find((option) => option.isCorrect)?.analysis);
  }
});

test("scanner detects all three warning groups in the original sample", () => {
  const flags = scanFlags("Khẩn: tài khoản khóa sau 15 phút. Bấm https://example.vip và gửi OTP.");
  assert.equal(flags.length, 3);
});

test("scanner does not label unknown content safe", () => {
  assert.deepEqual(scanFlags("Xin chào bạn"), []);
});
