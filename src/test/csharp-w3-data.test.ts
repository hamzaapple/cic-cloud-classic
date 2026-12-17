// @vitest-environment node
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { runCSharpCode } from "../lib/csharp-runner";
import type { W3Lesson, W3ExerciseTopic } from "../data/csharp-w3-types";

const dataDir = path.resolve(process.cwd(), "public/data/csharp");
const lessons: W3Lesson[] = JSON.parse(fs.readFileSync(path.join(dataDir, "w3-lessons.json"), "utf8"));
const exercises: W3ExerciseTopic[] = JSON.parse(fs.readFileSync(path.join(dataDir, "w3-exercises.json"), "utf8"));
const demos: Record<string, string> = JSON.parse(fs.readFileSync(path.join(dataDir, "w3-demos.json"), "utf8"));

describe("W3Schools C# Complete Replica Datasets", () => {
  it("contains all 137 lessons with zero empty blocks and includes C# Logical Operators", () => {
    expect(lessons.length).toBe(137);
    expect(lessons.every((l) => Array.isArray(l.blocks) && l.blocks.length > 0)).toBe(true);

    const logical = lessons.find((l) => l.slug === "cs_operators_logical.php");
    expect(logical).toBeDefined();
    expect(logical?.id).toBe("operators-logical");
    expect(logical?.exerciseTopic).toBe("operators_logical");
    expect(logical?.demoIds).toEqual(["demo_oper_logical1", "demo_oper_logical2", "demo_oper_logical3"]);
  });

  it("contains all 85 W3Schools exercise topics (438 questions) with valid schemas", () => {
    expect(exercises.length).toBe(85);
    const allQ = exercises.flatMap((e) => e.questions);
    expect(allQ.length).toBe(438);

    for (const topic of exercises) {
      expect(topic.lessonId).toBeTruthy();
      for (const q of topic.questions) {
        if (q.type === "mcq") {
          expect(q.options.length).toBeGreaterThanOrEqual(2);
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThan(q.options.length);
        } else if (q.type === "dragdrop") {
          expect(q.codeTemplate).toContain("___");
          expect(q.correctIndices.length).toBeGreaterThanOrEqual(1);
          expect(q.options.length).toBeGreaterThanOrEqual(2);
        } else if (q.type === "fillblank") {
          expect(q.lengths.length).toBeGreaterThanOrEqual(1);
          expect(q.answers.length).toBe(q.lengths.length);
        }
      }
    }

    const logEx = exercises.find((e) => e.topicSlug === "operators_logical");
    expect(logEx?.questions.length).toBe(5);
    expect(logEx?.questions[0].type).toBe("dragdrop");
  });

  it("contains all 352 runnable trycs demos and executes Logical Operators demos cleanly", () => {
    expect(Object.keys(demos).length).toBe(352);

    const r1 = runCSharpCode(demos["demo_oper_logical1"]);
    const r2 = runCSharpCode(demos["demo_oper_logical2"]);
    const r3 = runCSharpCode(demos["demo_oper_logical3"]);

    expect(r1.ok).toBe(true);
    expect(r1.output.trim()).toBe("True");
    expect(r2.ok).toBe(true);
    expect(r2.output.trim()).toBe("True");
    expect(r3.ok).toBe(true);
    expect(r3.output.trim()).toBe("False");
  });
});
