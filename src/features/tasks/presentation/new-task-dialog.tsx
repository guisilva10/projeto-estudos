"use client";

import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/app/_components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/_components/ui/dialog";
import { TaskForm } from "./task-form";

export function NewTaskDialog() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger render={<Button className="h-11 px-4" />}>
        <PlusIcon aria-hidden="true" />
        Nova tarefa
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nova tarefa</DialogTitle>
        </DialogHeader>
        <TaskForm onCreated={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
