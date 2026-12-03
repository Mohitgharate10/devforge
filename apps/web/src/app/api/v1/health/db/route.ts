import { prisma } from '@devforge/database';

import { failure, success } from '@/server/shared/http/api-response';

export const dynamic = 'force-dynamic';

/**
 * Verifies live database connectivity with a lightweight query.
 */
export async function GET(request: Request) {
  const requestId = request.headers.get('x-request-id') ?? crypto.randomUUID();

  try {
    await prisma.$queryRaw`SELECT 1`;

    return success(
      {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
      requestId,
    );
  } catch {
    return failure(
      {
        code: 'EXTERNAL_DEPENDENCY_FAILED',
        message: 'Database health check failed.',
        status: 503,
      },
      requestId,
    );
  }
}
