import { getConnection } from '../utils/db.js';

export default defineEventHandler(async () => {
    try {
        const connection = await getConnection();
        const [rows] = await connection.execute(`
            SELECT k.id AS spielerId, k.name, COALESCE(SUM(sm.geld), 0) AS offen
            FROM kader k
            JOIN strafen_monat sm ON sm.spielerId = k.id AND sm.bezahlt = FALSE
            GROUP BY k.id, k.name
            HAVING offen > 0
            ORDER BY k.name
        `);
        await connection.end();
        return { spieler: rows };
    } catch (error) {
        console.error('Database error:', error);
        return { error: error.message };
    }
});
