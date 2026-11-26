# Knight — your personal chess club

Knight is a personal chess app with a React frontend, a Django REST backend, and PostgreSQL storage. It brings a charcoal-and-green chess interface together with playable boards, practice bots, puzzles, lessons, game review, profiles, and appearance settings.

The interface and artwork are original. Knight is independent of Chess.com and the players referenced by its training features.

## Start the complete app

You need Docker with Docker Compose and Python 3. The first build downloads the required images and dependencies.

Run from the project root:

```sh
python backend/setup_local.py && docker compose up --build -d
```

Open **<http://localhost:8080>**. Go to **Settings → Account** to create an account. Signing in enables server-backed games, Stockfish, and private multiplayer rooms.

The setup script creates `.env` with random Django and database secrets and preserves an existing configuration. Compose starts PostgreSQL, applies Django migrations, and serves React through nginx. PostgreSQL is the default database; its port is not exposed to the host.

```sh
docker compose logs -f          # View service logs
docker compose down            # Stop the app and keep database data
docker compose up -d           # Start it again
```

PostgreSQL data lives in the `chess_postgres` volume. Removing that volume, including with `docker compose down --volumes`, erases its saved accounts and games.

## Features

| Area | Included behavior |
| --- | --- |
| Chessboard | Click or drag to move, legal-move hints, captures, castling, en passant, promotion, board flipping, and coordinates a–h / 1–8. |
| Practice opponents | Five bots: Magnus Carlsen, Hikaru Nakamura, Viswanathan Anand, Garry Kasparov, and Judit Polgár. Each has Beginner, Club, Advanced, and Master levels. |
| Multiplayer | Two players on one device, or separate signed-in accounts in a private room on your Django server. |
| Clocks | 10, 15, or 20 minutes per player, without increment. Games finish on timeout and show the result; the server checks whether timeout should instead be a draw. |
| Profiles | Username, display name, profile picture, country, bio, game history, achievements, XP, and progression levels. |
| Puzzles | Unlimited generated mate-in-one practice with verified solutions, plus curated mating patterns. |
| Learning | Thirty lessons with explanations, quizzes, and board practice across fundamentals, tactics, openings, defense, strategy, calculation, and endings. |
| Coach | Guided study paths and training advice with a Magnus-inspired presentation. |
| Game review | Move replay, evaluations, suggested moves, move labels, estimated accuracy, and PGN import/export. |
| Opening recognition | More than 70 curated opening lines with names, ECO codes, and short explanations. |
| Customization | Six board themes, two piece styles, piece colors, coordinates, sounds, legal-move hints, promotion preferences, and automatic board flipping. |

**Board themes and piece appearance are changed only in Settings.** The board’s settings link opens that page.

XP levels track activity in this app; they are not FIDE or online chess ratings. Same-device games count as practice and do not assign a personal win to either account.

## Browser preview and full-stack mode

| | Private hosted preview | Local Docker installation |
| --- | --- | --- |
| Application | Static React app | React, Django, PostgreSQL, and Stockfish |
| Games | Browser bots and same-device multiplayer | Browser play plus authenticated server games and private rooms |
| Engine | JavaScript engine running in a Web Worker | Stockfish for connected games; browser engine remains available offline |
| Saved data | This browser’s local storage | Device data plus account records in PostgreSQL |
| Accounts and rooms | Require a separately connected Django API | Available after the services start |

Sites hosts the static React build. It does **not** run Django, PostgreSQL, or Stockfish. The supplied Docker project runs those services on your computer or on a server you manage.

When signed in to the full app, newly created connected games are validated and stored by Django. If the server is unavailable, the app can start a separate browser game; an existing private room still needs its server connection.

## Play, learn, and review

1. In **Play**, choose a computer opponent or **Multiplayer → Same device**. Pick the time control and start the game.
2. For separate devices, create accounts on the same Django installation, select **Online room**, and share the room code with the other player.
3. Use **Puzzles** for repeated mating practice. Each generated solution is checked against legal chess moves and actual checkmate.
4. Work through **Learn** at your own pace. All 30 lessons are available from the start; quizzes and practice positions reinforce each topic.
5. Open **Game Review** after a game, or import a PGN. Step through the moves and export the game when needed. Live multiplayer games cannot receive server analysis before they finish.
6. Edit your profile and appearance in **Settings**. **Settings → Your data** exports a JSON backup without your password or sign-in token.

Opening recognition matches move-sequence prefixes. It is a curated catalog, not a complete database that identifies every transposition.

The unlimited puzzle generator focuses on **mate in one**. It is not a broad imported tactical collection or an unlimited multi-move puzzle curriculum. Generated positions can repeat across sessions; browser generation avoids repeats within the current session.

The learning path progresses from beginner topics to advanced study habits. It is a practical curriculum, not a guarantee of grandmaster strength. The named bots and coach are independent training features, not endorsements, exact recreations of the players’ strength, or access to the real players.

## Engines and analysis

The browser engine uses bounded alpha-beta search and a positional evaluation in a Web Worker so the board stays responsive. The four levels vary its search budget. “Master” is its highest setting, not a certified playing-strength claim.

The Django image installs Stockfish. Its four settings use Skill Levels 0, 6, 14, and 20; the highest setting uses a one-second move budget. Actual strength depends on hardware and available thinking time. Without an available Stockfish executable, the backend reports its limited local search or material/positional fallback.

