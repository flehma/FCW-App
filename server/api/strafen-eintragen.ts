import { getConnection } from '../utils/db.js';

function aktuellerMonat(): string {
    const now = new Date();
    const monat = String(now.getMonth() + 1).padStart(2, '0');
    return `${now.getFullYear()}-${monat}`;
}

export default defineEventHandler(async (event: any) => {
    try {
        const requestBody = await readBody(event)
        const connection = await getConnection();

        // Geld-Strafen werden ab sofort pro Monat gesammelt statt in einem
        // einzigen laufenden Zähler. Kommt in einem bereits beglichenen Monat
        // eine neue Strafe dazu, wird der Monat automatisch wieder als offen markiert.
        if (requestBody.geld > 0) {
            const monat = aktuellerMonat();
            await connection.execute(
                `INSERT INTO strafen_monat (spielerId, monat, geld, bezahlt, bezahlt_am)
                 VALUES (?, ?, ?, FALSE, NULL)
                 ON DUPLICATE KEY UPDATE
                    geld = geld + VALUES(geld),
                    bezahlt = FALSE,
                    bezahlt_am = NULL`,
                [requestBody.spieler.id, monat, requestBody.geld]
            );
        }

        // Bierkisten bleiben wie bisher ein laufender Zähler ohne Monatszuordnung.
        if (requestBody.kiste > 0) {
            await connection.execute(
                `UPDATE spieler_strafen SET kiste = kiste + ? WHERE spielerId = ?;`,
                [requestBody.kiste, requestBody.spieler.id]
            );
        }

        // Feed-Log
        const [spieler] = await connection.execute(`SELECT name FROM kader WHERE id = ${requestBody.spieler.id}`) as any;
        const name = spieler[0]?.name ?? 'Unbekannt';
        const teile = [];
        if (requestBody.geld > 0) teile.push(`${requestBody.geld}€`);
        if (requestBody.kiste > 0) teile.push(`${requestBody.kiste} Kiste(n) Bier`);
        await connection.execute(
            'INSERT INTO activity_log (typ, spieler_name, beschreibung) VALUES (?, ?, ?)',
            ['strafe', name, `hat eine Strafe erhalten: ${requestBody.strafeName} (${teile.join(' + ')})`]
        );

        await connection.end();
        return { success: true };
    } catch (error) {
        console.error('Database error:', error);
        return { error: error.message };
    }
});
