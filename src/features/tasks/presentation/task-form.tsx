"use client";

import { type FormEvent, useState } from "react";
import { Field, FieldError, FieldLabel } from "@/app/_components/ui/field";
import { Input } from "@/app/_components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/app/_components/ui/input-group";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/app/_components/ui/native-select";
import { useCreateTask } from "./use-tasks";
import type { TaskPriority } from "../domain/entities/task";

type TaskFormProps = {
  onCreated?: () => void;
};

export function TaskForm({ onCreated }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const { create, isPending, error } = useCreateTask(() => {
    setTitle("");
    setPriority("medium");
    setDueDate("");
    onCreated?.();
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create({ title, priority, dueDate: dueDate || null });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field data-invalid={error !== null}>
        <FieldLabel htmlFor="title" className="sr-only">
          Nova tarefa
        </FieldLabel>
        <InputGroup className="h-14 rounded-xl">
          <InputGroupInput
            id="title"
            className="h-full px-4 md:text-base"
            placeholder="O que vai fazer hoje?"
            autoComplete="off"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={error !== null}
            aria-describedby="title-error"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="submit"
              variant="default"
              size="sm"
              className="h-11 rounded-lg px-4"
              disabled={isPending}
            >
              {isPending ? "Salvando..." : "Adicionar"}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldError id="title-error">{error?.message}</FieldError>
      </Field>
      <div className="grid grid-cols-[2fr_3fr] gap-3 sm:max-w-sm">
        <Field>
          <FieldLabel htmlFor="priority">Prioridade</FieldLabel>
          <NativeSelect
            id="priority"
            className="w-full *:[select]:h-11"
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as TaskPriority)
            }
          >
            <NativeSelectOption value="low">Baixa</NativeSelectOption>
            <NativeSelectOption value="medium">Média</NativeSelectOption>
            <NativeSelectOption value="high">Alta</NativeSelectOption>
          </NativeSelect>
        </Field>
        <Field>
          <FieldLabel htmlFor="due-date">Prazo (opcional)</FieldLabel>
          <Input
            id="due-date"
            type="date"
            className="h-11"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </Field>
      </div>
    </form>
  );
}
