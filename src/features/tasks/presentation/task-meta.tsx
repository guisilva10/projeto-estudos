import { SignalHighIcon, SignalLowIcon, SignalMediumIcon } from "lucide-react";
import { getToday, type TaskView } from "./use-tasks";
import type { TaskPriority } from "../domain/entities/task";

export const PRIORITIES = {
  low: { label: "Baixa", order: 0, icon: SignalLowIcon },
  medium: { label: "Média", order: 1, icon: SignalMediumIcon },
  high: { label: "Alta", order: 2, icon: SignalHighIcon },
} as const;

const dueDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function PriorityLabel({ priority }: { priority: TaskPriority }) {
  const { label, icon: Icon } = PRIORITIES[priority];

  return (
    <span className="inline-flex items-center gap-1.5 align-middle">
      <Icon aria-hidden="true" className="size-4" />
      {label}
    </span>
  );
}

export function DueDateLabel({
  task,
}: {
  task: Pick<TaskView, "dueDate" | "isOverdue">;
}) {
  if (!task.dueDate) return <span>Sem prazo</span>;

  const date =
    task.dueDate === getToday()
      ? "Hoje"
      : dueDateFormatter.format(new Date(task.dueDate));

  if (task.isOverdue) {
    return (
      <span className="font-medium text-destructive">Atrasada, {date}</span>
    );
  }

  return <span>{date}</span>;
}
