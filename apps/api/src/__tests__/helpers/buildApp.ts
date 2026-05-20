import { buildApp as buildFastifyApp } from '../../app.js'
import type { FastifyInstance } from 'fastify'

let _app: FastifyInstance | null = null

export async function getTestApp(): Promise<FastifyInstance> {
  if (_app) return _app
  _app = await buildFastifyApp()
  await _app.ready()
  return _app
}

export async function closeTestApp(): Promise<void> {
  if (_app) {
    await _app.close()
    _app = null
  }
}
