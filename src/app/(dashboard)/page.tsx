import { Suspense } from "react";
import { DailyGreeting } from "@/app/_components/daily-greeting";
import { NewTaskDialog } from "@/features/tasks/presentation/new-task-dialog";
import { NextTaskCard } from "@/features/tasks/presentation/next-task-card";
import { TaskList } from "@/features/tasks/presentation/task-list";
import { TaskStats } from "@/features/tasks/presentation/task-stats";

export default function OverviewPage() {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <Suspense fallback={<div className="min-h-21" />}>
          <DailyGreeting />
        </Suspense>
        <NewTaskDialog />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <NextTaskCard />
        <TaskStats />
      </div>
      <TaskList />
    </>
  );
}
