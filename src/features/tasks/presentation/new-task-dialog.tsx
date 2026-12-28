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
      <DialogTrigger render={<Button variant="glossy" className="h-11 gap-2.5 pr-5 pl-2" />}>
        <PlusIcon
          aria-hidden="true"
          className="transition-transform duration-200 ease-out group-hover/button:rotate-90 motion-reduce:transition-none"
        />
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
