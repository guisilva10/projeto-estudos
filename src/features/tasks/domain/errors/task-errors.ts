export class InvalidTaskTitleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidTaskTitleError";
  }
}

export class TaskAlreadyDoneError extends Error {
  constructor(message: "Esta tarefa já foi concluída") {
    super(message);
    this.name = "TaskAlreadyDoneError";
  }
}

export class TaskNotFoundError extends Error {
  constructor(message: "Tarefa não encontrada") {
    super(message);
    this.name = "TaskNotFoundError";
  }
}

export class TaskNotDone extends Error {
  constructor(message: "Essa tarefa ainda não foi concluída") {
    super(message);
    this.name = "TaskNotDone";
  }
}
