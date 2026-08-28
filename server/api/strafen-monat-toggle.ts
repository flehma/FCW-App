import { getConnection } from '../utils/db.js';

export default defineEventHandler(async (event: any) => {
    try {
        const { spielerId, monat, bezahlt } = await readBody(event);
        const connection = await getConnection();

        await connection.execute(
            `UPDATE strafen_monat SET bezahlt = ?, bezahlt_am = ? WHERE spielerId = ? AND monat = ?`,
            [!!bezahlt, bezahlt ? new Date() : null, spielerId, monat]
        );

        await connection.end();
        return { success: true };
    } catch (error) {
        console.error('Database error:', error);
        return { error: error.message };
    }
});
