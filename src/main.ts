import { NestFactory } from "@nestjs/core";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ConfigService } from "@nestjs/config";
import * as morgan from "morgan";
import helmet from "helmet";
import * as mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import { AppModule } from "./app.module";
import { GlobalExceptionFilter } from "./common/filters/global-exception.filter";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor";
import { LoggerService } from "./common/logger/logger.service";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = app.get(LoggerService);

  // Setup CORS
  const corsOrigin = configService.get<string>("CORS_ORIGIN", "http://localhost:3000");
  app.enableCors({
    origin: corsOrigin.split(",").map((url) => url.trim()),
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "x-api-key"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  });

  // Security middleware
  app.use(helmet());
  app.use(mongoSanitize());

  // Rate limiting
  const limiter = rateLimit({
    windowMs: configService.get<number>("RATE_LIMIT_WINDOW_MS", 900000),
    max: configService.get<number>("RATE_LIMIT_MAX_REQUESTS", 100),
    message: "Too many requests from this IP, please try again later.",
  });
  app.use("/api/", limiter);

  // Morgan logging
  app.use(
    morgan(":method :url :status :res[content-length] - :response-time ms", {
      stream: {
        write: (message: string) => logger.log(message.trim(), "HTTP"),
      },
    }),
  );

  // Global middleware and filters
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  // API prefix
  app.setGlobalPrefix("api/v1");

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle("Inventory Management System API")
    .setDescription("Complete enterprise inventory management backend system")
    .setVersion("1.0.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  const swaggerPath = configService.get<string>("SWAGGER_PATH", "/api/docs");
  SwaggerModule.setup(swaggerPath, app, document);

  logger.log(`Swagger documentation available at: ${swaggerPath}`);

  const port = configService.get<number>("APP_PORT", 3000);
  await app.listen(port);

  logger.log(`Application listening on port ${port}`, "Bootstrap");
  logger.log(`Environment: ${configService.get("NODE_ENV")}`, "Bootstrap");
}

bootstrap();
