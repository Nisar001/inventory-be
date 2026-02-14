import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request: any = context.switchToHttp().getRequest();
    const startTime = Date.now();

    return next.handle().pipe(
      map((data) => {
        const responseTime = Date.now() - startTime;
        return {
          statusCode: 200,
          message: "Success",
          data,
          timestamp: new Date().toISOString(),
          path: request.url,
          method: request.method,
          responseTime: `${responseTime}ms`,
        };
      }),
    );
  }
}
