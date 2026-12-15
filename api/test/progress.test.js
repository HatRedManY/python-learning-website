import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';

let tmpDir;
let app;

before(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'progress-test-'));
  app = createApp({ dataDir: tmpDir });
});

after(async () => {
  await fs.rm(tmpDir, { recursive: true, force: true });
});

test('GET /api/progress returns empty object when no data', async () => {
  const res = await request(app).get('/api/progress');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {});
});

test('PUT /api/progress saves data, GET returns it', async () => {
  const payload = {
    completedTasks: ['hello-world'],
    taskCode: { 'hello-world': 'print(1)' },
  };
  const putRes = await request(app).put('/api/progress').send(payload);
  assert.equal(putRes.status, 200);
  assert.equal(putRes.body.ok, true);

  const getRes = await request(app).get('/api/progress');
  assert.equal(getRes.status, 200);
  assert.deepEqual(getRes.body, payload);
});

test('PUT /api/progress rejects non-object body', async () => {
  const res = await request(app).put('/api/progress').send([1, 2, 3]);
  assert.equal(res.status, 400);
});

test('GET /health returns ok', async () => {
  const res = await request(app).get('/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true });
});