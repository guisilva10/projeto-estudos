import {
  createTask,
  type Task,
  type TaskPriority,
} from "../domain/entities/task";
import type { TaskRepository } from "../domain/repositories/task-repository";

type CreateTaskUseCaseInput = {
  title: string;
  priority: TaskPriority;
  dueDate: string | null;
};

export class CreateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: CreateTaskUseCaseInput): Promise<Task> {
    const task = createTask({
      id: crypto.randomUUID(),
      title: input.title,
      priority: input.priority,
      dueDate: input.dueDate,
      createdAt: new Date(),
    });

    await this.taskRepository.save(task);

    return task;
  }
}
