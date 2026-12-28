"use client";

import { ArrowDownIcon, ArrowUpIcon, SearchIcon } from "lucide-react";
import { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/app/_components/ui/input-group";
import { Skeleton } from "@/app/_components/ui/skeleton";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/_components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/app/_components/ui/toggle-group";
import { TaskItem } from "./task-item";
import { PRIORITIES } from "./task-meta";
import { TaskRow } from "./task-row";
import { type TaskView, useTasks } from "./use-tasks";

type SortKey = "title" | "priority" | "dueDate" | "createdAt";

const NO_DUE_DATE = "9999-12-31";

const FILTERS = [
  { value: "all", label: "Todas" },
  { value: "pending", label: "Pendentes" },
  { value: "overdue", label: "Atrasadas" },
  { value: "done", label: "Concluídas" },
];

function compareTasks(a: TaskView, b: TaskView, key: SortKey) {
  if (key === "priority") {
    return PRIORITIES[a.priority].order - PRIORITIES[b.priority].order;
  }
  if (key === "dueDate") {
    return (a.dueDate ?? NO_DUE_DATE).localeCompare(b.dueDate ?? NO_DUE_DATE);
  }
  return a[key].localeCompare(b[key], "pt-BR");
}

export function TaskTable() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState<{ key: SortKey; isAscending: boolean }>({
    key: "createdAt",
    isAscending: false,
  });
  const { tasks, isError } = useTasks();

  if (isError) {
    return (
      <p role="alert" className="text-destructive">
        Não foi possível carregar as tarefas.
      </p>
    );
  }

  if (!tasks) return <Skeleton className="h-80 w-full rounded-xl" />;

  const searchTerm = search.trim().toLowerCase();
  const visibleTasks = tasks
    .filter((task) => {
      const isDone = task.status === "done";
      if (filter === "pending" && isDone) return false;
      if (filter === "done" && !isDone) return false;
      if (filter === "overdue" && !task.isOverdue) return false;
      return task.title.toLowerCase().includes(searchTerm);
    })
    .sort((a, b) => {
      const order = compareTasks(a, b, sort.key);
      return sort.isAscending ? order : -order;
    });

  function handleSort(key: SortKey) {
    setSort((previous) => ({
      key,
      isAscending: previous.key === key ? !previous.isAscending : true,
    }));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <InputGroup className="h-11 md:max-w-xs">
          <InputGroupAddon>
            <SearchIcon aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label="Buscar tarefa"
            placeholder="Buscar tarefa"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
        <ToggleGroup
          aria-label="Filtrar tarefas"
          className="flex-wrap"
          variant="outline"
          value={[filter]}
          onValueChange={([value]) => {
            if (value) setFilter(value);
          }}
        >
          {FILTERS.map(({ value, label }) => (
            <ToggleGroupItem key={value} value={value} className="h-11 px-3">
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {visibleTasks.length === 0 ? (
        <p className="rounded-xl bg-card p-10 text-center text-muted-foreground">
          {tasks.length === 0
            ? "Nenhuma tarefa ainda. Crie a primeira em Nova tarefa."
            : "Nenhuma tarefa encontrada com esse filtro."}
        </p>
      ) : (
        <>
          <ul className="divide-y rounded-xl bg-card px-4 md:hidden">
            {visibleTasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </ul>
          <div className="hidden overflow-hidden rounded-xl border md:block">
            <Table>
              <TableHeader className="bg-card">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-12">
                    <span className="sr-only">Concluir</span>
                  </TableHead>
                  <SortableHead
                    label="Título"
                    isActive={sort.key === "title"}
                    isAscending={sort.isAscending}
                    onSort={() => handleSort("title")}
                  />
                  <TableHead className="w-32">Status</TableHead>
                  <SortableHead
                    className="w-32"
                    label="Prioridade"
                    isActive={sort.key === "priority"}
                    isAscending={sort.isAscending}
                    onSort={() => handleSort("priority")}
                  />
                  <SortableHead
                    className="w-44"
                    label="Prazo"
                    isActive={sort.key === "dueDate"}
                    isAscending={sort.isAscending}
                    onSort={() => handleSort("dueDate")}
                  />
                  <SortableHead
                    className="hidden w-36 lg:table-cell"
                    label="Criada em"
                    isActive={sort.key === "createdAt"}
                    isAscending={sort.isAscending}
                    onSort={() => handleSort("createdAt")}
                  />
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleTasks.map((task) => (
                  <TaskRow key={task.id} task={task} />
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {visibleTasks.length} de {tasks.length}{" "}
        {tasks.length === 1 ? "tarefa" : "tarefas"}
      </p>
    </div>
  );
}

type SortableHeadProps = {
  label: string;
  isActive: boolean;
  isAscending: boolean;
  onSort: () => void;
  className?: string;
};

function SortableHead({
  label,
  isActive,
  isAscending,
  onSort,
  className,
}: SortableHeadProps) {
  const Icon = isAscending ? ArrowUpIcon : ArrowDownIcon;
  const direction = isAscending ? "ascending" : "descending";

  return (
    <TableHead className={className} aria-sort={isActive ? direction : "none"}>
      <button
        type="button"
        onClick={onSort}
        className="inline-flex h-10 items-center gap-1 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {label}
        {isActive && <Icon aria-hidden="true" className="size-3.5" />}
      </button>
    </TableHead>
  );
}
