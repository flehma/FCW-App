import { getConnection } from '../utils/db.js';

export default defineEventHandler(async (event: any) => {
    try {
        const { spielerId } = await readBody(event);
        const connection = await getConnection();

        await connection.execute(
            `UPDATE strafen_monat SET bezahlt = TRUE, bezahlt_am = NOW() WHERE spielerId = ? AND bezahlt = FALSE`,
            [spielerId]
        );

        await connection.end();
        return { success: true };
    } catch (error) {
        console.error('Database error:', error);
        return { error: error.message };
    }
});
