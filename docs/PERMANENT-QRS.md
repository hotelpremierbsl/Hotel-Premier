# Permanent public QR destinations

The owner verified the 14 room numbers on 8 December 2026. Public room IDs and category mappings are stored once in `content/settings.json` (`qrRooms`). They contain no guest records, network passwords or router administrator information.

Reception and restaurant links keep their existing format. Room links use `https://hotelpremier.in/?entry=room&room=310#concierge` (with the actual room number). The apex redirects to the current www site. Six additional section destinations use the same domain. Never add release numbers, dates or content identifiers to printed URLs.

QR Studio reads the public room register without a Wi-Fi backend. Its address is fixed to the permanent domain. The room selector includes all active verified rooms, and room downloads include the room number in the filename. Website and room QR codes work independently of guest Wi-Fi setup.

Keep room IDs and route aliases compatible indefinitely. To retire a room, retain its record with `active: false`: new QR generation is disabled, while an existing link shows reception guidance. Do not reuse an ID for a different room. Domain renewal and continued route support are required for long-term printed-link validity.

Run `node scripts/export-qr-pack.cjs` to create 22 public QR destinations under `.cache/permanent-qr-pack`: reception, restaurant, six hotel sections and 14 rooms. Each has a raw SVG, raw PNG and branded print-card PNG; PRINT-CARDS.html prints A5 cards. A destination manifest records every encoded URL. The bundled local encoder is used; no external QR service or tracking redirect is involved.

Validation: 97 regression suites passed; standard build and public checks passed with zero errors or warnings. Physical phone scanning and print-stock/size acceptance should be checked before bulk printing. No router, POS, Wi-Fi credential, DNS or release-gate changes are part of this update.
