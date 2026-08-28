import { getConnection } from '../utils/db.js';

export default defineEventHandler(async () => {
    try {
        const connection = await getConnection();
        const [rows] = await connection.execute(`
            SELECT sm.spielerId, k.name, sm.monat, sm.geld, sm.bezahlt, sm.bezahlt_am
            FROM strafen_monat sm
            JOIN kader k ON k.id = sm.spielerId
            WHERE sm.geld > 0
            ORDER BY sm.monat DESC, k.name
        `);
        await connection.end();
        return { monate: rows };
    } catch (error) {
        console.error('Database error:', error);
        return { error: error.message };
    }
});
