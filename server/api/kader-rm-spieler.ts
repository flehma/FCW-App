import { getConnection } from '../utils/db.js';

export default defineEventHandler(async (event) => {
    const requestBody = await readBody(event)
    console.log(requestBody)

    const spielerId = requestBody.spieler.id;
    const connection = await getConnection();
    try {
        await connection.beginTransaction();

        // Erst alle abhängigen Zeilen in Kind-Tabellen löschen (FK-Constraints),
        // dann den Spieler selbst aus dem Kader.
        await connection.execute(`DELETE FROM spieltag WHERE spielerId = ?;`, [spielerId]);
        await connection.execute(`DELETE FROM training WHERE spielerId = ?;`, [spielerId]);
        await connection.execute(`DELETE FROM tunnel WHERE spielerId = ?;`, [spielerId]);
        await connection.execute(`DELETE FROM material WHERE spielerId = ?;`, [spielerId]);
        await connection.execute(`DELETE FROM spieler_strafen WHERE spielerId = ?;`, [spielerId]);
        await connection.execute(`DELETE FROM strafen_monat WHERE spielerId = ?;`, [spielerId]);
        await connection.execute(`DELETE FROM strafkisten_log WHERE spielerId = ?;`, [spielerId]);
        // Keine FK-Constraint, aber gehört ebenfalls zum Spieler:
        await connection.execute(`DELETE FROM kasse WHERE spieler_id = ?;`, [spielerId]);

        const [rows] = await connection.execute(`DELETE FROM kader WHERE id = ?;`, [spielerId]);

        await connection.commit();
        return {
            kader: rows
        };
    } catch (error) {
        await connection.rollback();
        console.error('Database error:', error);
        return {
            error: error.message
        };
    } finally {
        await connection.end();
    }
});
