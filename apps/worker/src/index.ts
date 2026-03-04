import 'dotenv/config';
import { Worker } from 'bullmq';
import { processImport } from './processor';

const worker = new Worker('import-file', processImport, {
  connection: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379'),
  },
  concurrency: 5,
});

worker.on('completed', (job) => console.log(`Job ${job.id} completed`));
worker.on('failed', (job, err) => console.error(`Job ${job?.id} failed:`, err));

console.log('ImportKit worker started');
