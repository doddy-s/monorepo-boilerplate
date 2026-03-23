import { BadRequestException } from "@/errors/HTTPExceptions/BadRequestException";
import { ConflictException } from "@/errors/HTTPExceptions/ConflictException";
import { ForbiddenException } from "@/errors/HTTPExceptions/ForbiddenException";
import { NotFoundException } from "@/errors/HTTPExceptions/NotFoundException";
import { UnauthorizedException } from "@/errors/HTTPExceptions/UnauthorizedException";
import { ValidationException } from "@/errors/ValidationException";
import {
  responseBadRequest,
  responseConflict,
  responseForbidden,
  responseInternalServerError,
  responseNotFound,
  responseUnauthorized,
} from "@/utils/response.util";
import { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { Prisma } from "prisma/generated/client";

// Special case, cannot use factory to create error handler
export const errorMiddleware: ErrorHandler = async (error, c) => {
  // Log the error
  const logger = c.get("logger");
  logger?.error(
    {
      error: {
        name: error?.name,
        message: error?.message,
        stack: error?.stack
          ?.split("\n")
          .slice(0, 5)
          .map((l) => l.trim()),
      },
    },
    `Error: ${error?.name} - ${error?.message}`,
  );

  // If error is prisma error
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const field =
        (
          (error.meta?.driverAdapterError as any)?.cause?.constraint
            ?.fields as string[]
        )?.[0] ?? "field";
      return responseBadRequest(
        c,
        `Gagal menyimpan data, data duplikasi pada kolom ${field}`,
      );
    }
    if (error.code === "P2020") {
      return responseBadRequest(c, `Gagal menyimpan data, angka terlalu besar`);
    }
    return responseInternalServerError(
      c,
      `Kesalahan pada database, kode error: ${error.code}`,
    );
  }

  // If error is hono HTTPException
  if (error instanceof HTTPException) {
    if (error instanceof NotFoundException) {
      return responseNotFound(c, error.message);
    }

    if (error instanceof BadRequestException) {
      return responseBadRequest(c, error.message);
    }

    if (error instanceof UnauthorizedException) {
      return responseUnauthorized(c, error.message);
    }

    if (error instanceof ForbiddenException) {
      return responseForbidden(c, error.message);
    }

    if (error instanceof ConflictException) {
      return responseConflict(c, error.message);
    }
  }

  // If validation error
  if (error instanceof ValidationException) {
    return responseBadRequest(c, error.message);
  }

  // If error not identified
  return responseInternalServerError(
    c,
    `Unexpected Error, requestId: ${c.get("requestId")}, message: ${error.message || ""}`,
  );
};
