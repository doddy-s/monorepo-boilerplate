import { HTTPException } from "hono/http-exception";

export class NotFoundException extends HTTPException {
  constructor(message: string = "Not Found") {
    super(404, { message });
  }
}
