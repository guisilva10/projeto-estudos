import type { Metadata } from "next";
import { NewTaskDialog } from "@/features/tasks/presentation/new-task-dialog";
import { TaskTable } from "@/features/tasks/presentation/task-table";

export const metadata: Metadata = { title: "Tarefas" };

export default function TasksPage() {
  return (
    <>
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold md:text-3xl tracking-tight">Tarefas</h1>
        <NewTaskDialog />
      </header>
      <TaskTable />
    </>
  );
}
