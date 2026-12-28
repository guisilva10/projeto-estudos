import { Suspense } from "react";
import { DailyGreeting } from "@/app/_components/daily-greeting";
import { TaskForm } from "@/features/tasks/presentation/task-form";
import { TaskList } from "@/features/tasks/presentation/task-list";
import { TaskStats } from "@/features/tasks/presentation/task-stats";

export default function OverviewPage() {
  return (
    <>
      <Suspense fallback={<div className="min-h-36" />}>
        <DailyGreeting />
      </Suspense>
      <TaskForm />
      <TaskStats />
      <TaskList />
    </>
  );
}
