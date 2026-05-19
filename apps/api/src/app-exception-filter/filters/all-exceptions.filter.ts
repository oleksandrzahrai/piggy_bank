import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { AppResponse } from '../../shared/interfaces/app-response.interface';
import { Logger } from '@nestjs/common';
import { TypeORMError } from 'typeorm';
import { TimeoutError } from 'rxjs';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    // In certain situations `httpAdapter` might not be available in the
    // constructor method, thus we should resolve it here.
    const { httpAdapter } = this.httpAdapterHost;

    const ctx = host.switchToHttp();

    const httpStatus: number =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const responseBody: AppResponse<Record<string, unknown>> = {
      statusCode: httpStatus,
      error: 'Internal server error',
      message: 'Sorry we are experiencing technical problems.',
      data: null,
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(ctx.getRequest()),
    };
    if (exception instanceof HttpException) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const exceptionResponse: any = exception.getResponse();
      if ('error' in exceptionResponse && exceptionResponse.error) {
        responseBody.error = exceptionResponse.error;
      }

      if ('message' in exceptionResponse && exceptionResponse.message) {
        responseBody.message = exceptionResponse.message;
      }

      if (
        httpStatus == HttpStatus.INTERNAL_SERVER_ERROR ||
        httpStatus == HttpStatus.NOT_IMPLEMENTED ||
        httpStatus == HttpStatus.BAD_GATEWAY ||
        httpStatus == HttpStatus.SERVICE_UNAVAILABLE ||
        httpStatus == HttpStatus.GATEWAY_TIMEOUT ||
        httpStatus == HttpStatus.HTTP_VERSION_NOT_SUPPORTED
      ) {
        this.logger.error(
          `Error: "${responseBody.error}". Path: ${
            responseBody.path
          }. Cause: "${(exception.cause as Error)?.message}"`,
        );
      } else {
        this.logger.debug(
          `Error: "${responseBody.error}". Path: ${
            responseBody.path
          }. Cause: "${(exception.cause as Error)?.message}"`,
        );
      }
    } else if (exception instanceof TypeError) {
      this.logger.error(
        `Error: "${responseBody.error}". Path: ${responseBody.path}. Cause: "${
          (exception as Error)?.message
        }"`,
      );
    } else if (exception instanceof TypeORMError) {
      this.logger.error(
        `Error: "${responseBody.error}". Path: ${responseBody.path}. Cause: "${
          (exception as TypeORMError)?.message
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } ${(exception as any)?.detail}"`,
      );
    } else if (exception instanceof TimeoutError) {
      this.logger.error(
        `Error: "${responseBody.error}". Path: ${responseBody.path}. Cause: "${
          (exception as TimeoutError)?.message
        }"`,
      );
    } else {
      this.logger.warn(
        `Application has unhandled instance of exception: ${exception.constructor}`,
      );
    }
    httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
  }
}
