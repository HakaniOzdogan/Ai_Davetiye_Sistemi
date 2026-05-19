import { Queue } from 'bullmq'
import { env } from '../config/env.js'

const connection = {
  url: env.REDIS_URL,
}

export const pdfQueue = new Queue('pdf-generation', { connection })
export const notificationQueue = new Queue('notifications', { connection })
