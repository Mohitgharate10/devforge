import { beforeEach, describe, expect, it, vi } from 'vitest';

const database = vi.hoisted(() => ({
  queryRaw: vi.fn(),
}));

vi.mock('@devforge/database', () => ({
  prisma: {
    $queryRaw: database.queryRaw,
  },
}));

import { GET } from './route';

describe('GET /api/v1/health/db', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 200 when the database responds to SELECT 1', async () => {
    database.queryRaw.mockResolvedValue([{ '?column?': 1 }]);

    const response = await GET(new Request('http://localhost/api/v1/health/db'));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.data).toMatchObject({
      status: 'ok',
      database: 'connected',
    });
    expect(payload.data.timestamp).toEqual(expect.any(String));
    expect(payload.meta.requestId).toEqual(expect.any(String));
    expect(database.queryRaw).toHaveBeenCalledTimes(1);
  });

  it('returns 503 EXTERNAL_DEPENDENCY_FAILED when the database query fails', async () => {
    database.queryRaw.mockRejectedValue(new Error('Connection refused'));

    const response = await GET(new Request('http://localhost/api/v1/health/db'));
    const payload = await response.json();

    expect(response.status).toBe(503);
    expect(payload.error.code).toBe('EXTERNAL_DEPENDENCY_FAILED');
    expect(payload.error.message).toBe('Database health check failed.');
    expect(payload.meta.requestId).toEqual(expect.any(String));
  });
});
