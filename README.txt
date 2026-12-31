PATH TO JANNAH - Revision 14.1 (Experimental Learning)
Only du’a detail reading format changes. All 20 existing entries retain
their exact original Arabic, transliteration, full English learning meaning,
IDs, references and 217 word glosses. Each entry now has semantic phrase
groups with English learning meanings and separate collapsible word-by-word
sections. The first phrase is expanded initially; other phrases are collapsed.
Source verification: every existing Arabic sequence matched the referenced
Quran.com verse after normalizing the site's unvowelled Arabic and common
orthographic diacritics. Phrase divisions and meanings are original study
aids, not recitation stop marks or scholarly tafsir. No reciter or audio added.
Unchanged: Salah and Qiblah, prayer and travel logic, existing Adhan, artwork,
fonts, navigation, search, favorites, privacy, offline access and private data.
The service worker and asset query versions are updated to 13.1 to refresh the
app without changing storage. Upload all extracted files to the existing repo
root. Do not uninstall or clear site data. Not deployed.

--- Previous release notes ---
PATH TO JANNAH - Revision 13 (Midnight Blue)
Rabbana Du'as: first offline collection of 20 selected Quranic supplications
(217 word glosses), each with verse reference, Arabic in simplified orthography,
simplified word transliteration, original learning meaning and word-by-word
gloss. These are study aids; transliteration is not a tajwid/recitation guide.
This is a selected starter collection, not yet the full traditional 40.
Search by title, topics, verse, Arabic or transliteration; save private local
favorites. No external services, additional permissions, audio or push.

