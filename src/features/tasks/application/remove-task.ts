import { TaskNotFoundError } from "../domain/errors/task-errors";
import type { TaskRepository } from "../domain/repositories/task-repository";

type RemoveTaskUseCaseInput = {
  id: string;
};

export class RemoveTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: RemoveTaskUseCaseInput): Promise<void> {
    const task = await this.taskRepository.findById(input.id);

    if (!task) {
      throw new TaskNotFoundError("Tarefa não encontrada");
    }

    await this.taskRepository.remove(task.id);
  }
}
