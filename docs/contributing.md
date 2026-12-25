# Contributing

Developer guide for the itch.io plugin. For using the plugin, see the [README](../README.md).

## Requirements

| Item | Version |
|---|---|
| Bun | `1.4.4` (the version CI uses) |
| Git | Any recent version |

The [SDK](https://github.com/AzPepoze/light-launcher-plugin-sdk) comes from GitHub, at the commit in `bun.lock`.

## Setup

1. In the plugin folder, install packages:
   ```sh
   bun install
   ```
2. Run the tests:
   ```sh
   bun test
   ```

To move to the newest SDK commit:

```sh
bun update @light-launcher/plugin-sdk
```

To try a local SDK checkout beside this repo:

```sh
(cd ../light-launcher-plugin-sdk && bun install && bun link)
bun link @light-launcher/plugin-sdk
```

## Commands

| Command | What it does |
|---|---|
| `bun install` | Installs packages |
| `bun test` | Runs all tests |
| `bun run typecheck` | Checks types with `tsc` |
| `bun run validate` | Checks `plugin.json` with `llp validate` |
| `bun run pack` | Packs `dist/itch-<version>.llplugin` |
| `bun run build:linux` | Builds `bin/linux-x64/itch` |
| `bun run build:windows` | Builds `bin/windows-x64/itch.exe` |

## Build

Each build makes one program per operating system. It includes the Bun runtime, so users do not need Bun to run it.

| Output | Size |
|---|---|
| `bin/linux-x64/itch` | About 90 MB |
| `bin/windows-x64/itch.exe` | About 116 MB |

Most of the size is the runtime. The plugin code is small.

> [!NOTE]
> The first Windows build downloads the Windows Bun runtime. Later builds use the cache.

The `bin/` and `dist/` folders are not committed.

## Run with Light Launcher dev mode

Dev mode runs the plugin from its source folder. You do not pack or install it after each change.

1. Link this folder with the launcher:
   ```sh
   light-launcher plugin dev /path/to/light-launcher-plugin-itch
   ```
   Or run `bun run dev` in the launcher repo. That script links every sibling `light-launcher-plugin-*` folder.
2. Check the plugin list. A linked plugin shows a **Dev** badge.
3. To remove the link:
   ```sh
   light-launcher plugin unlink itch
   ```

The folder needs a `plugin.json`. A linked plugin does not need a version bump.

## Layout

| Path | Contents |
|---|---|
| `src/main.ts` | Entry point. Maps protocol methods to the provider |
| `src/providers/itch/` | itch.io API, parsing, library, browse and upload rules |
| `src/library/itch-key.ts` | Reads the API key from the itch desktop app |
| `src/settings.ts` | Reads saved settings, with defaults |
| `src/http.ts` | Applies the request delay and user agent to every request |
| `settings.schema.json` | The settings form. Defaults must match `src/settings.ts` |
| `plugin.json` | The manifest: sources, capabilities, sidebar, settings, command and permissions |
| `tests/` | Unit tests, a manifest schema check, a stdio test and fixtures |

The protocol runtime, logger, HTTP client, dump writer, settings helpers and HTML helpers come from `@light-launcher/plugin-sdk`. For the message list, see the SDK's [protocol.md](https://github.com/AzPepoze/light-launcher-plugin-sdk/blob/main/docs/protocol.md) and [manifest.md](https://github.com/AzPepoze/light-launcher-plugin-sdk/blob/main/docs/manifest.md).

## Tests

| Test file | Checks |
|---|---|
| `itch.test.ts` | Parsing, upload rules, mapping, provider calls, credentials and the owned game list. Uses a fake host, no network |
| `browse.test.ts` | Browse URL building, search-card parsing, cursors, next-page evidence and `listFilters`. Uses a fixture, no network |
| `manifest.test.ts` | `plugin.json` against the SDK schema. Skipped with a message when `ajv` is missing |
| `stdio.test.ts` | Runs the plugin as a child process and talks to it over stdio |
| `settings.test.ts` | Settings schema, defaults, invalid values and the download settings against the SDK |
| `http.test.ts` | Request delay and user agent |
| `errors.test.ts` | Error replies |

## Protocol notes

- The plugin talks JSON-RPC 2.0 over stdio, one JSON object per line.
- Stdout carries only protocol lines. A stray line on stdout breaks the connection. Write logs to stderr.
- The API key is read from the secret store. The plugin also reads the itch desktop app folder for the key on **Import itch.io key from the itch app**.

## Known gaps

| Gap | Effect |
|---|---|
| `dataDir` is not used | The plugin keeps no files yet |
| Dumps need `dumpDir` | Raw pages for failed parses are written only when the setting is not empty |
| `fs` is not checked by the host | The desktop key import reads files itself |
| Replies after shutdown are dropped | A request still running when `shutdown` arrives gets no reply |
| itch.io search has no stable API | Browse parses search HTML. Markup changes can break it. The search page has no pager, so browse stops after the first page |
| Library sync is not called by the launcher today | The library settings apply when it is called |

## New version

There are no release files. Light Launcher builds the plugin from the default branch.

1. Set the same new version in `plugin.json` and `package.json`. Light Launcher updates only when the version changes.
2. Run the checks:
   ```sh
   bun run validate
   bun test
   ```
3. Commit the bump:
   ```sh
   git commit -m "chore(release): <version>"
   ```

Use [semantic versioning](https://semver.org/). A new setting or capability is a minor bump. A fix is a patch bump.

## CI

CI (`.github/workflows/ci.yml`) installs from the lockfile, then runs the type check, the tests, both builds, the manifest check and a pack test.

## Change a setting

1. Change `settings.schema.json` and `src/settings.ts` together. Defaults must match.
2. Update `tests/settings.test.ts` if the default or the range changed.
3. Run `bun test` and `bun run validate`.
4. Update the [README](../README.md) settings table.
