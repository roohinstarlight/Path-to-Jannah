PATH TO JANNAH — STAGE 1, REVISION 2
=================================
Update your existing GitHub repository, not a new one.
1. Extract this ZIP. Open the existing repository (Code tab).
2. Add file > Upload files. Drag ALL extracted files and the assets folder into the upload area, not the ZIP or outer folder. Commit to the same main branch.
3. Wait for the GitHub Pages deployment to finish. Open your existing site address; press Ctrl+F5 on Windows. On iPhone, close/reopen the home screen app once or twice while online. Do not clear website data: saved prayer checks, settings, timetable and audio are not migrated if storage is erased.
4. Verify Settings > Privacy & offline shows Stage 1, Revision 2.
5. Settings > Companion preview: select Turquoise, Yellow or Red, then tap the sample Asr circle. This preview does not modify prayer records, save timing or play audio.
6. Settings > Prayer timetable or Location & travel: configure prayer times privately. Main Salah screen intentionally has no setup button.
The header and Rooh artwork are embedded into the stylesheet/JavaScript; icon files are included separately for home screen installation. All previous settings/storage keys and CSP are unchanged. The app remains foreground-only for sound; no locked-screen Adhan is scheduled.

--- ORIGINAL SETUP NOTES ---
PATH TO JANNAH — Stage 1
Version 1.0 · GitHub Pages / iPhone PWA (original notes)

DEPLOY
1. Extract the ZIP. Keep index.html, core.js, app.js, style.css, manifest.webmanifest, sw.js and assets/ together.
2. In GitHub create a NEW public repository called path-to-jannah. Do not overwrite your diet app.
3. Upload the extracted files and assets folder to the root, not the ZIP itself. Commit.
4. Settings > Pages > Deploy from a branch > main > /(root) > Save.
5. Wait for GitHub to show the published HTTPS address. Open it in Safari on iPhone.
6. Share > Add to Home Screen (enable Open as Web App if offered) > Add.
7. Open from the home screen BEFORE importing your own data. The installed app may have a separate storage container.

SET UP
Settings > Location & travel: Use current location for home (optional), or enter latitude/longitude and IANA timezone. Import your own mosque timetable separately in Settings > Prayer timetable. For December 2026 use the separately delivered CSV (review each row).
Settings > Adhan & prayer reminders: import the privately saved MP3, tap Play to test, then Enable sound for this session. Re-enable after restarting as needed.
Settings > Reminder timing: adjust thresholds. Settings > Companion preview: test the companion. Preview checkboxes do not alter your prayer record.
Settings > Personal Prayers & Messages: edit text.
Settings > Islamic calendar: adjust by local moon sighting.
Qiblah > Enable live compass: grant motion permission if asked. Fixed bearing is from true north. Check sensor accuracy with a known compass.

TIMETABLE
CSV header: Date,Fajr,Sunrise,Dhuhr,Asr,Maghrib,Isha
Date YYYY-MM-DD, times HH:MM (24-hour) or AM/PM. Import then review/save. Photo/PDF supports local preview and manual grid entry; automatic OCR is not provided in this version. A completed row requires all six times, in order. No Iqamah/Ishraq. If you import dates without location, an Isha countdown on the final date requires next day's Fajr (or location-based fallback). Estimated times use solar equations and configurable angles/Asr method; verify against mosque, especially travel and high latitudes. Isha countdown end is configurable (Fajr or midpoint from Maghrib to Fajr).

PRIVACY AND LIMITATIONS
This app has no account, server, analytics, third-party scripts, camera or microphone access, contacts access, or remote upload features. Location is requested only on a user gesture; coordinates are not sent to a server. Local storage and IndexedDB keep personal settings, checkmarks, timetable, and audio on the device. GitHub Pages itself is public, and hosting logs may record ordinary web access. Other pages on the same web origin (such as other repos on the same github.io hostname) may share the browser storage boundary; use only trusted code under that hostname. For stronger isolation, use a dedicated hostname/account. Do not commit audio, private timetables, credentials, or personal data. Local browser storage is not encrypted by the app and may be cleared by iOS or the user. No remote phone access is provided. Browser/device security is not guaranteed by any app.
No background scheduling on this static offline PWA. Adhan and optional warning chimes are foreground-only, subject to Safari autoplay/sound restrictions. The phone must be unlocked with the app active. Real locked-screen notifications require push infrastructure or native app; custom locked-screen Adhan requires native support.
Offline shell is cached after a successful HTTPS visit; local data must be imported on this device. App has no history page or completion counter. Test location, motion, offline and audio on your actual device before relying on it.
Source calculation reference: https://praytimes.org/docs/calculation
GitHub deployment reference: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
