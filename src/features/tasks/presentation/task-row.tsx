import { Badge } from "@/app/_components/ui/badge";
import { Checkbox } from "@/app/_components/ui/checkbox";
import { TableCell, TableRow } from "@/app/_components/ui/table";
import { DueDateLabel, PriorityLabel } from "./task-meta";
import type { TaskView } from "./use-tasks";
import { useToggleTask } from "./use-toggle-task";

const STATUSES = {
  todo: { label: "A fazer", variant: "outline" },
  in_progress: { label: "Em andamento", variant: "default" },
  done: { label: "Concluída", variant: "ghost" },
} as const;

const createdAtFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function TaskRow({ task }: { task: TaskView }) {
  const isDone = task.status === "done";
  const status = STATUSES[task.status];
  const { toggle, isPending, error } = useToggleTask(task.id, isDone);

  return (
    <TableRow className="h-13">
      <TableCell className="pl-4">
        <Checkbox
          className="border-muted-foreground bg-background"
          aria-label={`Concluir ${task.title}`}
          checked={isDone}
          disabled={isPending}
          onCheckedChange={toggle}
        />
      </TableCell>
      <TableCell className="whitespace-normal wrap-anywhere">
        <span className={isDone ? "text-muted-foreground line-through" : ""}>
          {task.title}
        </span>
        {error && (
          <p role="alert" className="text-destructive">
            {error.message}
          </p>
        )}
      </TableCell>
      <TableCell>
        <Badge variant={status.variant}>{status.label}</Badge>
      </TableCell>
      <TableCell>
        <PriorityLabel priority={task.priority} />
      </TableCell>
      <TableCell className="text-muted-foreground tabular-nums">
        <DueDateLabel task={task} />
      </TableCell>
      <TableCell className="hidden text-muted-foreground tabular-nums lg:table-cell">
        {createdAtFormatter.format(new Date(task.createdAt))}
      </TableCell>
    </TableRow>
  );
}
