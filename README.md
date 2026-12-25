# BANG! Online – nový projekt

## Spuštění
```bash
npm install
npm start
```
Otevři `http://localhost:3000`.

## Online nasazení
Na Renderu vytvoř Web Service z GitHub repozitáře:
- Build Command: `npm install`
- Start Command: `npm start`
- Environment: Node
- Root Directory: prázdné

## Struktura
- `server.js` – Express, Socket.IO a místnosti
- `game/cards.js` – 80 karet a jejich hodnoty
- `game/characters.js` – 16 postav
- `game/engine.js` – stav hry, vzdálenosti, akce a reakce
- `game/bot.js` – základní rozhodování botů
- `public/` – klient

## Stav
Toto je rozpracovaná technická verze, ne hotová hra. Automatické testy aktuálně ověřují balíček, role, základní ochranu tajných informací, vzdálenosti, BANG!/Vedle!, Volcanic a Pivo. Pro úplnou shodu se specifikací je nutné doplnit zbývající schopnosti a reakční větve, kompletní pravidla vícehráčových karet, volby při dobírání, spolehlivý reconnect, důslednou validaci síťových akcí a všech 15 scénářů. Multiplayer ani celá partie zatím nejsou integračně ověřeny. Grafika je prototypová a originální skeny karet nejsou součástí projektu.
