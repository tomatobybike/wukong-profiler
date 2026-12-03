/**
 * @file: hot.test.mjs
 * @description: 测试 HOT 检测 & CI exit code
 * @author: King Monkey
 * @created: 2025-12-26 00:15
 */

import test from "node:test";
import assert from "node:assert/strict";
import { createProfiler } from "../src/index.mjs";

test.beforeEach(() => {
  process.exitCode = undefined;
});

test.afterEach(() => {
  process.exitCode = undefined;
});

test("detect HOT step", () => {
  // 可控时钟（bigint 纳秒）：hot-step 10ms，cold-step 1ms，
  // 避免真实耗时受并行测试 CPU 竞争影响导致 flaky。
  let clock = 0n;

  const profiler = createProfiler({
    flame: true,
    hotThreshold: 0.5,
    failOnHot: true,
    captureSource: false,
    getNow: () => clock,
  });

  profiler.step("hot-step", () => {
    clock += 10_000_000n;
  });

  profiler.step("cold-step", () => {
    clock += 1_000_000n;
  });

  profiler.end();

  assert.equal(process.exitCode, 1);
});
