import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    const request = context.switchToHttp().getRequest();

    console.log(
      `[Timing] Request started: ${request.method} ${request.originalUrl}`,
    );

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - start;
        console.log(
          `[Timing] Request completed: ${request.method} ${request.originalUrl} in ${duration}ms`,
        );
      }),
    );
  }
}