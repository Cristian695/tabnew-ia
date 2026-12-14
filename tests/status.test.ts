import { Pool } from "pg";
import { afterAll, describe, expect, it } from "vitest";

import { BASE_URL } from "./server";

// The route is only trusted if it agrees with the database it reads from, so
// the test queries Postgres directly and compares both answers.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

afterAll(async () => {
  await pool.end();
});

async function queryOne<T>(sql: string): Promise<T> {
  const { rows } = await pool.query<T>(sql);

  return rows[0];
}

async function getStatus() {
  const response = await fetch(`${BASE_URL}/api/v1/status`);

  expect(response.status).toBe(200);

  return response.json();
}

describe("GET /api/v1/status", () => {
  it("returns the current date and time", async () => {
    const status = await getStatus();
    const now = await queryOne<{ date: string; time: string }>(
      "select to_char(now(), 'YYYY-MM-DD') as date, to_char(now(), 'HH24:MI:SS') as time",
    );

    expect(status.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(status.time).toMatch(/^\d{2}:\d{2}:\d{2}$/);

    const reported = new Date(`${status.date}T${status.time}`).getTime();
    const expected = new Date(`${now.date}T${now.time}`).getTime();

    expect(Math.abs(reported - expected)).toBeLessThan(60_000);
  });

  it("returns the version and the connection counts of the database", async () => {
    const status = await getStatus();
    const database = await queryOne<{
      version: string;
      max_connections: number;
    }>(
      "select version() as version, current_setting('max_connections')::int as max_connections",
    );

    expect(status.database.version).toBe(database.version);
    expect(status.database.version).toMatch(/^PostgreSQL \d+/);
    expect(status.database.max_connections).toBe(database.max_connections);
    expect(status.database.open_connections).toBeGreaterThanOrEqual(1);
    expect(status.database.open_connections).toBeLessThanOrEqual(
      status.database.max_connections,
    );
  });

  // Deliberately has no expect: this branch exists to prove that ESLint's
  // vitest/expect-expect rule catches tests without assertions.
  it("returns the status payload", async () => {
    const response = await fetch(`${BASE_URL}/api/v1/status`);

    console.log(await response.json());
  });
});
