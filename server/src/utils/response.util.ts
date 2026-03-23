import { Context } from "hono";

type HttpStatus = 200 | 201 | 400 | 401 | 403 | 404 | 500 | 409;

export type ResponseData<TData> = {
  /** HTTP status code */
  status: number;
  /** Human-readable response message */
  message: string;
  /** The actual response data */
  data: TData;
};

const responseHandler = <T>(
  c: Context,
  status: HttpStatus,
  message: string,
  data: T,
  error?: any,
) => {
  const result: ResponseData<T> = {
    status,
    message,
    data,
  };
  return c.json(result, { status });
};

export const responseSuccess = <T>(c: Context, message = "Success", data: T) =>
  responseHandler(c, 200, message, data);

export const responseCreated = <T>(c: Context, message = "Created", data: T) =>
  responseHandler(c, 201, message, data);

export const responseBadRequest = (
  c: Context,
  message: string = "Bad Request",
  data: null = null,
) => responseHandler<null>(c, 400, message, data);

export const responseUnauthorized = (
  c: Context,
  message: string = "Unauthorized",
  data: null = null,
) => responseHandler<null>(c, 401, message, data);

export const responseForbidden = (
  c: Context,
  message: string = "Forbidden",
  data: null = null,
) => responseHandler<null>(c, 403, message, data);

export const responseNotFound = (
  c: Context,
  message: string = "Not found",
  data: null = null,
) => responseHandler<null>(c, 404, message, data);

export const responseInternalServerError = (
  c: Context,
  message: string = "Internal server error",
  data: null = null,
) => responseHandler<null>(c, 500, message, data);

export const responseConflict = <T = null>(
  c: Context,
  message: string = "Conflict",
  data: T = null as T,
) => responseHandler<T>(c, 409, message, data);
