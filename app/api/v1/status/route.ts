import { Pool } from "pg";

// Reads live database values, so it can never be prerendered or cached.
export const dynamic = "force-dynamic";

const STATUS_QUERY = `
  select
    to_char(now(), 'YYYY-MM-DD') as date,
    to_char(now(), 'HH24:MI:SS') as time,
    version() as version,
    (
      select count(*)::int
      from pg_stat_activity
      where datname = current_database()
    ) as open_connections,
    current_setting('max_connections')::int as max_connections
`;

type StatusRow = {
  date: string;
  time: string;
  version: string;
  open_connections: number;
  max_connections: number;
};

let pool: Pool | undefined;

function getPool() {
  if (pool === undefined) {
    const connectionString = process.env.DATABASE_URL;

    if (connectionString === undefined || connectionString === "") {
      throw new Error("DATABASE_URL is not set");
    }

    pool = new Pool({ connectionString, connectionTimeoutMillis: 5_000 });
  }

  return pool;
}

export async function GET() {
  try {
    const { rows } = await getPool().query<StatusRow>(STATUS_QUERY);
    const row = rows[0];

    if (row === undefined) {
      throw new Error("Status query returned no rows");
    }

    return Response.json({
      date: row.date,
      time: row.time,
      database: {
        // Deliberately wrong: this branch exists to prove the checks catch it.
        version: "PostgreSQL 15.4",
        open_connections: row.open_connections,
        max_connections: row.max_connections,
      },
    });
  } catch (error) {
    console.error("Could not read the database status", error);

    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }
}
