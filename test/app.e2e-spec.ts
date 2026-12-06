import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { PrismaService } from '../src/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';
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
    if (!/\/writeups_test_[0-9a-f]+$/.test(process.env.DATABASE_URL ?? ''))
      throw new Error('Run bun run test:e2e');
    const credentials = { password: crypto.randomUUID() };
    await api.post('/auth/register').send(credentials).expect(403);
    const register = () =>
      api
        .post('/auth/register')
        .set('X-Setup-Key', process.env.ADMIN_SETUP_KEY!)
        .send(credentials);
    await register().expect(201);
    await register().expect(409);
    const stored = await app
      .get(PrismaService)
      .admin.findUniqueOrThrow({ where: { id: 1 } });
    expect(await compare(credentials.password, stored.passwordHash)).toBe(true);
    await api
      .post('/auth/login')
      .send({ password: crypto.randomUUID() })
      .expect(401);
    const login = await api.post('/auth/login').send(credentials).expect(200);
    const auth =
      'Bearer ' + (login.body as { accessToken: string }).accessToken;
    await api.get('/profile').expect(200);
    await api.put('/profile').send({}).expect(401);
    const profile = {
      name: `E2E ${crypto.randomUUID()}`,
      headline: 'Testing profile updates',
      bio: 'First paragraph.\n\nSecond paragraph.',
      github: 'https://github.com/example',
      instagram: '',
      x: '',
    };
    const savedProfile = await api
      .put('/profile')
      .set('Authorization', auth)
      .send(profile)
      .expect(200);
    expect(savedProfile.body).toEqual(profile);
    const fetchedProfile = await api.get('/profile').expect(200);
    expect(fetchedProfile.body).toEqual(profile);
    await api
      .put('/profile')
      .set('Authorization', auth)
      .send({ ...profile, github: 'javascript:alert(1)' })
      .expect(400);
    await api
      .put('/profile')
      .set('Authorization', auth)
      .send({ ...profile, unknown: 'field' })
      .expect(400);
    await api.get('/writeups').expect(200);
    await api.post('/writeups').send({}).expect(401);
    await api
      .patch('/writeups/1')
      .set('Authorization', 'Bearer invalid')
      .send({})
      .expect(401);
    await api.delete('/writeups/1').expect(401);
    const expired = app
      .get(JwtService)
      .sign({ sub: 'admin' }, { expiresIn: -1 });
    await api
      .delete('/writeups/1')
      .set('Authorization', 'Bearer ' + expired)
      .expect(401);
    const title = `E2E-${crypto.randomUUID()}`;
    const draft = {
      title,
      platform: 'HTB',
      date: '2026-06-01',
      difficulty: 'Easy',
      status: 'In Progress',
    };
    const first = await api
      .post('/writeups')
      .set('Authorization', auth)
      .send(draft)
      .expect(201);
    const firstPath = '/writeups/' + (first.body as { id: number }).id;
    await api
      .post('/writeups')
      .set('Authorization', auth)
      .send({ ...draft, title: ` ${title.toLowerCase()} ` })
      .expect(409);
    const result = await api
      .post('/writeups')
      .set('Authorization', auth)
      .send({ ...draft, platform: 'Other' })
      .expect(201);
    const path = '/writeups/' + (result.body as { id: number }).id;
    await api
      .patch(path)
      .set('Authorization', auth)
      .send({ platform: 'HTB' })
      .expect(409);
    await api
      .patch(path)
      .set('Authorization', auth)
      .send({ date: '2026-02-30' })
      .expect(400);
    await api
      .patch(path)
      .set('Authorization', auth)
      .send({ title: null })
      .expect(400);
    await api
      .patch(path)
      .set('Authorization', auth)
      .send({ title: title.toUpperCase() })
      .expect(200);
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
    await restarted.delete(path).set('Authorization', auth).expect(200);
    await restarted.get(path).expect(404);
    await restarted.delete(firstPath).set('Authorization', auth).expect(200);
  });

  afterEach(async () => {
    await app.close();
  });
});
