# Contributing

Developer guide for the itch.io plugin. For using the plugin, see the [README](../README.md).

## Requirements

| Item | Version |
|---|---|
| Bun | `1.4.4` (the version CI uses) |
| Git | Any recent version |
| SDK repo | [light-launcher-plugin-sdk](https://github.com/AzPepoze/light-launcher-plugin-sdk), cloned next to this repo |

Keep the two repos side by side:

```text
parent/
├── light-launcher-plugin-itch/
└── light-launcher-plugin-sdk/
```

```sh
git clone https://github.com/AzPepoze/light-launcher-plugin-sdk.git
```

## Setup

1. In the plugin folder, install packages:
   ```sh
   bun install
   ```
2. Run the tests:
   ```sh
   bun test
   ```

> [!IMPORTANT]
> `bun install` copies the SDK into `node_modules`. Run it again after the SDK changes.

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

Each build makes one program per operating system. It includes the Bun runtime, so users do not need Bun.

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
| `scripts/release-notes.ts` | Builds the release notes from commit subjects |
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
| `release-notes.test.ts` | Release notes script |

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

## Release

Releases are built by `.github/workflows/release.yml`. It starts when you push a tag that begins with `v`.

1. Set the same version in `plugin.json` and `package.json`. For example, `0.1.0` becomes `0.1.1`.
2. Run the checks:
   ```sh
   bun run validate
   bun test
   ```
3. Commit the bump with a Conventional Commit message:
   ```sh
   git commit -m "chore(release): 0.1.1"
   ```
4. Create the tag:
   ```sh
   git tag v0.1.1
   ```
5. Push the commit and the tag:
   ```sh
   git push origin HEAD
   git push origin v0.1.1
   ```

`plugin.json` is the version the launcher sees. `package.json` keeps the same number for tooling. The tag must be the version with a `v` prefix, or the workflow stops with an error.

Use [semantic versioning](https://semver.org/). A new setting or capability is a minor bump. A fix is a patch bump.

### What a release contains

| File | Contents |
|---|---|
| `itch-<version>.llplugin` | `plugin.json`, both programs, the settings schema, the README, the license, and an inner `SHA256SUMS` |
| `SHA256SUMS` | SHA-256 checksums of the `.llplugin` file |

Release notes group the Conventional Commits since the previous `v*` tag. `feat` and `fix` get their own section. Other subjects go under **Other changes**. A `!` before the colon adds a **Breaking changes** section.

### Verify a download

```sh
sha256sum -c SHA256SUMS
```

### Signing

The package is unsigned today. The `llp` tool has no sign command yet, so the workflow prints a notice and publishes the unsigned package. A release does not fail when `PLUGIN_SIGNING_KEY` is missing or set.

The workflow reserves the `PLUGIN_SIGNING_KEY` repository secret for signed packages later. The planned key is an ed25519 private key in OpenSSH format, for example from `ssh-keygen -t ed25519 -N "" -f plugin-signing-key`. Store the whole file, including the `BEGIN` and `END` lines.

### Troubleshooting

| Problem | Cause |
|---|---|
| The workflow fails at the tag check | The tag and `plugin.json` versions differ, or the tag has no `v` prefix |

## CI

CI and the release workflow check out the SDK repo next to this repo before `bun install`. The SDK is a local `file:` dependency and is not published yet. Remove that step when the SDK is on a registry.

## Change a setting

1. Change `settings.schema.json` and `src/settings.ts` together. Defaults must match.
2. Update `tests/settings.test.ts` if the default or the range changed.
3. Run `bun test` and `bun run validate`.
4. Update the [README](../README.md) settings table.
