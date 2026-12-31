import {
  InvalidTaskTitleError,
  TaskAlreadyDoneError,
  TaskNotDone,
} from "../errors/task-errors";

export const MAX_TITLE_LENGTH = 120;
export const EMPTY_TITLE_MESSAGE = "Digite um título para a tarefa";
export const TITLE_TOO_LONG_MESSAGE = `O título pode ter no máximo ${MAX_TITLE_LENGTH} caracteres`;

export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  readonly id: string;
  readonly title: string;
  readonly status: TaskStatus;
  readonly priority: TaskPriority;
  readonly dueDate: string | null;
  readonly createdAt: Date;
};

type CreateTaskInput = Pick<
  Task,
  "id" | "title" | "createdAt" | "priority" | "dueDate"
>;

export function createTask(input: CreateTaskInput): Task {
  const title = input.title.trim();

  if (title.length > MAX_TITLE_LENGTH) {
    throw new InvalidTaskTitleError(TITLE_TOO_LONG_MESSAGE);
  }

  if (title === "") {
    throw new InvalidTaskTitleError(EMPTY_TITLE_MESSAGE);
  }

  return {
    id: input.id,
    title: title,
    status: "todo",
    priority: input.priority,
    dueDate: input.dueDate,
    createdAt: input.createdAt,
  };
}

export function completeTask(task: Task): Task {
  if (task.status === "done") {
    throw new TaskAlreadyDoneError("Esta tarefa já foi concluída");
  }

  return { ...task, status: "done" };
}

export function reopenTask(task: Task): Task {
  if (task.status !== "done") {
    throw new TaskNotDone("Essa tarefa ainda não foi concluída");
  }

  return { ...task, status: "todo" };
}

export function isOverdue(
  task: Pick<Task, "status" | "dueDate">,
  today: string,
): boolean {
  if (!task.dueDate) {
    return false;
  }

  if (task.status === "done") {
    return false;
  }

  return task.dueDate < today;
}
