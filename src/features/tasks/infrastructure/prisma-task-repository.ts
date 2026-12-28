import type { PrismaClient } from "@/generated/prisma/client";
import type { Task } from "../domain/entities/task";
import type { TaskRepository } from "../domain/repositories/task-repository";

export class PrismaTaskRepository implements TaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(task: Task): Promise<void> {
    await this.prisma.task.create({
      data: {
        id: task.id,
        title: task.title,
        status: task.status,
        dueDate: task.dueDate,
        priority: task.priority,
        createdAt: task.createdAt,
      },
    });
  }

  async findAll(): Promise<Task[]> {
    const tasks = await this.prisma.task.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return tasks;
  }

  async findById(id: string): Promise<Task | null> {
    const task = await this.prisma.task.findUnique({
      where: {
        id,
      },
    });

    return task;
  }

  async update(task: Task): Promise<void> {
    await this.prisma.task.update({
      where: {
        id: task.id,
      },
      data: {
        title: task.title,
        status: task.status,
      },
    });
  }

  async remove(id: string): Promise<void> {
    await this.prisma.task.delete({
      where: {
        id,
      },
    });
  }
}
