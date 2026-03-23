import { HTTPException } from "hono/http-exception";

export class ConflictException<T> extends HTTPException {
  data?: T;

  constructor(message: string = "Conflict", data?: T) {
    super(409, { message });
    this.data = data;
  }
}
