"use client";

import { Checkbox } from "@/app/_components/ui/checkbox";
import { RemoveTaskButton } from "./remove-task-button";
import { DueDateLabel, PriorityLabel } from "./task-meta";
import type { TaskView } from "./use-tasks";
import { useToggleTask } from "./use-toggle-task";

export function TaskItem({ task }: { task: TaskView }) {
  const isDone = task.status === "done";
  const { toggle, isPending, error } = useToggleTask(task.id, isDone);

  return (
    <li className="pr-2 pl-4 hover:bg-muted/50">
      <div className="flex items-center gap-2">
        <label className="flex min-h-14 min-w-0 flex-1 items-start gap-3 py-3 md:items-center">
          <Checkbox
            className="mt-1 border-muted-foreground bg-background md:mt-0"
            checked={isDone}
            disabled={isPending}
            onCheckedChange={toggle}
          />
          <span className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-center md:gap-6">
            <span
              className={`flex-1 wrap-anywhere ${isDone ? "text-muted-foreground line-through" : "font-medium"}`}
            >
              {task.title}
            </span>
            <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground md:items-center md:gap-x-6">
              <span className="md:w-20">
                <PriorityLabel priority={task.priority} />
              </span>
              <span className="md:w-54">
                <DueDateLabel task={task} />
              </span>
            </span>
          </span>
        </label>
        <RemoveTaskButton task={task} />
      </div>
      {error && (
        <p role="alert" className="pb-3 text-sm text-destructive">
          {error.message}
        </p>
      )}
    </li>
  );
}
