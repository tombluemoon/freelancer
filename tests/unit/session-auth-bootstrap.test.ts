import { pathToFileURL } from 'node:url';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { MockStore } from '../../apps/api/src/mock-store.js';
import { bootstrap } from '../../apps/api/src/main.js';
import { marketplaceService } from '../../apps/api/src/marketplace-service.js';
import { requireUser } from '../../apps/api/src/current-user.js';
import { createSessionToken, parseSessionToken } from '../../apps/api/src/session-token.js';
import { mockStore } from '../../apps/api/src/store-instance.js';

describe('session tokens and user resolution', () => {
  it('creates and parses a valid session token', () => {
    const token = createSessionToken('user-seeker-1');
    expect(parseSessionToken(token)).toBe('user-seeker-1');
  });

  it('rejects invalid or malformed session tokens', () => {
    expect(parseSessionToken()).toBeNull();
    expect(parseSessionToken('')).toBeNull();
    expect(parseSessionToken('only-user-id')).toBeNull();
    expect(parseSessionToken('user.bad')).toBeNull();
    const valid = createSessionToken('user-seeker-1');
    const [userId, signature] = valid.split('.');
    const tampered = `${userId}.${signature.replace(/.$/, signature.endsWith('a') ? 'b' : 'a')}`;
    expect(parseSessionToken(tampered)).toBeNull();
  });

  it('uses the configured secret when present', () => {
    process.env.AUTH_SESSION_SECRET = 'custom-secret';
    const token = createSessionToken('custom-user');
    expect(parseSessionToken(token)).toBe('custom-user');
    delete process.env.AUTH_SESSION_SECRET;
  });

  it('resolves users from header or bearer token and rejects invalid cases', async () => {
    await expect(requireUser(marketplaceService, 'user-seeker-1')).resolves.toMatchObject({
      id: 'user-seeker-1',
    });

    const token = createSessionToken('user-hirer-1');
    await expect(requireUser(marketplaceService, undefined, `Bearer ${token}`)).resolves.toMatchObject({
      id: 'user-hirer-1',
    });

    await expect(requireUser(marketplaceService)).rejects.toBeInstanceOf(BadRequestException);
    await expect(requireUser(marketplaceService, 'missing-user')).rejects.toBeInstanceOf(BadRequestException);

    (marketplaceService as unknown as { mock: MockStore }).mock.users.push({
      id: 'suspended-user',
      email: 'suspended@example.com',
      displayName: 'Suspended',
      enabledRoles: ['seeker'],
      locale: 'en',
      suspended: true,
    });

    await expect(requireUser(marketplaceService, 'suspended-user')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('exports a shared mock store instance', () => {
    expect(mockStore).toBeInstanceOf(MockStore);
  });
});

describe('bootstrap', () => {
  afterEach(() => {
    delete process.env.PORT;
    vi.restoreAllMocks();
  });

  it('starts Nest on the default port', async () => {
    const listen = vi.fn();
    const create = vi.spyOn((await import('@nestjs/core')).NestFactory, 'create').mockResolvedValue({
      listen,
    } as never);

    await bootstrap();

    expect(create).toHaveBeenCalled();
    expect(listen).toHaveBeenCalledWith(3001);
  });

  it('starts Nest on the configured port', async () => {
    process.env.PORT = '4010';
    const listen = vi.fn();
    vi.spyOn((await import('@nestjs/core')).NestFactory, 'create').mockResolvedValue({
      listen,
    } as never);

    await bootstrap();

    expect(listen).toHaveBeenCalledWith(4010);
  });

  it('does not auto-bootstrap when imported outside the entry context', async () => {
    vi.resetModules();
    const create = vi.fn().mockResolvedValue({ listen: vi.fn() });
    vi.doMock('@nestjs/core', () => ({
      NestFactory: {
        create,
      },
    }));

    const originalArgv = [...process.argv];
    process.argv[1] = '/tmp/not-the-entry.js';

    const modulePath = pathToFileURL('/Volumes/TT-backup/Project/freelancer/apps/api/src/main.ts').href;
    await import(`${modulePath}?case=no-auto-run`);

    expect(create).not.toHaveBeenCalled();

    process.argv = originalArgv;
    vi.doUnmock('@nestjs/core');
  });

  it('auto-bootstraps when imported as the entry module', async () => {
    vi.resetModules();
    const listen = vi.fn();
    const create = vi.fn().mockResolvedValue({ listen });
    vi.doMock('@nestjs/core', () => ({
      NestFactory: {
        create,
      },
    }));

    const originalArgv = [...process.argv];
    process.argv[1] = '/Volumes/TT-backup/Project/freelancer/apps/api/src/main.ts';

    const modulePath = pathToFileURL('/Volumes/TT-backup/Project/freelancer/apps/api/src/main.ts').href;
    await import(`${modulePath}?case=auto-run`);

    expect(create).toHaveBeenCalled();

    process.argv = originalArgv;
    vi.doUnmock('@nestjs/core');
  });

  it('handles missing argv entry path without auto-bootstrap', async () => {
    vi.resetModules();
    const create = vi.fn().mockResolvedValue({ listen: vi.fn() });
    vi.doMock('@nestjs/core', () => ({
      NestFactory: {
        create,
      },
    }));

    const originalArgv = [...process.argv];
    delete process.argv[1];

    const modulePath = pathToFileURL('/Volumes/TT-backup/Project/freelancer/apps/api/src/main.ts').href;
    await import(`${modulePath}?case=no-argv`);

    expect(create).not.toHaveBeenCalled();

    process.argv = originalArgv;
    vi.doUnmock('@nestjs/core');
  });
});
