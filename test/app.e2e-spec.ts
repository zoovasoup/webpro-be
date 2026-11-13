import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('keeps challenge titles unique per platform across create and partial updates', async () => {
    const api = request(app.getHttpServer());
    const draft = {
      title: ' boardlight ',
      platform: 'HTB',
      date: '2026-06-01',
      difficulty: 'Easy',
      status: 'In Progress',
    };
    await api.post('/writeups').send(draft).expect(409);
    const result = await api
      .post('/writeups')
      .send({ ...draft, platform: 'Other' })
      .expect(201);
    const path = '/writeups/' + (result.body as { id: number }).id;
    await api.patch(path).send({ platform: 'HTB' }).expect(409);
    await api.patch(path).send({ date: '2026-02-30' }).expect(400);
    await api.patch(path).send({ title: null }).expect(400);
    await api.patch(path).send({ title: 'BoardLight' }).expect(200);
    const detail = await api.get(path).expect(200);
    expect(detail.body).toMatchObject({
      title: 'BoardLight',
      platform: 'Other',
      date: draft.date,
    });
    await api.delete(path).expect(200);
    await api.get(path).expect(404);
    const list = await api.get('/writeups').expect(200);
    expect(list.body).toHaveLength(4);
  });

  afterEach(async () => {
    await app.close();
  });
});
