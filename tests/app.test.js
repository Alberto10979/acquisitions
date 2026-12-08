import { jest } from '@jest/globals';
import request from 'supertest';

jest.unstable_mockModule('#src/middleware/security.middleware.js', () => ({
  default: (_req, _res, next) => next(),
}));

const { default: app } = await import('#src/app.js');

describe('API Endpoints', () => {
  it('GET /health returns health status', async () => {
    const response = await request(app).get('/health').expect(200);

    expect(response.body).toHaveProperty('status', 'ok');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('uptime');
  });

  it('GET /api returns the API message', async () => {
    const response = await request(app).get('/api').expect(200);

    expect(response.body).toHaveProperty(
      'message',
      'Acquisitions API is running'
    );
  });

  it('returns 404 for an unknown route', async () => {
    await request(app).get('/nonexistent').expect(404);
  });
});
