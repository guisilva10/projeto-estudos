import { completeTask, type Task } from "../domain/entities/task";
import { TaskNotFoundError } from "../domain/errors/task-errors";
import type { TaskRepository } from "../domain/repositories/task-repository";

type CompleteTaskUseCaseInput = {
  id: string;
};

export class CompleteTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: CompleteTaskUseCaseInput): Promise<Task> {
    const task = await this.taskRepository.findById(input.id);

    if (!task) {
      throw new TaskNotFoundError("Tarefa não encontrada");
    }

    const completedTask = completeTask(task);

    await this.taskRepository.update(completedTask);

    return completedTask;
  }
}
