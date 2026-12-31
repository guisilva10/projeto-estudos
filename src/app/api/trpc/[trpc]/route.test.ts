import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { CreateTaskUseCase } from "@/features/tasks/application/create-task";
import {
  EMPTY_TITLE_MESSAGE,
  type Task,
  TITLE_TOO_LONG_MESSAGE,
} from "@/features/tasks/domain/entities/task";
import { GET, POST } from "./route";

const fake = vi.hoisted(() => {
  const tasks = new Map<string, Task>();
  const counts = new Map<string, number>();

  return {
    tasks,
    counts,
    prisma: {
      task: {
        create: vi.fn(async ({ data }: { data: Task }) => {
          tasks.set(data.id, data);
        }),
        findMany: vi.fn(async () => [...tasks.values()]),
        findUnique: vi.fn(
          async ({ where }: { where: { id: string } }) =>
            tasks.get(where.id) ?? null,
        ),
        update: vi.fn(),
        delete: vi.fn(),
      },
      rateLimit: {
        deleteMany: vi.fn(),
        upsert: vi.fn(async ({ where }: { where: { key: string } }) => {
          const count = (counts.get(where.key) ?? 0) + 1;
          counts.set(where.key, count);
          return { count };
        }),
      },
    },
  };
});

vi.mock("@/shared/infrastructure/prisma", () => ({ prisma: fake.prisma }));

const BASE_URL = "http://localhost/api/trpc";
const UNKNOWN_ID = "3f2b8c1a-9d4e-4f6a-8b2c-1a2b3c4d5e6f";
const RATE_LIMIT_MESSAGE =
  "Muitos pedidos seguidos. Espere um minuto e tente de novo";

async function send(response: Promise<Response>) {
  const res = await response;
  const text = await res.text();

  return { status: res.status, text, body: JSON.parse(text) };
}

function list() {
  return send(GET(new Request(`${BASE_URL}/task.list`)));
}

function mutate(procedure: string, input: unknown) {
  return send(
    POST(
      new Request(`${BASE_URL}/task.${procedure}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      }),
    ),
  );
}

function create(title = "Estudar") {
  return mutate("create", { title, priority: "low", dueDate: null });
}

function addTask(status: Task["status"]) {
  fake.tasks.set(UNKNOWN_ID, {
    id: UNKNOWN_ID,
    title: "Estudar",
    status,
    priority: "low",
    dueDate: null,
    createdAt: new Date(),
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-01-10T12:00:00Z"));
  fake.tasks.clear();
  fake.counts.clear();
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
});

describe("input validation", () => {
  test.each(["complete", "reopen", "remove"])(
    "%s rejects a non UUID id before reaching the repository",
    async (procedure) => {
      const { status, body } = await mutate(procedure, { id: "1" });

      expect(status).toBe(400);
      expect(body.error.data.code).toBe("BAD_REQUEST");
      expect(body.error.message).toBe("Identificador de tarefa inválido");
      expect(fake.prisma.task.findUnique).not.toHaveBeenCalled();
    },
  );

  test.each([
    ["   ", EMPTY_TITLE_MESSAGE],
    ["a".repeat(121), TITLE_TOO_LONG_MESSAGE],
  ])("returns the domain message for title %j", async (title, message) => {
    const execute = vi.spyOn(CreateTaskUseCase.prototype, "execute");
    const { status, body } = await create(title);

    expect(status).toBe(400);
    expect(body.error.message).toBe(message);
    // The domain rejects with the same message, so prove Zod stopped it first.
    expect(execute).not.toHaveBeenCalled();
    expect(console.error).not.toHaveBeenCalled();
  });

  test("accepts 120 characters surrounded by spaces", async () => {
    const title = "a".repeat(120);
    const { status, body } = await create(`  ${title}  `);

    expect(status).toBe(200);
    expect(body.result.data.title).toBe(title);
  });
});

describe("errors", () => {
  test("hides internal errors from the client and logs them", async () => {
    const failure = new Error("SQLITE_CANTOPEN /srv/secret.db");
    fake.prisma.task.findMany.mockRejectedValueOnce(failure);

    const { status, text, body } = await list();

    expect(status).toBe(500);
    expect(body.error.message).toBe(
      "Algo deu errado. Tente de novo em instantes",
    );
    expect(text).not.toContain("SQLITE_CANTOPEN");
    expect(text).not.toContain("secret.db");
    expect(console.error).toHaveBeenCalledWith(
      "tRPC internal error",
      { path: "task.list", type: "query" },
      failure,
    );
  });

  test("keeps the NOT_FOUND message", async () => {
    const { status, body } = await mutate("complete", { id: UNKNOWN_ID });

    expect(status).toBe(404);
    expect(body.error.message).toBe("Tarefa não encontrada");
  });

  test("keeps the CONFLICT message", async () => {
    addTask("done");

    const { status, body } = await mutate("complete", { id: UNKNOWN_ID });

    expect(status).toBe(409);
    expect(body.error.message).toBe("Esta tarefa já foi concluída");
  });
});

describe("rate limit", () => {
  test("blocks the 11th write without blocking reads", async () => {
    for (let i = 0; i < 10; i++) {
      expect((await create()).status).toBe(200);
    }

    const { status, body } = await create();

    expect(status).toBe(429);
    expect(body.error.data.code).toBe("TOO_MANY_REQUESTS");
    expect(body.error.message).toBe(RATE_LIMIT_MESSAGE);
    expect((await list()).status).toBe(200);
  });

  test("blocks the 121st read without blocking writes", async () => {
    for (let i = 0; i < 120; i++) {
      expect((await list()).status).toBe(200);
    }

    expect((await list()).status).toBe(429);
    expect((await create()).status).toBe(200);
  });
});
