import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './setup-test-app';

describe('Assignments (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/assignments (GET) returns list of assignments', async () => {
    const res = await request(app.getHttpServer()).get('/assignments').expect(200);
    expect(res.body).toHaveProperty('items');
    expect(Array.isArray(res.body.items)).toBe(true);
  });

  it('/assignments (POST) rejects missing fields with 400', async () => {
    await request(app.getHttpServer())
      .post('/assignments')
      .send({})
      .expect(400);
  });
});
