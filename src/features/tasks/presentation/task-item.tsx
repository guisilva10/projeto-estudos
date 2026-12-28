"use client";

import { Checkbox } from "@/app/_components/ui/checkbox";
import { DueDateLabel, PriorityLabel } from "./task-meta";
import type { TaskView } from "./use-tasks";
import { useToggleTask } from "./use-toggle-task";

export function TaskItem({ task }: { task: TaskView }) {
  const isDone = task.status === "done";
  const { toggle, isPending, error } = useToggleTask(task.id, isDone);

  return (
    <li>
      <label className="flex min-h-14 items-start gap-3 py-3">
        <Checkbox
          className="mt-1 border-muted-foreground bg-background"
          checked={isDone}
          disabled={isPending}
          onCheckedChange={toggle}
        />
        <span className="flex min-w-0 flex-col gap-1">
          <span
            className={
              isDone
                ? "text-muted-foreground line-through wrap-anywhere"
                : "wrap-anywhere"
            }
          >
            {task.title}
          </span>
          <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <PriorityLabel priority={task.priority} />
            <DueDateLabel task={task} />
          </span>
        </span>
      </label>
      {error && (
        <p role="alert" className="pb-3 text-sm text-destructive">
          {error.message}
        </p>
      )}
    </li>
  );
}
