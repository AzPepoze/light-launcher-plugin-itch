# itch.io plugin for Light Launcher

Adds itch.io to Light Launcher. Search itch.io, see the games in your library, download their files, and check for new uploads.

You need [Light Launcher](https://github.com/AzPepoze/light-launcher) first.

## Install

1. Open the [releases page](https://github.com/AzPepoze/light-launcher-plugin-itch/releases) and download the newest `itch-<version>.llplugin`.
2. Optional: check the file against `SHA256SUMS` from the same release.
   ```sh
   sha256sum -c SHA256SUMS
   ```
3. In Light Launcher, open **Plugins** in the sidebar.
4. Press **Add plugin**, then **Choose files** and pick the `.llplugin` file. You can also drop the file onto the Plugins page.
5. Read the permissions on the consent screen. Press **Install plugin**.
6. Open **itch.io** in the list and set up the account (see [Sign in](#sign-in)).

> [!IMPORTANT]
> An unsigned package shows an **Unsigned** badge. Install it only from a source you trust.

**Update:** when a new release is out, the Plugins page shows **Update available**. Press the button and confirm. You can also install the new `.llplugin` the same way. Your settings are kept.

## Sign in

Browsing works without signing in. Your owned games, downloads and update checks need an itch.io API key.

**Fastest way:** if the itch desktop app is signed in on this computer, open the plugin's **Account** tab and press **Import itch.io key from the itch app**.

Otherwise, make a key:

1. Log in to itch.io in your normal browser, then open the [API keys page](https://itch.io/user/settings/api-keys).
2. Create a new API key. Give it any name. If owned games do not load later, make another key and save it again.
3. Copy the whole key value.
4. In Light Launcher, open the plugin's **Account** tab. Paste the key in the box and press **Save**.
5. Check the status. It should say **Signed in as** and your name. If it says **Invalid token**, make a new key and save it again.

To remove the saved key, press **Clear** on the **Account** tab.

> [!WARNING]
> Treat the key like a password. Anyone who has it can use your itch.io account. Never share it.

## Settings

Open the plugin and go to the **Settings** tab.

| Setting | Default | What it does |
|---|---|---|
| Save downloads into | `downloads` | Saves into the launcher's **downloads** folder, or its **games** folder (`games`) |
| Put each game in its own folder | on | Makes a folder named after the game. Turn off to save the file straight into the chosen folder |
| Unpack the archive after download | off | Unpacks the archive into the games folder after the download ends |
| Delete the archive after install | off | Removes the archive after a good unpack. Only works when unpacking is on. Advanced |
| Preferred platform | `any` | Lists files for `windows`, `linux` or `osx` first. Other files stay in the list |
| Skip soundtracks and extras | off | Hides files whose name has "soundtrack" or "OST". Check the list if a file you need is missing |
| Import owned games | on | Imports the games in your itch.io library. Off imports nothing |
| Library cache (hours) | `0` | Reuses the last library import for this many hours. `0` imports every time. Range 0 to 720 |
| Update check interval (hours) | `0` | Skips a game's update check if it was checked this recently. `0` checks every time. Range 0 to 720 |
| Delay between requests (ms) | `1000` | Waits this long between requests to itch.io. `0` sends them with no wait. Range 0 to 10000 |
| User agent | empty | The browser identity sent with requests. Empty uses the default. Advanced |
| Verbose logging | off | Writes debug messages to the log |
| Dump folder | empty | Saves raw pages here when a page cannot be read. Empty saves nothing. Advanced |

- Download settings apply to the next download, so no restart is needed.
- A skipped update check reports "no update". Wait for the interval to pass to check again.
- The game folder name removes characters Windows does not allow, and caps the name at 200 bytes. Names such as `CON` get an underscore.
- Turn on **Verbose logging** and set the **Dump folder** when you report a problem. The log and the saved pages show what itch.io returned.

## What it can and cannot do

| It can | It cannot |
|---|---|
| Search itch.io and browse listings with sort, price and type filters | Show more than the first page of search results. The search page has no pager yet |
| List the games in your library, one page at a time | Import only favourites. itch.io has no favourites in its API |
| Show the download files for a game you own | Include bundle or key games. itch.io does not say which keys come from a bundle |
| Tell you when a game has a newer upload | Filter by upload type. itch.io documents only the default type |
| Save into the launcher's downloads or games folder | Save into any folder you pick |
| Unpack into the games folder, if you turn it on | Check for updates on its own. Update checks run when you ask |

The plugin asks for these permissions:

| Permission | Why |
|---|---|
| `network` | Calls itch.io and its download hosts |
| `secrets` | Saves your API key in the host's secret store |
| `fs` `$APPDATA_ITCH`, `$GAMES` | Reads the itch desktop app folder for the key, and uses the games folder for downloads and unpacking |

## Help

- Found a bug, or a page that does not load? Open an [issue](https://github.com/AzPepoze/light-launcher-plugin-itch/issues). Include the plugin version and what you did. Turn on **Verbose logging** first to add useful detail.

## More

| Topic | Link |
|---|---|
| Downloads and checksums | [Releases](https://github.com/AzPepoze/light-launcher-plugin-itch/releases) |
| How plugins work in Light Launcher | [Plugins guide](https://github.com/AzPepoze/light-launcher/blob/main/docs/plugins.md) |
| Build, test and release (contributors) | [docs/contributing.md](docs/contributing.md) |
| Plugin SDK (for plugin authors) | [light-launcher-plugin-sdk](https://github.com/AzPepoze/light-launcher-plugin-sdk) |