Review accuracy is an **estimated training score**, not Chess.com’s formula or an official rating. Short searches can miss tactics. Browser review limits search time to keep long games responsive; any remaining moves receive static evaluation and an `unrated` label. Accuracy excludes those unrated moves, and the result reports analysis coverage.

## Persistence and offline use

Browser profiles, preferences, progress, and local games are saved on the current device. Clearing the browser’s site data removes them. Export a backup first if you want to retain a copy.

Signed-in account records, connected games, server-awarded XP, and supported progress updates live in PostgreSQL. Existing anonymous browser games are not automatically uploaded or merged into the account’s server history. Device data and server records have separate storage lifecycles.

Production builds include a service worker that caches the app, piece assets, and chess engine after the first successful online load. Once installation completes, browser bots, same-device chess, lessons, and local puzzles can run without an Internet connection. Accounts, private rooms, and Stockfish still require the Django server.

For reliable offline loading, use the self-hosted app at `localhost` or over HTTPS. Service workers do not install on ordinary HTTP LAN addresses. A hosted preview’s sign-in layer may require connectivity independently of the app cache. The development server does not register the production service worker.

## Private LAN multiplayer

Find the host computer’s LAN IP and update `.env`. For example:

```dotenv
BIND_ADDRESS=0.0.0.0
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1,backend,192.168.1.20
CORS_ALLOWED_ORIGINS=http://localhost:8080,http://192.168.1.20:8080
```

Run `docker compose up --build -d` again. Both players open `http://192.168.1.20:8080`, sign in to separate accounts, and use the same room code. Allow the app’s port through the host firewall if needed. LAN play needs the local network, but no external chess service.

The default binding is `127.0.0.1`. For access beyond a trusted LAN, use an HTTPS reverse proxy and configure the correct hosts and origins. Keep PostgreSQL private.

## Development

Use Node.js 22 or later for the frontend and Python 3.12 for the backend.

```sh
npm ci
npm run dev
```

Vite proxies `/api` to `http://127.0.0.1:8000`. Start Django on that port separately. The normal database configuration uses the `POSTGRES_*` environment variables and requires `DJANGO_SECRET_KEY`; these variables must be exported when running Django outside Compose. See the [backend setup and API documentation](backend/README.md).

For isolated backend development or unit tests, `SQLITE_TEST=1` explicitly enables SQLite. This override does not change the PostgreSQL Docker configuration.

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r backend/requirements.txt
cd backend
SQLITE_TEST=1 python manage.py migrate
SQLITE_TEST=1 python manage.py runserver 127.0.0.1:8000
```

On Windows, activate the environment using `.venv\Scripts\activate`; set `SQLITE_TEST=1` using your shell’s environment-variable syntax. Set `STOCKFISH_PATH` to an installed Stockfish executable when developing outside Docker.

`npm run build` creates the production frontend in `dist/`. `npm run preview` serves that build locally. If the API lives at another origin, set `VITE_API_URL` before building and allow the frontend origin in Django’s CORS configuration.

## Verification

From the project root, run `npm test` for the frontend engine and data checks. With backend dependencies installed, run:

```sh
cd backend
SQLITE_TEST=1 python manage.py test chessapp
SQLITE_TEST=1 python manage.py check
```

The suites cover legal play, special moves, mates and draws, opening sequences, puzzle solutions, review, authentication, multiplayer permissions, clocks, and progress awards. SQLite tests do not verify PostgreSQL row-lock concurrency; use PostgreSQL for that validation. Production builds also validate the frontend bundle and emit the offline asset manifest.

Release verification: the production build passes, all 6 browser-engine/data tests pass, and all 21 Django tests pass. Additional real HTTP checks verified room play, permission rejection, server bot replies, profile updates, lesson rewards, draw agreement, cancellation, and PGN normalization. Browser checks verified local bot play, puzzles, theme changes, lesson completion, and imported-game review. Docker, PostgreSQL concurrency, and browser-to-Django integration were not executable in the build environment; backend tests and HTTP smoke checks used the explicit SQLite test setting.

## Source download and project layout

Each production build regenerates **`public/downloads/knight-source.zip`**, served at `/downloads/knight-source.zip`. The archive contains the source snapshot used by that build, setup files, and documentation; it excludes secrets, installed dependencies, runtime data, and generated build output.

`SOURCE_VERSION.json` inside the archive records the app name, version, build timestamp, and `sourceSha256` fingerprint of the included source files. Use that metadata to identify the exact source snapshot supplied with a build.

| Path | Purpose |
| --- | --- |
| `frontend/src/components/` | Board, play modes, profiles, settings, lessons, coach, puzzles, and review UI. |
| `frontend/src/chess/` | Browser engine, worker client, bot profiles, and engine tests. |
| `frontend/src/data/` | Lesson content, opening catalog, and puzzle generation. |
| `backend/chessapp/` | Django models, validated game APIs, rooms, engine integration, and tests. |
| `backend/config/` | Django settings and application configuration. |
| `docker-compose.yml` | PostgreSQL, Django, and frontend service configuration. |
| `offline-plugin.js` | Production service-worker generation and app-shell caching. |

For endpoint payloads, game-state fields, profile statistics, clock rules, and backend configuration, read [backend/README.md](backend/README.md).


## License

The project's original code is licensed under the GNU General
Public License, version 3 only. See LICENSE for the full terms.

Third-party components retain their respective licenses.
See THIRD_PARTY_NOTICES.md.