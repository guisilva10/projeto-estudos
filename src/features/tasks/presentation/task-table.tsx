"use client";

import { ArrowDownIcon, ArrowUpIcon, SearchIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/app/_components/ui/button";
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
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/app/_components/ui/toggle-group";
import { TaskItem } from "./task-item";
import { compareByDueDate, PRIORITIES } from "./task-meta";
import { TaskRow } from "./task-row";
import { type TaskView, useTasks } from "./use-tasks";

type SortKey = "title" | "priority" | "dueDate" | "createdAt";

const FILTERS = [
  { value: "all", label: "Todas", matches: () => true },
  {
    value: "pending",
    label: "Pendentes",
    matches: (task: TaskView) => task.status !== "done",
  },
  {
    value: "overdue",
    label: "Atrasadas",
    matches: (task: TaskView) => task.isOverdue,
  },
  {
    value: "done",
    label: "Concluídas",
    matches: (task: TaskView) => task.status === "done",
  },
];

function compareTasks(a: TaskView, b: TaskView, key: SortKey) {
  if (key === "priority") {
    return PRIORITIES[a.priority].order - PRIORITIES[b.priority].order;
  }
  if (key === "dueDate") {
    return compareByDueDate(a, b);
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
  const activeFilter = FILTERS.find(({ value }) => value === filter);
  const visibleTasks = tasks
    .filter(
      (task) =>
        activeFilter?.matches(task) &&
        task.title.toLowerCase().includes(searchTerm),
    )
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
        <InputGroup className="h-11 bg-card md:max-w-xs">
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
          className="grid w-full grid-cols-2 rounded-lg bg-muted p-1 sm:flex sm:w-fit"
          spacing={1}
          value={[filter]}
          onValueChange={([value]) => {
            if (value) setFilter(value);
          }}
        >
          {FILTERS.map(({ value, label, matches }) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className="h-11 gap-2 px-3 text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-xs md:h-9"
            >
              {label}
              <span className="text-xs tabular-nums">
                {tasks.filter(matches).length}
              </span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {visibleTasks.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          <p>
            {tasks.length === 0
              ? "Nenhuma tarefa ainda. Crie a primeira em Nova tarefa."
              : "Nenhuma tarefa encontrada com esse filtro."}
          </p>
          {tasks.length > 0 && (
            <Button
              variant="outline"
              className="h-11 px-4"
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
            >
              Limpar filtros
            </Button>
          )}
        </div>
      ) : (
        <>
          <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-sm md:hidden">
            {visibleTasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </ul>
          <div className="hidden overflow-hidden rounded-xl border bg-card shadow-sm md:block">
            <Table>
              <TableHeader className="bg-muted/50 [&_th]:text-muted-foreground">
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
                  <TableHead className="w-16">
                    <span className="sr-only">Excluir</span>
                  </TableHead>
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
