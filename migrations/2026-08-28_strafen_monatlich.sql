-- Führt eine monatliche Abrechnung für Geld-Strafen ein.
-- Statt eines einzigen laufenden Zählers (spieler_strafen.geld) wird ab sofort
-- pro Spieler UND Monat festgehalten, wie viel € in diesem Monat angefallen sind,
-- und ob der Betrag für diesen Monat beglichen wurde.
--
-- Bierkisten (spieler_strafen.kiste) sind NICHT betroffen und bleiben unverändert
-- als laufender Zähler wie bisher.
--
-- Muss einmalig auf JEDER bestehenden DB ausgeführt werden (erste + zweite Mannschaft):
--   docker exec -i mariadb-1 mariadb -uroot -p<PASSWORT> database < migrations/2026-08-28_strafen_monatlich.sql
--   docker exec -i mariadb-2 mariadb -uroot -p<PASSWORT> database < migrations/2026-08-28_strafen_monatlich.sql

CREATE TABLE IF NOT EXISTS strafen_monat (
    id INT AUTO_INCREMENT PRIMARY KEY,
    spielerId INT NOT NULL,
    monat CHAR(7) NOT NULL,              -- Format 'YYYY-MM'
    geld INT NOT NULL DEFAULT 0,
    bezahlt BOOLEAN NOT NULL DEFAULT FALSE,
    bezahlt_am DATETIME NULL,
    UNIQUE KEY unique_spieler_monat (spielerId, monat),
    FOREIGN KEY (spielerId) REFERENCES kader(id)
);

-- Altbestand übernehmen: alles, was bis zum 31.08.2026 an offenen Geld-Strafen
-- aufgelaufen ist, wird als Sammelposten für den Monat 2026-08 verbucht.
INSERT INTO strafen_monat (spielerId, monat, geld, bezahlt)
SELECT spielerId, '2026-08', geld, FALSE
FROM spieler_strafen
WHERE geld > 0;

-- spieler_strafen.geld wird ab jetzt nicht mehr genutzt (ersetzt durch strafen_monat).
-- Auf 0 setzen, damit keine Altwerte an alten Stellen doppelt auftauchen.
UPDATE spieler_strafen SET geld = 0;
