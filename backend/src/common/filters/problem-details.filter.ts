import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = 'Internal Server Error';
    let detail = 'An unexpected error occurred';
    let errorType = 'https://example.local/problems/internal-server-error';

    const requestId = (request.headers['x-request-id'] as string) || 'req_unknown';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        detail = res;
      } else if (typeof res === 'object' && res !== null) {
        const resObj = res as Record<string, any>;
        title = resObj.error || exception.message || 'Error';
        detail = Array.isArray(resObj.message)
          ? resObj.message.join(', ')
          : resObj.message || exception.message;
      }

      switch (status) {
        case HttpStatus.BAD_REQUEST:
          errorType = 'https://example.local/problems/bad-request';
          title = 'Bad Request';
          break;
        case HttpStatus.NOT_FOUND:
          errorType = 'https://example.local/problems/not-found';
          title = 'Resource Not Found';
          break;
        case HttpStatus.CONFLICT:
          errorType = 'https://example.local/problems/conflict';
          title = 'Conflict';
          break;
        case HttpStatus.UNAUTHORIZED:
          errorType = 'https://example.local/problems/unauthorized';
          title = 'Unauthorized';
          break;
        case HttpStatus.FORBIDDEN:
          errorType = 'https://example.local/problems/forbidden';
          title = 'Forbidden';
          break;
      }
    } else if (exception instanceof Error) {
      detail = exception.message;
    }

    response.status(status).json({
      type: errorType,
      title,
      status,
      detail,
      requestId,
      instance: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
