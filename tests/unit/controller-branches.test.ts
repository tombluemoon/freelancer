import { AuthController } from '../../apps/api/src/auth.controller.js';
import { marketplaceService } from '../../apps/api/src/marketplace-service.js';

describe('controller branch coverage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('covers auth controller database mode', () => {
    const controller = new AuthController();
    vi.spyOn(marketplaceService, 'getAuthProviders').mockReturnValue([
      { id: 'email', configured: true },
      { id: 'google', configured: true },
    ]);
    vi.spyOn(marketplaceService, 'isDatabaseEnabled').mockReturnValue(true);

    expect(controller.getProviders()).toEqual({
      providers: [
        { id: 'email', configured: true },
        { id: 'google', configured: true },
      ],
      mode: 'database',
    });
  });

  it('covers auth controller fallback body values', async () => {
    const controller = new AuthController();
    vi.spyOn(marketplaceService, 'startEmailSignIn').mockRejectedValueOnce(new Error('EMAIL_REQUIRED'));
    vi.spyOn(marketplaceService, 'verifyEmailSignIn').mockResolvedValueOnce({
      token: 'token',
      user: {
        id: 'user-1',
        email: 'user@example.com',
        displayName: 'User',
        enabledRoles: ['seeker'],
        locale: 'en',
        suspended: false,
      },
      mode: 'demo',
    });

    await expect(controller.startEmailSignIn({})).rejects.toThrow('EMAIL_REQUIRED');
    await expect(controller.verifyEmail({})).resolves.toMatchObject({ token: 'token' });
  });
});
