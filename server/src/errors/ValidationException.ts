export class ValidationException extends Error {
  constructor(message: string = "Validation Exception Throwed") {
    super(message);
  }
}
