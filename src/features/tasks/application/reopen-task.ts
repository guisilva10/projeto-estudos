import { reopenTask, type Task } from "../domain/entities/task";
import { TaskNotFoundError } from "../domain/errors/task-errors";
import type { TaskRepository } from "../domain/repositories/task-repository";

type ReopenTaskUseCaseInput = {
  id: string;
};

export class ReopenTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: ReopenTaskUseCaseInput): Promise<Task> {
    const task = await this.taskRepository.findById(input.id);

    if (!task) {
      throw new TaskNotFoundError("Tarefa não encontrada");
    }

    const reopen = reopenTask(task);

    await this.taskRepository.update(reopen);

    return reopen;
  }
}
