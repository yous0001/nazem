import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { Express, Request, Response } from 'express';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap';

let cachedServer: Express | null = null;

async function createExpressServer(): Promise<Express> {
  if (cachedServer) {
    return cachedServer;
  }

  const expressApp = express();
  const app = await NestFactory.create(AppModule, new ExpressAdapter(expressApp));
  configureApp(app);
  await app.init();

  cachedServer = expressApp;
  return expressApp;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const server = await createExpressServer();
  server(req, res);
}

async function startLocalServer(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 4000);

  await app.listen(port, '0.0.0.0');
  Logger.log(`Nazem backend listening on http://127.0.0.1:${port}/api/v1`, 'Bootstrap');
}

if (!process.env.VERCEL) {
  void startLocalServer();
}
