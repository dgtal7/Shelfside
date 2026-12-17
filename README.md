# Shelfside

Personal collection manager for games, consoles, accessories and other collectibles. Each installation starts empty. PHP is the accounting currency. Time zone is Asia/Manila.

## Windows quick start

1. Install Docker Desktop, start it in Linux container mode and extract the source to a private local folder. Use one installation per PC with ports 7576 and 17576 free.
2. In PowerShell in this directory run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Start-Shelfside.ps1`. The build needs internet access and runs the automated tests.
3. Run **Copy password.cmd** as the same Windows user. Paste into the password field at [Shelfside](http://127.0.0.1:7576). Clear the clipboard afterwards. The random owner password is protected by Windows in keys/login.xml.
4. Use Inventory to add items. Use Lots for shared purchase costs. Admin controls branding, themes, providers, backups and restore.

Only loopback ports are published. No remote access is set up. Keep your private data, keys and backups out of Git. Do not share a working installation folder. Distribute a source archive from Git.

## Maintenance

Run docker compose stop to stop and docker compose start to resume. Before updating run ./backup.ps1 and keep an encrypted off-machine copy of backups and keys. Keep the original Windows account for password recovery. The app periodically backs up SQLite to backups and retains a rolling 30 files. Use Admin → Restore & import to preview and restore a database including uploaded photos and clips. Optional cover packs are separate. To update from a Git clone, pull the current branch and run the start script again.

## Artwork and services

Hardware photos are public-domain Vanamo photographs by [Evan Amos](https://commons.wikimedia.org/wiki/User:Evan-Amos/VideoGames). Each filename in public/hardware identifies its Wikimedia Commons File page. Silkscreen license is included in public. No personal media, game art packs or third-party metadata database are distributed. Users with permission to use LaunchBox metadata can place Metadata.zip under data/coverpacks and run python catalog.py with Python 3, then restart the app. Online artwork retrieval, rate checks and optional price or AI providers require connectivity. Review provider terms before use. Manual inventory, bundled hardware art and local OCR work without API keys.

The TypeScript server uses Node 24 and SQLite. React is bundled by esbuild. See src/server.ts for routes and src/store.ts for persistence. Run docker compose build app to build and test.
