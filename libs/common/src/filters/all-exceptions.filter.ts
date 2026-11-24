import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Logger } from 'nestjs-pino';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let httpStatus: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let messages: string[] = ['Internal server error'];

    if (exception instanceof HttpException) {
      httpStatus = exception.getStatus();
      messages = this.getMessages(exception);
    } else {
      this.logger.error(
        { err: exception, method: request.method, url: request.url },
        'Unhandled exception',
        AllExceptionsFilter.name,
      );
    }

    response.status(httpStatus).json({
      statusCode: httpStatus,
      message: messages,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }

  private getMessages(exception: HttpException): string[] {
    const res = exception.getResponse();

    if (typeof res === 'string') {
      return [res];
    }

    if ('message' in res) {
      const message = res.message as string | string[];
      return Array.isArray(message) ? message : [message];
    }

    return [exception.message];
  }
}
