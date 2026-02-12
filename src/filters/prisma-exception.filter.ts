import { Catch, HttpStatus, ArgumentsHost } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Response } from 'express';
import { Prisma } from 'generated/prisma/client';

@Catch()
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    // Prisma known errors
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002':
          return response.status(409).json({
            statusCode: 409,
            message: 'Unique constraint violation',
          });

        case 'P2025':
          return response.status(404).json({
            statusCode: 404,
            message: 'Record not found',
          });

        case 'P2003':
          return response.status(409).json({
            statusCode: 409,
            message: 'Cannot delete or update because related records exist',
          });
      }
    }

    // Prisma adapter / Postgres FK RESTRICT
    if (
      exception &&
      typeof exception === 'object' &&
      'code' in exception &&
      exception['code'] === '23001'
    ) {
      return response.status(409).json({
        statusCode: 409,
        message: 'Cannot delete or update because related records exist',
      });
    }

    // fallback to Nest default
    return super.catch(exception, host);
  }
}
