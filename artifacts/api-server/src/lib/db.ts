import { Pool } from "pg";

export const pool: Pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function upsertUser(
  clerkUserId: string,
  email: string | null,
  name: string | null,
): Promise<void> {
  await pool.query(
    `INSERT INTO users (clerk_user_id, email, name, last_seen_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (clerk_user_id) DO UPDATE
       SET email = COALESCE(EXCLUDED.email, users.email),
           name = COALESCE(EXCLUDED.name, users.name),
           last_seen_at = NOW()`,
    [clerkUserId, email, name],
  );
}

export async function logAiRequest(
  clerkUserId: string,
  requestType: string,
): Promise<void> {
  await pool.query(
    `INSERT INTO ai_request_logs (clerk_user_id, request_type) VALUES ($1, $2)`,
    [clerkUserId, requestType],
  );
}

export interface AdminStats {
  totalUsers: number;
  totalAiRequests: number;
  requestsLast24h: number;
  requestsLast7d: number;
  byType: Array<{ type: string; count: number }>;
  recentUsers: Array<{
    email: string | null;
    name: string | null;
    createdAt: string;
    lastSeenAt: string;
  }>;
  topUsers: Array<{
    email: string | null;
    name: string | null;
    requestCount: number;
  }>;
}

export async function getAdminStats(): Promise<AdminStats> {
  const [totals, byType, recent, top] = await Promise.all([
    pool.query<{
      total_users: string;
      total_requests: string;
      last24: string;
      last7d: string;
    }>(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM ai_request_logs) AS total_requests,
        (SELECT COUNT(*) FROM ai_request_logs WHERE created_at > NOW() - INTERVAL '24 hours') AS last24,
        (SELECT COUNT(*) FROM ai_request_logs WHERE created_at > NOW() - INTERVAL '7 days') AS last7d
    `),
    pool.query<{ request_type: string; count: string }>(`
      SELECT request_type, COUNT(*)::text AS count
      FROM ai_request_logs
      GROUP BY request_type
      ORDER BY COUNT(*) DESC
    `),
    pool.query<{
      email: string | null;
      name: string | null;
      created_at: Date;
      last_seen_at: Date;
    }>(`
      SELECT email, name, created_at, last_seen_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 20
    `),
    pool.query<{
      email: string | null;
      name: string | null;
      request_count: string;
    }>(`
      SELECT u.email, u.name, COUNT(l.id)::text AS request_count
      FROM users u
      LEFT JOIN ai_request_logs l ON l.clerk_user_id = u.clerk_user_id
      GROUP BY u.id, u.email, u.name
      ORDER BY COUNT(l.id) DESC
      LIMIT 10
    `),
  ]);

  const t = totals.rows[0];
  return {
    totalUsers: Number(t?.total_users ?? 0),
    totalAiRequests: Number(t?.total_requests ?? 0),
    requestsLast24h: Number(t?.last24 ?? 0),
    requestsLast7d: Number(t?.last7d ?? 0),
    byType: byType.rows.map((r) => ({
      type: r.request_type,
      count: Number(r.count),
    })),
    recentUsers: recent.rows.map((r) => ({
      email: r.email,
      name: r.name,
      createdAt: r.created_at.toISOString(),
      lastSeenAt: r.last_seen_at.toISOString(),
    })),
    topUsers: top.rows.map((r) => ({
      email: r.email,
      name: r.name,
      requestCount: Number(r.request_count),
    })),
  };
}
