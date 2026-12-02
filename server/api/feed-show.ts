import { getConnection } from '../utils/db';

const ERLAUBTE_TYPEN = ['strafe', 'bier', 'material'];

export default defineEventHandler(async (event) => {
  const { spieler, typ } = getQuery(event);

  const bedingungen: string[] = [];
  const params: string[] = [];

  if (typeof spieler === 'string' && spieler.trim() !== '') {
    bedingungen.push('spieler_name = ?');
    params.push(spieler);
  }
  if (typeof typ === 'string' && ERLAUBTE_TYPEN.includes(typ)) {
    bedingungen.push('typ = ?');
    params.push(typ);
  }

  const where = bedingungen.length ? `WHERE ${bedingungen.join(' AND ')}` : '';

  const conn = await getConnection();
  try {
    const [rows] = await conn.execute(
      `SELECT * FROM activity_log ${where} ORDER BY erstellt_am DESC, id DESC`,
      params
    );
    return rows;
  } finally {
    await conn.end();
  }
});
