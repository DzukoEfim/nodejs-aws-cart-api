import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { Handler } from 'aws-lambda';
import serverless from 'serverless-http';

let cachedServer: Handler;

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: (req, callback) => callback(null, true),
  });
  app.use(helmet());

  await app.init();

  console.log('App is ready to be served as a Lambda');
  return serverless(app.getHttpAdapter().getInstance());
}

// Lambda handler function
export const handler: Handler = async (event, context) => {
  if (!cachedServer) {
    cachedServer = await bootstrap();
  }
  return cachedServer(event, context, (value) => {
    console.log('value: ', value);
  });
};
