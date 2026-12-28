import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

// Needs a migrated Postgres database (DB_* env vars). These tests only read.
describe('App (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('GET /tags/popular returns a list of tags', async () => {
    const res = await request(app.getHttpServer())
      .get('/tags/popular')
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /tags/:tagName/artworks returns 404 for an unknown tag', async () => {
    const res = await request(app.getHttpServer())
      .get('/tags/e2e-no-such-tag/artworks')
      .expect(404);

    expect(res.body.message).toBe('Tag not found');
  });

  it('GET /search works without a token and returns no matches', async () => {
    const res = await request(app.getHttpServer())
      .get('/search')
      .query({ q: 'e2e-no-such-result' })
      .expect(200);

    expect(res.body).toEqual({
      artworks: { data: [], nextCursor: null },
      users: { data: [], nextCursor: null },
    });
  });
});
