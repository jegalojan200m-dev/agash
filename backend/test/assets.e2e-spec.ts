import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './setup-test-app';

describe('Assets (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/assets (GET) returns 200 and paginated asset list', async () => {
    const res = await request(app.getHttpServer()).get('/assets').expect(200);
    expect(res.body).toHaveProperty('items');
    expect(res.body).toHaveProperty('total');
    expect(Array.isArray(res.body.items)).toBe(true);
  });

  it('/assets (GET) filters by status', async () => {
    const res = await request(app.getHttpServer())
      .get('/assets?status=AVAILABLE')
      .expect(200);
    for (const item of res.body.items) {
      expect(item.status).toBe('AVAILABLE');
    }
  });
});
