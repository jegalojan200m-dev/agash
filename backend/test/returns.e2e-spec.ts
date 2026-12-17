import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './setup-test-app';

describe('Returns (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/returns (POST) rejects non-existent assignment with 404', async () => {
    await request(app.getHttpServer())
      .post('/returns')
      .send({
        assignmentId: '00000000-0000-0000-0000-000000000000',
        condition: 'GOOD',
      })
      .expect(404);
  });
});
