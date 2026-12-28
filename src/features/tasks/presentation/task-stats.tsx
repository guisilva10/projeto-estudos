"use client";

import { useTasks } from "./use-tasks";

export function TaskStats() {
  const { tasks } = useTasks();

  const stats = [
    {
      label: "Pendentes",
      value: tasks?.filter((task) => task.status !== "done").length,
    },
    {
      label: "Atrasadas",
      value: tasks?.filter((task) => task.isOverdue).length,
      isAlert: true,
    },
    {
      label: "Concluídas",
      value: tasks?.filter((task) => task.status === "done").length,
    },
  ];

  return (
    <dl className="grid grid-cols-3 divide-x rounded-xl border">
      {stats.map(({ label, value, isAlert }) => (
        <div key={label} className="flex flex-col gap-1 p-4 md:p-6">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd
            className={`text-3xl font-semibold tracking-tight tabular-nums ${isAlert && value ? "text-destructive" : ""}`}
          >
            {value ?? "–"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
