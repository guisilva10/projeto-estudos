import type { Task } from "../domain/entities/task";
import type { TaskRepository } from "../domain/repositories/task-repository";

export class ListTasksUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(): Promise<Task[]> {
    const tasks = await this.taskRepository.findAll();

    return tasks;
  }
}
