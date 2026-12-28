import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronsUpIcon,
  EqualIcon,
} from "lucide-react";
import { getToday, type TaskView } from "./use-tasks";
import type { TaskPriority } from "../domain/entities/task";

export const PRIORITIES = {
  low: { label: "Baixa", order: 0, icon: ChevronDownIcon },
  medium: { label: "Média", order: 1, icon: EqualIcon },
  high: { label: "Alta", order: 2, icon: ChevronsUpIcon },
} as const;

const NO_DUE_DATE = "9999-12-31";

export function compareByDueDate(a: TaskView, b: TaskView) {
  return (a.dueDate ?? NO_DUE_DATE).localeCompare(b.dueDate ?? NO_DUE_DATE);
}

export function compareByUrgency(a: TaskView, b: TaskView) {
  return (
    compareByDueDate(a, b) ||
    PRIORITIES[b.priority].order - PRIORITIES[a.priority].order
  );
}

const dueDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function PriorityLabel({ priority }: { priority: TaskPriority }) {
  const { label, icon: Icon } = PRIORITIES[priority];

  return (
    <span
      className={`inline-flex items-center gap-1.5 align-middle ${priority === "high" ? "font-medium text-foreground" : "text-muted-foreground"}`}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {label}
    </span>
  );
}

type DueDateTask = Pick<TaskView, "dueDate" | "isOverdue">;

export function getDueDateText(task: DueDateTask) {
  if (!task.dueDate) return "Sem prazo";

  const date =
    task.dueDate === getToday()
      ? "Hoje"
      : dueDateFormatter.format(new Date(task.dueDate));

  return task.isOverdue ? `Atrasada, ${date}` : date;
}

export function DueDateLabel({ task }: { task: DueDateTask }) {
  if (!task.dueDate) return <span>{getDueDateText(task)}</span>;

  return (
    <span
      className={`inline-flex items-center gap-1.5 align-middle whitespace-nowrap ${task.isOverdue ? "font-medium text-destructive" : ""}`}
    >
      <CalendarIcon aria-hidden="true" className="size-4 shrink-0" />
      {getDueDateText(task)}
    </span>
  );
}
