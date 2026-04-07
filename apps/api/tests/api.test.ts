import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { marketplaceService } from '../src/marketplace-service.js';
import { MockStore } from '../src/mock-store.js';

describe('Freelancer API', () => {
  let app: INestApplication;

  beforeEach(async () => {
    (marketplaceService as unknown as { prisma: unknown }).prisma = null;
    (marketplaceService as unknown as { mock: MockStore }).mock = new MockStore();

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns health status', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      service: 'freelancer-api',
    });
  });

  it('returns published listings', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/listings');

    expect(response.status).toBe(200);
    expect(response.body.length).toBeGreaterThan(0);
    expect((await request(app.getHttpServer()).get('/api/v1/listings/listing-1')).status).toBe(200);
  });

  it('returns seeker application history for the demo seeker', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/me/applications')
      .set('x-demo-user-id', 'user-seeker-1');

    expect(response.status).toBe(200);
    expect(response.body[0].listingId).toBe('listing-1');
    expect(
      (await request(app.getHttpServer()).get('/api/v1/me/received-applications').set('x-demo-user-id', 'user-hirer-1'))
        .status,
    ).toBe(200);
  });

  it('returns auth providers', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/auth/providers');

    expect(response.status).toBe(200);
    expect(response.body.providers).toHaveLength(4);
  });

  it('supports development email sign-in', async () => {
    const startResponse = await request(app.getHttpServer())
      .post('/api/v1/auth/email/start')
      .send({ email: 'builder@example.com' });

    expect(startResponse.status).toBe(201);
    expect(startResponse.body.code).toBeTruthy();

    const verifyResponse = await request(app.getHttpServer())
      .post('/api/v1/auth/email/verify')
      .send({ email: 'builder@example.com', code: startResponse.body.code });

    expect(verifyResponse.status).toBe(201);
    expect(verifyResponse.body.token).toBeTruthy();
    expect(verifyResponse.body.user.email).toBe('builder@example.com');
  });

  it('requires authentication for me endpoints', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/me');
    expect(response.status).toBe(400);
  });

  it('supports profile updates and listing management for hirers', async () => {
    const meResponse = await request(app.getHttpServer()).get('/api/v1/me').set('x-demo-user-id', 'user-seeker-1');
    expect(meResponse.status).toBe(200);

    const updateSeeker = await request(app.getHttpServer())
      .patch('/api/v1/me/seeker-profile')
      .set('x-demo-user-id', 'user-seeker-1')
      .send({
        headline: 'Updated seeker',
        bio: 'I can help with flexible bilingual assignments across events and operations.',
        skills: ['Support'],
        languages: ['English'],
        preferredLocations: ['Tokyo'],
        workModes: ['remote'],
        compensationExpectation: 'Hourly',
        availability: 'Now',
      });
    expect(updateSeeker.status).toBe(200);

    const updateHirer = await request(app.getHttpServer())
      .patch('/api/v1/me/hirer-profile')
      .set('x-demo-user-id', 'user-hirer-1')
      .send({
        profileType: 'company',
        organizationName: 'North Star',
        contactName: 'Kai',
        summary: 'We need dependable bilingual gig workers for operations and customer support shifts.',
        website: '',
        country: 'Japan',
        city: 'Tokyo',
        verified: true,
      });
    expect(updateHirer.status).toBe(200);

    const createdListing = await request(app.getHttpServer())
      .post('/api/v1/listings')
      .set('x-demo-user-id', 'user-hirer-1')
      .send({
        title: 'Temp Event Host',
        description: 'Support registration, answer guest questions, and help the team run a fast-moving event.',
        category: 'Events',
        skills: ['Support'],
        compensationType: 'daily',
        compensationAmount: 'JPY 18000',
        workMode: 'on-site',
        remote: false,
        country: 'Japan',
        city: 'Tokyo',
        timezone: 'Asia/Tokyo',
        languageRequirements: ['English'],
      });
    expect(createdListing.status).toBe(201);

    const listingId = createdListing.body.id;

    expect(
      (await request(app.getHttpServer()).patch(`/api/v1/listings/${listingId}`).set('x-demo-user-id', 'user-hirer-1').send({
        title: 'Temp Event Lead',
      })).status,
    ).toBe(200);
    expect(
      (await request(app.getHttpServer()).post(`/api/v1/listings/${listingId}/publish`).set('x-demo-user-id', 'user-hirer-1')).status,
    ).toBe(201);
    expect(
      (await request(app.getHttpServer()).post(`/api/v1/listings/${listingId}/close`).set('x-demo-user-id', 'user-hirer-1')).status,
    ).toBe(201);
  });

  it('covers listing and thread not found branches', async () => {
    expect((await request(app.getHttpServer()).get('/api/v1/listings/missing')).status).toBe(404);
    expect(
      (await request(app.getHttpServer()).patch('/api/v1/listings/missing').set('x-demo-user-id', 'user-hirer-1').send({
        title: 'Missing',
      })).status,
    ).toBe(404);
    expect(
      (await request(app.getHttpServer()).post('/api/v1/listings/missing/publish').set('x-demo-user-id', 'user-hirer-1'))
        .status,
    ).toBe(404);
    expect(
      (await request(app.getHttpServer()).post('/api/v1/listings/missing/close').set('x-demo-user-id', 'user-hirer-1'))
        .status,
    ).toBe(404);
    expect(
      (await request(app.getHttpServer()).get('/api/v1/threads/missing/messages').set('x-demo-user-id', 'user-seeker-1'))
        .status,
    ).toBe(404);
  });

  it('covers applications, inbox, and admin authorization branches', async () => {
    const listing = await request(app.getHttpServer())
      .post('/api/v1/listings')
      .set('x-demo-user-id', 'user-hirer-1')
      .send({
        title: 'Field Support',
        description: 'Assist with a short field support project and coordinate updates with the operations team.',
        category: 'Operations',
        skills: ['Coordination'],
        compensationType: 'daily',
        compensationAmount: 'JPY 15000',
        workMode: 'on-site',
        remote: false,
        country: 'Japan',
        city: 'Tokyo',
        timezone: 'Asia/Tokyo',
        languageRequirements: ['English'],
      });
    const listingId = listing.body.id;
    await request(app.getHttpServer()).post(`/api/v1/listings/${listingId}/publish`).set('x-demo-user-id', 'user-hirer-1');

    const application = await request(app.getHttpServer())
      .post(`/api/v1/listings/${listingId}/applications`)
      .set('x-demo-user-id', 'user-seeker-1')
      .send({ coverNote: 'I can support this assignment and start this week.' });

    expect(application.status).toBe(201);
    expect((await request(app.getHttpServer()).get('/api/v1/threads').set('x-demo-user-id', 'user-seeker-1')).status).toBe(200);
    expect(
      (await request(app.getHttpServer()).get('/api/v1/threads/thread-1/messages').set('x-demo-user-id', 'user-seeker-1')).status,
    ).toBe(200);
    expect(
      (await request(app.getHttpServer())
        .post('/api/v1/threads/thread-1/messages')
        .set('x-demo-user-id', 'user-seeker-1')
        .send({ body: 'Thanks for the message.' })).status,
    ).toBe(201);

    expect(
      (await request(app.getHttpServer())
        .patch(`/api/v1/applications/${application.body.id}`)
        .set('x-demo-user-id', 'user-hirer-1')
        .send({ status: 'accepted' })).status,
    ).toBe(200);
    expect(
      (await request(app.getHttpServer())
        .patch('/api/v1/applications/missing')
        .set('x-demo-user-id', 'user-hirer-1')
        .send({ status: 'accepted' })).status,
    ).toBe(404);

    expect((await request(app.getHttpServer()).get('/api/v1/admin/users').set('x-demo-user-id', 'user-seeker-1')).status).toBe(
      403,
    );
    expect(
      (await request(app.getHttpServer()).get('/api/v1/admin/listings').set('x-demo-user-id', 'user-seeker-1')).status,
    ).toBe(403);
    expect(
      (await request(app.getHttpServer()).get('/api/v1/admin/reports').set('x-demo-user-id', 'user-seeker-1')).status,
    ).toBe(403);
    expect(
      (
        await request(app.getHttpServer())
          .post('/api/v1/admin/moderation-actions')
          .set('x-demo-user-id', 'user-seeker-1')
          .send({ action: 'lock-thread', targetId: 'thread-1', reason: 'Denied' })
      ).status,
    ).toBe(403);
    expect((await request(app.getHttpServer()).get('/api/v1/admin/users').set('x-demo-user-id', 'user-admin-1')).status).toBe(
      200,
    );
    expect(
      (await request(app.getHttpServer()).get('/api/v1/admin/listings').set('x-demo-user-id', 'user-admin-1')).status,
    ).toBe(200);
    expect(
      (await request(app.getHttpServer()).get('/api/v1/admin/reports').set('x-demo-user-id', 'user-admin-1')).status,
    ).toBe(200);
    expect(
      (
        await request(app.getHttpServer())
          .post('/api/v1/admin/moderation-actions')
          .set('x-demo-user-id', 'user-admin-1')
          .send({ action: 'lock-thread', targetId: 'thread-1', reason: 'Testing' })
      ).status,
    ).toBe(201);
  });
});
