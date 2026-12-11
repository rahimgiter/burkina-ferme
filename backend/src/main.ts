import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Prefixe global pour l'API
  app.setGlobalPrefix('api');

  // Validation automatique des DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS pour le frontend Next.js
  app.enableCors({
    origin: ['http://localhost:3000', 'http://192.168.1.130:3000'],
    credentials: true,
  });

  // Port fixe : 3001
  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`🚀 Backend Burkina Ferme demarre sur http://localhost:${port}/api`);
}
bootstrap();