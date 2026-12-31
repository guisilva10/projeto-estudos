import { describe, expect, test } from "vitest";
import {
  completeTask,
  createTask,
  EMPTY_TITLE_MESSAGE,
  isOverdue,
  MAX_TITLE_LENGTH,
  reopenTask,
  TITLE_TOO_LONG_MESSAGE,
} from "./task";

const input = {
  id: "1",
  title: "Estudar",
  priority: "medium",
  dueDate: null,
  createdAt: new Date("2026-01-10T12:00:00Z"),
} as const;

describe("createTask", () => {
  test("trims the title and starts as todo", () => {
    const task = createTask({ ...input, title: "  Estudar  " });

    expect(task).toMatchObject({ title: "Estudar", status: "todo" });
  });

  test.each(["", "   "])("rejects the blank title %j", (title) => {
    expect(() => createTask({ ...input, title })).toThrow(EMPTY_TITLE_MESSAGE);
  });

  test("accepts the maximum length, measured after trim", () => {
    const title = "a".repeat(MAX_TITLE_LENGTH);

    expect(createTask({ ...input, title: ` ${title} ` }).title).toBe(title);
  });

  test("rejects one character over the maximum", () => {
    const title = "a".repeat(MAX_TITLE_LENGTH + 1);

    expect(() => createTask({ ...input, title })).toThrow(
      TITLE_TOO_LONG_MESSAGE,
    );
  });
});

describe("status changes", () => {
  test("completes without mutating the original", () => {
    const task = Object.freeze(createTask(input));

    expect(completeTask(task).status).toBe("done");
    expect(task.status).toBe("todo");
  });

  test("reopens without mutating the original", () => {
    const done = Object.freeze(completeTask(createTask(input)));

    expect(reopenTask(done).status).toBe("todo");
    expect(done.status).toBe("done");
  });

  test("rejects completing twice and reopening an open task", () => {
    const task = createTask(input);

    expect(() => completeTask(completeTask(task))).toThrow("já foi concluída");
    expect(() => reopenTask(task)).toThrow("ainda não foi concluída");
  });
});

describe("isOverdue", () => {
  const today = "2026-01-10";

  test.each([
    ["past due date", "todo", "2026-01-09", true],
    ["due today", "todo", today, false],
    ["future due date", "in_progress", "2026-01-11", false],
    ["no due date", "todo", null, false],
    ["done task", "done", "2026-01-09", false],
  ] as const)("%s", (_, status, dueDate, expected) => {
    expect(isOverdue({ status, dueDate }, today)).toBe(expected);
  });
});
