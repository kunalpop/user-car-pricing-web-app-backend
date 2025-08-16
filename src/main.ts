import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';

const cookieSession = require('cookie-session');

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
  });

  const config = app.get<ConfigService>(ConfigService);

  const port = config.get('APP_PORT');

  app.use(cookieSession({ keys: [config.get('COOKIE_KEY')] }));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
    }),
  );

  const configSwagger = new DocumentBuilder()
    .setTitle('MyCV')
    .setDescription('The MyCV API description')
    .setVersion('1.0')
    .addServer('http://localhost:' + port.toString() + '/', 'Local environment')
    .addTag('mycv')
    .build();
  const documentFactory = () =>
    SwaggerModule.createDocument(app, configSwagger);
  SwaggerModule.setup('api', app, documentFactory);

  await app.listen(process.env.PORT ?? port);
}
bootstrap();
