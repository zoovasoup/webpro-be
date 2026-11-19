import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  async function startApp() {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
  }

  beforeEach(startApp);

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('keeps challenge titles unique per platform across create and partial updates', async () => {
    const api = request(app.getHttpServer());
    const title = `E2E-${crypto.randomUUID()}`;
    const draft = {
      title,
      platform: 'HTB',
      date: '2026-06-01',
      difficulty: 'Easy',
      status: 'In Progress',
    };
    const first = await api.post('/writeups').send(draft).expect(201);
    const firstPath = '/writeups/' + (first.body as { id: number }).id;
    await api
      .post('/writeups')
      .send({ ...draft, title: ` ${title.toLowerCase()} ` })
      .expect(409);
    const result = await api
      .post('/writeups')
      .send({ ...draft, platform: 'Other' })
      .expect(201);
    const path = '/writeups/' + (result.body as { id: number }).id;
    await api.patch(path).send({ platform: 'HTB' }).expect(409);
    await api.patch(path).send({ date: '2026-02-30' }).expect(400);
    await api.patch(path).send({ title: null }).expect(400);
    await api.patch(path).send({ title: title.toUpperCase() }).expect(200);
    await app.close();
    await startApp();
    const restarted = request(app.getHttpServer());
    const detail = await restarted.get(path).expect(200);
    expect(detail.body).toMatchObject({
      title: title.toUpperCase(),
      platform: 'Other',
      date: draft.date,
    });
    const list = await restarted.get('/writeups').expect(200);
    expect(list.body).toContainEqual(detail.body);
    await restarted.delete(path).expect(200);
    await restarted.get(path).expect(404);
    await restarted.delete(firstPath).expect(200);
  });

  afterEach(async () => {
    await app.close();
  });
});