Source verification: Quran.com Rabbana collection and individual verse
references (https://quran.com/duas/rabbana, https://quran.com/59/10,
https://quran.com/66/8); supplementary verse reference list:
https://alquraninstitute.net/duas/40-rabbana-duas.
English paraphrases, study glosses and simplified transliterations are original
learning aids; the classical Quran Arabic is public domain. The Noto Naskh
Arabic font is bundled under the SIL Open Font License (assets license file).

Approved 12.3 Salah and Qiblah designs and functions are unchanged. Navigation
includes a fourth Du'as tab (same height / font / icon style). Existing
settings, timetable, checkmarks, audio, artwork and icon are preserved.
Upload extracted files and assets to existing GitHub Pages root. Do not
uninstall or clear data. Settings > Privacy & offline displays Revision 13.

--- Previous release notes ---
PATH TO JANNAH — Stage 1 Revision 12.3 (Midnight P2J)
- Larger title, personal du'a and Ramadan typography only when Ramadan is visible.
- Manual direction is a static true-north reference, not a motion-sensing mode.
- Current location shows pending, success (timestamp, accuracy, bearing), and
  explicit failure. A fresh fix updates the active home/travel coordinates.
  A failed or abandoned request retains saved data. No external services.
- The live compass retains the turquoise estimate and confirmation logic.
  Sensor accuracy is displayed; physical compass calibration remains device-specific.
- All existing files are included; replace extracted ZIP contents in the existing
  Path-to-Jannah GitHub repository. Do not uninstall or clear application data.
  Settings > Privacy & offline displays Revision 12.3.

--- Previous release notes ---
PATH TO JANNAH — Stage 1 Revision 12.2 (Midnight P2J)
Not deployed. Responsive Salah and near-Qiblah estimate update.
- Unused vertical space flows to the header and Ramadan card, not prayer
  tiles. Roomy views use larger title, du’a and Ramadan lettering. Compact
  Rooh views retain their original layout; short screens may scroll.
- A steady, usable reading within 5 degrees is turquoise even at low sensor
  accuracy. Near Qiblah · estimate is NOT confirmed alignment. Confirmation
  still requires true-north/corrected heading and acceptable accuracy;
  steep tilt, invalid readings and significant movement prevent alignment.
  Estimates never trigger alignment vibration.
- Existing artwork, data keys, audio, fonts, manifest and P2J icon unchanged.
  New cache version refreshes files, not private local information.
- Upload the complete extracted package to the ROOT of
  roohinstarlight/Path-to-Jannah (main), not Lean-and-Strong. Wait for a new
  successful deployment. Settings > Privacy & offline says Revision 12.2.
  Do not uninstall or clear website data. No external backend or push added.
- Sensor tests are simulated; physical iPhone accuracy must be verified.

--- Previous release notes ---
PATH TO JANNAH — Stage 1 Revision 12.1 (Midnight P2J)
Qiblah-only fix; no deployment performed.
- iPhone WebKit heading is preferred over relative orientation, invalid readings
  are rejected, missing screen-orientation metadata no longer blocks guidance.
- Screen-up tilt up to about 65 degrees is accepted; steep tilt still shows
  live turning guidance but pauses alignment. Current heading is displayed.
- Circular shortest-path smoothing and 300 ms steady alignment. Turquoise
  Facing Qiblah requires a usable true-north/corrected heading within 5 degrees
  of the calculated bearing. A separately labeled turquoise magnetic estimate
  is not confirmed true-north alignment; use local declination or fixed bearing.
- Optional vibration on confirmed alignment only on browsers exposing vibration.
- Qiblah scrolls inside safe-area padding; Salah and other views unchanged.
- Existing prayer times, local settings, private recording, artwork, fonts,
  manifest and icon stay unchanged. No external backend. No locked-screen push.
- Upload the five changed files (app.js, index.html, style.css, sw.js, README.txt)
  to the ROOT of roohinstarlight/Path-to-Jannah (main), not Lean-and-Strong.
  Wait for a NEW successful deployment; Settings > Privacy & offline must say
  Revision 12.1. Do not delete the app or clear browser/site data.
- Physical iPhone motion, true-north reference and vibration need device testing.
  Safari headings may be magnetic; check against a calibrated true-north compass.

--- Previous release notes ---
PATH TO JANNAH — Stage 1 Revision 12 (Midnight P2J)
Not deployed. This is the full update for the existing GitHub Pages repository.

Changes:
- Larger Parisienne title (20% on standard phone widths) and a larger, wrapping
  du'a when the Ramadan card is not visible. Regular prayer rows no longer
  stretch, and navigation retains iPhone safe-area padding.
- Qiblah has selectable fixed true-north and live modes, location/sensor
  statuses, smoothed heading, left/right degrees, and approximate alignment
  within 5 degrees with a usable heading. iOS reports magnetic north; an
  optional local declination correction is required for true-north alignment
  confirmation on magnetic readings. Without correction use fixed bearing
  or interpret the live estimate cautiously. Low accuracy and tilt are flagged.
- Adhan, Fajr and reminder volume controls default to 100% to preserve behavior;
  optional 1.5-second gain fade-in, general Play, Fajr test and reminder test.
  iOS may restrict audio processing/volume. If audio is silent, enable
  device-volume compatibility, then use the phone volume buttons. That mode
  reloads the app, uses direct recording playback, and disables Adhan/Fajr
  gain sliders and fade. Reminder chime gain remains adjustable.
- No push backend. Locked-screen and background playback remain unreliable;
  notification feasibility is planned for Revision 13.

Update only when approved:
1. Extract the ZIP; upload all files including assets to your existing repository.
2. Commit and wait for GitHub Pages deployment. Do not reinstall or clear data.
3. Open the existing app online and reopen if needed. Verify Settings > Privacy
   & offline shows Revision 12.
4. Test Qiblah permission and audio playback on your actual iPhone. Use
   Settings > Adhan & prayer reminders > Enable sound for this session.

Storage keys, IndexedDB, imported audio, timetable, daily checks, app identity,
fonts, original Rooh and all icon/artwork files remain unchanged. Browser
checks use sample data and a silent fixture; none of those are in this ZIP.

--- Earlier revision notes (historical; superseded by Revision 12 above) ---
PATH TO JANNAH — Stage 1 Revision 11.1 (Midnight P2J)
Update of the approved Revision 11 P2J build. No public deployment performed.

GitHub Pages update (when approved):
1. Extract this ZIP into a fresh folder.
2. Open the existing repository, then Add file > Upload files.
3. Drag all extracted files and the assets folder, retaining the folder structure.
   Include .nojekyll if present, and keep the existing repository and Pages URL.
4. Commit the changes. Wait for the Pages deployment to finish.
5. Open the existing installed app while online; close and reopen it once the
   deployment is complete. Check Settings > Privacy & offline for Revision 11.1.
   If the old revision still appears, allow time for the service worker update
   and reopen the app online. Do not delete the app or clear website data:
   timetable, checkmarks, settings and imported Adhan are stored locally.
6. The versioned 180px Apple touch icon and 192/512px manifest icons are the
   existing P2J Golden Path artwork. iOS may keep an already installed icon
   cached; changing icon URLs cannot guarantee an in-place icon refresh.

The Salah layout adapts to available height, including the active countdown
and original Rooh. Very small screens or longer personalized messages may
require scrolling. No change to Qiblah, prayer logic, audio, storage, or privacy.
No private recordings, actual personal timetable or personal data are bundled.
Notification limitations remain unchanged; no external backend is added.

--- Previous revision reference notes (superseded layout/icon details) ---
REVISION 11 — TEMPORARY P2J GOLDEN PATH ICON
Approved compact layout unchanged. Upload all extracted files and the assets folder to the same GitHub Pages path. The existing installed icon may be cached by iOS; do not remove the installed app or clear its site data without backing up.

PATH TO JANNAH — Stage 1, Revision 11 · Compact mobile layout
Preserves Revision 10 design, artwork, icon, data and features. Compact Salah header, Ramadan card, prayer rows, Rooh reminder and navigation. Mobile check buttons retain a 44px target. Larger messages and small screens scroll naturally.
Extract and upload ALL files and the assets folder at the same existing GitHub Pages root only after approval. Commit and reopen online; Settings > Privacy & offline should show Revision 11. Do not clear site data.

PATH TO JANNAH — Stage 1, Revision 10 · Midnight Blue, Cormorant Garamond Italic prayer names
Uses the approved Option 1 preview: Cormorant Garamond Regular Italic, locally bundled, for all six prayer labels including Sunrise and the Settings sample. Existing tile sizes, prayer times, layout, colors, logic, privacy and storage are unchanged.
Extract the ZIP and replace the contents of the existing GitHub Pages deployment at the same path, including assets and .nojekyll; commit, let Pages deploy and reload the existing app online. Verify Settings > Privacy & offline lists Revision 10. Do not clear your site data.

PATH TO JANNAH — Stage 1, Revision 8 · Midnight Blue Edition
Alternate color edition of Revision 8: restored midnight-blue base, gold accents, unchanged burgundy floral Ramadan card and dusty-rose thought bubble. Same app ID, storage, location, privacy, offline data and functionality.
To choose this version, extract the ZIP, upload all extracted contents and assets to the root of the existing GitHub Pages repository, commit and reopen the same URL after deployment. Confirm Settings > Privacy & offline says Revision 8 · Midnight Blue. Do not clear site data or uninstall. The plum Revision 8 ZIP remains a separate option.
--- PRIOR REVISION 8 NOTES (historical) ---
PATH TO JANNAH — Stage 1, Revision 8
Decorative update only: Rooh's existing thought bubble has a soft dusty rose (#E5C6C7) fill instead of cream. Its shape, gold border, typography, character and all other Revision 7 design and functionality are unchanged.
Extract the ZIP and upload all files and the assets folder to the same existing GitHub Pages repository. Commit, wait for deployment and reopen the same app online. Settings > Privacy & offline should say Revision 8. Do not clear existing site data or uninstall.
--- PRIOR REVISION 7 NOTES (historical) ---
PATH TO JANNAH — Stage 1, Revision 7
Decorative Ramadan card update only: warm burgundy, champagne-gold border, illustrated raspberry/dusty rose flowers, olive leaves and hanging lanterns within the existing countdown card. Original Rooh and all other app design/logic/settings unchanged. Lantern and floral artwork is local and cached for offline use. The other Ramadan seasons retain their compact format and moon/star accents with the coordinated burgundy background.
Update the existing GitHub Pages repository by extracting this ZIP and uploading all extracted files plus the assets folder (including ramadan-ornament.png) to the same repository and branch. Commit, wait for Pages deployment and reopen the same app. Confirm Settings > Privacy & offline shows Revision 7. Do not clear site data or uninstall.
Actual browser tests passed: font loading, countdown stages, date changes, checkmark persistence and offline reloading. No external notification backend.
--- REVISION 6 NOTES (historical) ---
PATH TO JANNAH — Stage 1, Revision 6

This update is decorative only. A champagne-gold crescent replaces one star in the compact Ramadan card; two small floral sprigs decorate the countdown before Ramadan. The rest of Revision 5 is unchanged.
Update the existing GitHub Pages repository by extracting this ZIP and uploading all extracted files and the assets folder to the same branch/root. Commit changes, wait for Pages deployment, reopen the same app online and check Settings > Privacy & offline for Revision 6.
Do not clear data or reinstall the app. Original storage keys, artwork, fonts, prayer logic, countdown seasons and privacy restrictions remain unchanged. No external notification backend.

--- REVISION 5 NOTES (historical; use Revision 6 version check above) ---
PATH TO JANNAH — Stage 1, Revision 5

UPDATE EXISTING GITHUB PAGES APP
1. Extract this ZIP. Open the existing Path to Jannah repository.
2. Code > Add file > Upload files. Drag all extracted root files AND the assets folder into the upload area. Do not upload the ZIP itself.
3. Commit to the existing deployment branch (normally main); wait for Pages to deploy.
4. Open the exact same HTTPS URL. Ctrl+F5 on Windows or close and reopen the existing iPhone home-screen app online. Confirm Settings > Privacy & offline says Revision 5.
5. Do NOT clear site data, uninstall the app or change its hostname/repo path. Existing local storage keys, audio database, manifest ID and app scope are retained.
6. Check Salah, Ramadan countdown and Companion preview. Test your private Adhan again on the actual iPhone.

WHAT IS NEW
- Deep plum (#321C30), coordinated plum shades and champagne gold. Original Rooh and artwork files, fonts, prayer status colors and layout retained.
- Parisienne headings; readable Lora Italic in the personal du'a, Ramadan messages and Rooh's thought bubble. All fonts stay local.
- Ramadan card is visible from 90 calendar days before the saved/estimated first fasting day. It displays a countdown, the current fasting day, The Blessed Nights from day 21 (or sunset of day 20 when Maghrib is available), and Eid Mubarak on the day following the selected 29/30-day month. It hides starting the day after Eid.
- After the saved Ramadan season, the app estimates the next Ramadan locally using the device's Umm al-Qura Islamic calendar (civil calendar fallback). It automatically hides until 90 days remain. In Settings > Ramadan countdown, adjust the upcoming first fasting day and length to match your mosque; a saved date overrides the estimate for that season.
- Existing approved Ramadan 2027 default (February 8) retained. Future estimates are not confirmed moon-sighting dates.
- Existing local data and privacy protections remain. No new network connections, no external notification service, no personal photo or private audio bundled.
- Tests: actual Chromium mobile viewport, fonts, all seasonal transitions and 90-day boundaries, settings date adjustment, checkmark persistence, offline reload, plus core/VM tests for prayer timings, warnings, storage, audio state and security policy. Real iPhone audio playback, Compass motion permissions and Home Screen behavior remain device checks.

--- PRIOR REVISION 4 NOTES (historical) ---
PATH TO JANNAH — Stage 1, Revision 4

UPDATE EXISTING GITHUB PAGES APP
1. Extract this ZIP, then open your existing Path to Jannah repository.
2. Code > Add file > Upload files. Drag all extracted root files AND the assets folder into the upload area. Do not upload the ZIP itself.
3. Confirm assets/ includes Parisienne-Regular.ttf, Sacramento-Regular.ttf, and both OFL license files, alongside the existing artwork and font files.
4. Commit to the existing deployment branch (normally main) and wait for Pages to deploy.
5. Open the same published HTTPS URL. Ctrl+F5 on Windows, or close and reopen the existing home-screen app on iPhone while online. Confirm Settings > Privacy & offline says Revision 4.
6. Do NOT clear website data, uninstall the PWA, change its hostname or repo path. All previous local keys and IndexedDB audio storage are preserved.

WHAT IS NEW
- Parisienne headings and Sacramento personal messages, locally bundled from Google Fonts under the included SIL Open Font License. Prayer names and times remain Lora for readability; no external font requests.
- Settings > Ramadan countdown: choose the first fasting day, 29/30-day month, personal message and visibility. Click Save Ramadan settings. The countdown shows calendar days until the first fast, then the Ramadan day, Eid greeting and a prompt to set the following year's date.
- Default first fast: February 8, 2027 (FCNA announcement: https://fiqhcouncil.org/ramadan-2027-announcement/). Follow your own mosque's guidance; the date and month duration can differ.
- Original Rooh, cream bubble, art, navigation, prayer timing, personal settings and storage unchanged; subtle header blend refinement.
- No external notification backend. Background alerts and native widgets are not included; playback remains subject to foreground browser restrictions.
- Browser test: loaded both new fonts, displayed sample Asr yellow reminder, saved completion and settings across reloads, hid Ramadan card, and loaded cached app offline. Core/date and mocked audio tests also passed. Real iPhone playback and motion permissions still require device testing.

FONT SOURCES
https://github.com/google/fonts/tree/main/ofl/parisienne
https://github.com/google/fonts/tree/main/ofl/sacramento

--- PRIOR REVISION 3 NOTES (historical, followed by original setup) ---
PATH TO JANNAH — Stage 1, Revision 3

UPDATE EXISTING GITHUB PAGES APP (do not create a new repo)
1. Extract this ZIP. Open your existing Path to Jannah repository on GitHub.
2. In Code > Add file > Upload files, drag the extracted root files AND the assets folder into the upload area. Do not upload the ZIP. Make sure the new five .ttf fonts and the two OFL licenses are in assets/.
3. Commit changes to your existing deployment branch (normally main). Wait for Pages deployment to finish.
4. Open the same published HTTPS URL, refresh (Ctrl+F5 on Windows), and confirm Settings > Privacy & offline says Revision 3. On iPhone close and reopen the app; if needed, reopen its published URL online and refresh.
5. Keep the same hostname, repo path and installed home screen app. Do NOT clear website data, delete the installed app, or change the repository name; existing private data remains in the original storage.
6. Settings > Adhan & prayer reminders: your previous saved MP3 should be restored. If not, import the original Version 4 file locally again. Tap Play; check the playback status and native player progress. Stop resets to the start. Enable sound for this session before relying on foreground prayer-start alerts.
7. Settings > Companion preview: try Yellow, Red, Turquoise and the completion checkbox. Preview never changes actual records.
8. To calculate times without a timetable, use Settings > Location & travel > Use current location for home. Calculations are local and can differ from a mosque's timetable.

Revision 3 changes: Cormorant Garamond headings, Lora prayer names/times, included OFL font licenses, feathered artwork edges, original Rooh image with silhouette clipping, updated thought bubble spacing. The audio player uses a persistent native audio element, local MIME normalization, immediate user-gesture playback, visible error/status reporting and the original private IndexedDB store. No audio is bundled or sent to a server. Existing CSP and data keys are retained. Cache version updated for offline fonts.
Tests: source syntax, mocked audio state/controls and errors, stored settings/checkmarks, countdown/preview logic and solar calculations. Actual device playback, visual rendering, compass permissions and offline behavior should be checked on the iPhone/Edge; no locked-screen scheduling.
 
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

REVISION 14 — EXPERIMENTAL LEARNING
==================================
Learning is a fifth bottom navigation item; no other page redesign.
Four original lessons: Our Lord, My Lord, Your Lord, Words of the Prophets.
Includes practice, typed recall, Quranic recognition, stories and local
due-date reviews. Answer-specific hints, optional answer reveal after two
attempts; no points, streaks, account, third-party scripts or new API.
Progress: ptj:learning:v1 (localStorage only). Existing keys unchanged.
The existing Delete all local app data action also removes learning progress.
Arabic reference: Quranic Arabic Corpus (grammar, not bundled data):
https://corpus.quran.com/documentation/morphologicalfeatures.jsp
https://corpus.quran.com/documentation/possessiveconstruction.jsp
Verse checks: https://quran.com/3/8, /3/193, /2/127, /26/62, /20/12,
/93/3, /20/25, /20/114. Standard Arabic orthography, original English
learning glosses and simplified transliteration; not a formal tafsir or
tajwid lesson. Word examples such as Kitabuna use context-dependent short
vowels. The full 500-word independently verified curriculum is future work.
These pilot lessons are not a substitute for qualified scholarly review.

DEPLOYMENT: extract this ZIP; upload ALL root files plus assets folder to
the Path-to-Jannah repository main branch (not Lean and Strong). Commit once.
Wait for green Pages build. Reopen installed app; Settings should show 14.1.
If stale, close/reopen after online refresh. Do not clear site data.

REVISION 14.1 — APPROVED LEARNING COLORS
Lessons 1 and 3: soft celestial blue. Lessons 2 and 4: soft rose.
Champagne accents on both. Original lessons, data keys and other designs unchanged.
