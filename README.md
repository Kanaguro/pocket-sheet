# Pocket Sheet source

Edit the files in `src/`, then run `node build.js`. It writes `www/index.html`, the single file used by the artifact and the APK.

- `src/shell.html` is the page skeleton, with markers where the build fills in the CSS, data and code.
- `src/styles.css` holds all the styles.
- `src/fonts/` holds the Alegreya and Alegreya SC fonts (SIL Open Font License, see OFL-Alegreya.txt). build.js inlines them into the page.
- `src/data/srd2014.json`, `srd2024.json` and `presets.json` are the rules data and preset characters.
- `src/js/` is the app code. The files are joined in name order into one script, so they share variables; keep the number prefixes.
  - 00 to 05: setup, saved data, rules math, dice, field helpers and tab views.
  - 06 to 10: resources, actions lists, the editor popup, the Basic tab layout and live values.
  - 11 to 12: the characters list and the import from the original app.
  - 13 to 17: 2014/2024 data loading and mixing, spell slots, ability helpers, bindings and popup plumbing.
  - 18: the character builder.
  - 19 to 22: equipment and the gear browser, feature choices and spell picks, level up, and the spell browser.
  - 22z: v1.3 features (note lists, item tags, attunement, feature sections, feat picker, spell tags, custom content), v1.41 drop 1 (Gear tab, grouped Features, compact spells + use pips, back button, defenses + senses, portrait, feat spell picks, Custom/Edited/Picked marks, DM check, gear warnings).
  - 22u: the Adventurer's card (guild, rank, marks from quest skulls; rank names and thresholds in RANKS).
  - 22v: animated themes (background layer behind the sheet, moving bits on a layer above it) (one canvas behind the sheet; Off / Calm / Full in Settings).
  - 22x: portraits (pre-built tokens drawn in SVG, photo upload) and the app logo.
  - 22y: sources (Fight Club 5e XML and 5etools JSON importer, Manage sources, applied into the 2014/2024 data).
  - 23: tap handlers. It closes the app's wrapper, so new code files must sort before it.

## Data tools (tools/)
Run from the repo root with Python 3. They rewrite `src/data/srd2014.json` and `srd2024.json` in place.
- `merge_items.py <5e-database clone> src` adds SRD gear text, weapon property rules and SRD magic items, including spell scrolls at every level. Source: github.com/5e-bits/5e-database (MIT), which packages SRD 5.1 and 5.2.1 (CC BY 4.0).
- `fill_gear.py <5e-database clone> src` fills short info for gear with no SRD text: container capacities, ammunition, and 2024 tool uses.
- `fix_feat_abilities.py <FightClub5eXML clone> src` restores the ability choice on feats like Observant (+1 to INT or WIS).
- `fix_bg_tools.py <FightClub5eXML clone> src` restores the tool and language choices on 2014 backgrounds (e.g. Criminal: one type of gaming set).

## App icon
`assets/` holds the launcher icon and splash (the dragon-eye logo; `assets/logo.svg` is the source). The GitHub Actions build turns them into Android icons with @capacitor/assets.
