# DailyCare POS

POS for a grocery and pharmacy store.

| Folder | What it is |
|---|---|
| `web/` | The screens (Vue 3, TypeScript, Tailwind) |
| `desktop/` | The installable desktop app (Electron) |
| `docs/api.md` | What the back end must do |
| `web/mock/` | **Temporary** stand-in server, for trying the screens only |
| `POS/`, `Components.png` | Design exports |

## Try it (needs Node.js 22.12 or later)

```sh
cd web
npm install
npm run build
npm run mock
```

Open http://localhost:8000 and sign in with password `demo1234`:

- `josh`: super admin, can change the business name and logo in System Settings
- `ama`: cashier, has no System Settings

The stand-in forgets all changes when it stops.

To try the desktop app, leave that running and in a second terminal:

```sh
cd desktop
npm install
npm start
```

Enter `localhost:8000` as the server address. `Ctrl+Shift+S` changes it later.

## Checks

`npm test` in `web/` and in `desktop/`. `npm run build` in `web/` also type-checks.

## Windows installer

On a Windows PC, run `npm run dist` in `desktop/`. The installer appears in
`desktop/dist/`. It is not code-signed, so Windows will show a warning.

## Not done yet

- The real back end and database
- All screens other than sign-in, the layout, and name and logo settings
- Receipt printing (printer not chosen)
- Offline sync between a branch and head office
