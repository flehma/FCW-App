import { getConnection } from '../utils/db';

// Alle Spielernamen, die in der Chronik vorkommen – inkl. ehemaliger Spieler,
// die nicht mehr im Kader sind (activity_log speichert den Namen als Text).
export default defineEventHandler(async () => {
  const conn = await getConnection();
  try {
    const [rows] = await conn.execute(
      'SELECT DISTINCT spieler_name FROM activity_log ORDER BY spieler_name ASC'
    ) as any;
    return rows.map((r: any) => r.spieler_name);
  } finally {
    await conn.end();
  }
});
