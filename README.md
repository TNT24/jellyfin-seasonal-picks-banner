<p align="center"><img src="assets/logo.png" width="600" alt="Seasonal Picks Banner"></p>

For Jellyfin 12.x and 10.11.x.

## About
Seasonal Picks Banner adds a full-width, Netflix-style featured banner to the Jellyfin web home screen.

- **Play** starts playback straight away (resuming, or the next episode of a series); **More Info** opens the details page.
- A details line (rating, year, age rating, runtime or seasons, genres), optional background trailers with a mute button and volume slider, and a slow zoom on backdrops.
- Text is fitted to the banner, so it never runs under the buttons. Heights can be set per device (desktop, phones and tablets, TVs), or to **Auto** to scale with the screen, including 4K.
- Works with a TV remote: left and right move between the buttons and on to the next slide.

What it shows:

- **Seasonal Picks** mode: the Editor's Choice collection made by the [Seasonal Picks](https://github.com/TNT24/jellyfin-seasonal-picks) plugin (new titles, titles nobody has watched, and titles for the season). It's found automatically, even when hidden, and can show why each title was picked.
- A user's favourites, chosen collections, recent releases, or a random selection.

It can be installed alongside the original Editor's Choice plugin; they don't share settings or interfere with each other.

Based on [Editor's Choice](https://github.com/lachlandcp/jellyfin-editors-choice-plugin) by lachlandcp, under the MIT licence.

Note that the plugin only works for the web UI (and therefore also the mobile app), but does not and can not work for the Android TV app or other apps due to limitations of those platforms.

## Installation
There are four ways to install this plugin.

The first step is to install this plugin by adding the repository:

1. In Jellyfin, go to **Dashboard → Plugins → Repositories** (on 10.11: **Dashboard → Plugins → Catalog → ⚙**) and add
   `https://raw.githubusercontent.com/TNT24/tnt24-jellyfin/main/manifest.json`, which lists all TNT24 plugins.
   (This plugin alone: `https://raw.githubusercontent.com/TNT24/jellyfin-seasonal-picks-banner/main/manifest.json`. Add only one of the two.)
2. Install **Seasonal Picks Banner** from the catalog. Jellyfin picks the right build for 12.x or 10.11.x.

To use it with Seasonal Picks, turn on the Editor's Choice collection in Seasonal Picks, then choose the mode
**Seasonal Picks** in this plugin's settings (Mode).

By default, Seasonal Picks Banner automatically uses the first available frontend injection method in this order:

1. File Transformation
2. JavaScript Injector
3. Direct `jellyfin-web/index.html` injection

You can override the automatic selection under **Seasonal Picks Banner → Technical settings**. Install either of the two helper plugins below to avoid direct changes to Jellyfin Web.

### Option 1: Install the File Transformation plugin (recommended)
The easiest way to load the frontend script is to use the [File Transformation plugin](https://github.com/IAmParadox27/jellyfin-plugin-file-transformation):

3. Add `https://www.iamparadox.dev/jellyfin/plugins/manifest.json` as a plugin source repository on your Jellyfin server.
4. Find "File Transformation" in the list and install it.
5. Restart server

### Option 2: Install the JavaScript Injector plugin
Alternatively, install [JavaScript Injector](https://github.com/n00bcodr/Jellyfin-JavaScript-Injector). Seasonal Picks Banner registers its frontend loader automatically; no script needs to be pasted into the injector settings.

3. Add the JavaScript Injector repository that matches your Jellyfin version.
4. Find "JavaScript Injector" in the plugin catalog and install it.
5. Restart server.

### Option 3: Direct script injection
If neither helper plugin is available, **Seasonal Picks Banner** falls back to injecting the necessary script into the main web file. This requires correct permissions.

3. Make sure the user executing the Jellyfin server application has permissions to write to the `jellyfin-web/index.html` file.
4. Restart server.

**The client script will fail to inject automatically into the jellyfin-web server if there is a difference in permission between the owner of the web files (root, or www-data, etc.) and the executor of the main jellyfin-server. This often happens because...**
* **Docker** - the container is being run as a non-root user while having been built as a root user, causing the web files to be owned by root. To solve this, you can remove any lines like `User: 1000:1000`, `GUID:`, `PID:`, etc. from the jellyfin docker compose file.
* **Install from distro repositories** - the jellyfin-server will execute as the `jellyfin` user while the web files will be owned by `root`, `www-data`, etc. This can *likely* be fixed by adding the `jellyfin` (or whichever user your main jellyfin server runs as) user to the same group the jellyfin-web folders are owned by. You should only do this if they are owned by a group other than root, and will have to lookup how to manage permissions on your specific distro.

### Option 4: Manually insert script tag
The final way is to manually amend the `jellyfin-web/index.html` file yourself.

If you manually insert the script tag, you will have to manually insert it on every Jellyfin update, as the index.html file will get overwritten.

3. Select "Disabled / manual injection" under **Seasonal Picks Banner → Technical settings**.
4. In Jellyfin's program files, open `jellyfin-web/index.html`.
5. Before the `</body>` tag, insert the following: `<script plugin="SeasonalPicksBanner" defer="defer" src="/SeasonalPicksBanner/script"></script>`. If you have a base path set, change `src="/SeasonalPicksBanner/script"` to `src="/YOUR_BASE_PATH/SeasonalPicksBanner/script"`.
6. Clear your site cookies / local storage to get rid of the cached index file and receive a new one from the server.
