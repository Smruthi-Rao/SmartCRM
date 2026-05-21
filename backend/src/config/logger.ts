import pino from 'pino';
import pretty from 'pino-pretty';
import { env } from './env';

// Use pino-pretty as a synchronous stream rather than the worker-thread-based
// `transport` option — worker threads can fail to start in some sandboxed envs.
const stream =
  env.NODE_ENV === 'development'
    ? pretty({ colorize: true, translateTime: 'HH:MM:ss' })
    : undefined;

export const logger = pino({ level: env.LOG_LEVEL }, stream);
