# Gravewave 3D audio credits

Every sound in this folder is a **real recording** taken from third-party libraries. Nothing is synthesized in code, no text-to-speech, no AI-generated audio, no music.

## License

All 60 source packs are **CC0 1.0 Universal** (public-domain dedication, https://creativecommons.org/publicdomain/zero/1.0/). No attribution is required; the authors are listed here anyway as a courtesy. There is no CC-BY, CC-BY-NC, CC-BY-ND, GPL or ripped game audio in this folder.

**How the license was checked (honest note).** opengameart.org could not be fetched from the build environment (the page fetcher is blocked by its robots.txt, and the shell only reaches GitHub). The OpenGameArt packs were therefore taken from the public GitHub mirror `zuujis-cc0/opengameart-sound-effect*` (https://github.com/zuujis-cc0), whose README states that it contains only OpenGameArt entries licensed CC0 and which carries a CC0 LICENSE plus a SHA-256 MANIFEST. Four packs (Kenney 50 RPG sounds, Tinysized SFX, Thwack Sounds, Undead Moans) additionally ship their own CC0 license file inside the pack (column "License evidence"). For the rest, the license rests on the mirror's attestation; before shipping commercially you may want to click through the "Source" links and confirm the license line on each page.

## Processing applied to every file

Decoded, mixed to mono, long recordings split into single events (footsteps, hits, groans), silence trimmed, high-pass (and sometimes low-pass) filtered, short fade-out, loudness-matched within each event group, soft-limited, resampled to 32 kHz mono and encoded as MP3 (80-96 kbps). Ambience loops are an equal-power crossfaded 8.5 s window cut from a longer recording so the end wraps into the start. Nothing else (no pitch shifting, no layering, no effects); runtime pitch variation is done by the game via `pitch` in manifest.json.

## Source packs

| Pack | Author | Source (OpenGameArt) | Mirror copy used | License | License evidence |
|---|---|---|---|---|---|
| 10 Clicks and Switches | StarNinjas | https://opengameart.org/content/10-clicks-and-switches | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| 100 CC0 metal and wood SFX | rubberduck | https://opengameart.org/content/100-cc0-metal-and-wood-sfx | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| 16 Monster Growls | StarNinjas | https://opengameart.org/content/16-monster-growls | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| 2 Gun Reloads | StarNinjas | https://opengameart.org/content/2-gun-reloads | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| 202 More Sound Effects | OwlishMedia | https://opengameart.org/content/202-more-sound-effects | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| 40 CC0 water / splash / slime SFX | rubberduck | https://opengameart.org/content/40-cc0-water-splash-slime-sfx | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| 50 RPG sound effects | Kenney (Kenney Vleugels) | https://opengameart.org/content/50-rpg-sound-effects | https://github.com/zuujis-cc0/opengameart-kenney-sound-effect | CC0 1.0 | license.txt in pack: "License (CC0)" |
| 58 Random Sound Effects | TokyoGeisha | https://opengameart.org/content/58-random-sound-effects | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| 68 Workshop Sounds | bart | https://opengameart.org/content/68-workshop-sounds | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| 7 Eating Crunches | StarNinjas | https://opengameart.org/content/7-eating-crunches | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Air Woosh Move | Almitory | https://opengameart.org/content/air-woosh-move | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Ambient Bird Sounds | isaiah658 | https://opengameart.org/content/ambient-bird-sounds | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Blacksmith's Hammer | VishwaJai | https://opengameart.org/content/blacksmiths-hammer | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Breaking Rock | themightyglider | https://opengameart.org/content/breaking-rock | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Catching fire | themightyglider | https://opengameart.org/content/catching-fire | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Chips Bag Sounds | JumboSizedFish | https://opengameart.org/content/chips-bag-sounds | https://github.com/zuujis-cc0/opengameart-sound-effect | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Different steps on wood, stone, leaves, gravel and mud | TinyWorlds | https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Door Lock Sounds | Cough-E | https://opengameart.org/content/door-lock-sounds | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Explosions | EZduzziteh | https://opengameart.org/content/explosions-4 | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Fantasy Sound Effects (Tinysized SFX) | Vehicle | https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | readme.txt in pack: "Distributed under Creative Commons Zero" |
| Fantozzi's Footsteps (Grass/Sand & Stone) | qubodup | https://opengameart.org/content/fantozzis-footsteps-grasssand-stone | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Fireplace Sound loop | PagDev | https://opengameart.org/content/fireplace-sound-loop | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Fleshy Bone Break/Snap SFX | Zane Little Music | https://opengameart.org/content/fleshy-bone-breaksnap-sfx | https://github.com/zuujis-cc0/opengameart-sound-effect-8 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Gun reload sounds | SpringySpringo | https://opengameart.org/content/gun-reload-sounds | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Gun reload, lock or click sound | pauliuw | https://opengameart.org/content/gun-reload-lock-or-click-sound | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Handgun Reload Sound Effect | zer0_sol | https://opengameart.org/content/handgun-reload-sound-effect | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Hit sounds | pauliuw | https://opengameart.org/content/hit-sounds | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Hungry ghoul | Darsycho | https://opengameart.org/content/hungry-ghoul | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Impact | qubodup | https://opengameart.org/content/impact | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Light Switch Turn On And Off SFX | FunnyDude | https://opengameart.org/content/light-switch-turn-on-and-off-sfx-0 | https://github.com/zuujis-cc0/opengameart-sound-effect-3 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Metal footsteps on concrete | Thimras | https://opengameart.org/content/metal-footsteps-on-concrete | https://github.com/zuujis-cc0/opengameart-sound-effect-8 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Mild Wind Background Noise | Bashar3A | https://opengameart.org/content/mild-wind-background-noise | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Monster snarls | Darsycho | https://opengameart.org/content/monster-snarls | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| mouse click | LFA | https://opengameart.org/content/mouse-click | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Moving Boulder | themightyglider | https://opengameart.org/content/moving-boulder | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Muffled Distant Explosion | NenadSimic | https://opengameart.org/content/muffled-distant-explosion | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Playersounds 1 - By Emopreben | EmoPreben | https://opengameart.org/content/playersounds-1-by-emopreben | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Punch | qubodup | https://opengameart.org/content/punch | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Rain + Long Thunder | WuxiaScrub | https://opengameart.org/content/rain-long-thunder | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Rain in the Gutter Loop | Ogrebane | https://opengameart.org/content/rain-gutter-loop | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Saw or Wood Impact | StarNinjas | https://opengameart.org/content/saw-or-wood-impact | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Shovel Sound | themightyglider | https://opengameart.org/content/shovel-sound | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Sound Effects Pack | OwlishMedia | https://opengameart.org/content/sound-effects-pack | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Sow seeds | themightyglider | https://opengameart.org/content/sow-seeds | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Steps in wood floor | mikeask | https://opengameart.org/content/steps-in-wood-floor | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| stone_rock_or_wood_moved_no_tick | omegagreg | https://opengameart.org/content/stonerockorwoodmovednotick | https://github.com/zuujis-cc0/opengameart-sound-effect-8 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Storm Arwen 2022 | Tsorthan Grove | https://opengameart.org/content/storm-arwen-2022 | https://github.com/zuujis-cc0/opengameart-sound-effect-8 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| The Free Firearm Sound Library | bart | https://opengameart.org/content/the-free-firearm-sound-library | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Thwack Sounds | AntumDeluge | https://opengameart.org/content/thwack-sounds | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | README.txt + LICENSE.txt (CC0 1.0 legal code) in pack |
| Tree Creaking | AntumDeluge | https://opengameart.org/content/tree-creaking | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Undead Moans | AntumDeluge | https://opengameart.org/content/undead-moans | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | LICENSE.txt (CC0 1.0 legal code) in pack |
| Water Splash and sand footsteps | Peludo | https://opengameart.org/content/water-splash-and-sand-footsteps | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Wolf Monster Sound | CaveboyTup | https://opengameart.org/content/wolf-monster-sound | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Woodcutting | fvcalderan | https://opengameart.org/content/woodcutting | https://github.com/zuujis-cc0/opengameart-sound-effect-3 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Zombie / Skeleton / Monster Voice Effects | ArcadeParty | https://opengameart.org/content/zombie-skeleton-monster-voice-effects | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Zombie moans | Darsycho | https://opengameart.org/content/zombie-moans | https://github.com/zuujis-cc0/opengameart-sound-effect-10 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Zombie Moans 01 - By EmoPreben | EmoPreben | https://opengameart.org/content/zombie-moans-01-by-emopreben | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Zombie noises and moans | ianzazz | https://opengameart.org/content/zombie-noises-and-moans | https://github.com/zuujis-cc0/opengameart-sound-effect-9 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Zombie Pain | Vinrax | https://opengameart.org/content/zombie-pain | https://github.com/zuujis-cc0/opengameart-sound-effect-11 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |
| Zomby sfx pack | saturn91 | https://opengameart.org/content/zomby-sfx-pack | https://github.com/zuujis-cc0/opengameart-sound-effect-3 | CC0 1.0 | OpenGameArt entry listed as CC0 by the zuujis-cc0 mirror (see License section) |

## Files

One row per mp3. "Original file" is the file inside the pack (an `[event N]` suffix means the Nth sound inside that longer recording).

| Output file | Pack | Original file | Author | License |
|---|---|---|---|---|
| step_grass_01.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/grass_footsteps.wav [event 1] | OwlishMedia | CC0 1.0 |
| step_grass_02.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/grass_footsteps.wav [event 2] | OwlishMedia | CC0 1.0 |
| step_grass_03.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/grass_footsteps.wav [event 3] | OwlishMedia | CC0 1.0 |
| step_grass_04.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/grass_footsteps.wav [event 4] | OwlishMedia | CC0 1.0 |
| step_grass_05.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/grass_footsteps.wav [event 5] | OwlishMedia | CC0 1.0 |
| step_grass_06.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/grass_footsteps.wav [event 6] | OwlishMedia | CC0 1.0 |
| step_sand_01.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-SandL1.ogg | qubodup | CC0 1.0 |
| step_sand_02.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-SandR1.ogg | qubodup | CC0 1.0 |
| step_sand_03.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-SandL2.ogg | qubodup | CC0 1.0 |
| step_sand_04.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-SandR2.ogg | qubodup | CC0 1.0 |
| step_sand_05.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-SandL3.ogg | qubodup | CC0 1.0 |
| step_sand_06.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-SandR3.ogg | qubodup | CC0 1.0 |
| step_dirt_01.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/soil-steps-01.wav [event 1] | Vehicle | CC0 1.0 |
| step_dirt_02.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/soil-steps-01.wav [event 2] | Vehicle | CC0 1.0 |
| step_dirt_03.mp3 | Water Splash and sand footsteps | sand_footsteps_0.mp3 [event 1] | Peludo | CC0 1.0 |
| step_dirt_04.mp3 | Water Splash and sand footsteps | sand_footsteps_0.mp3 [event 2] | Peludo | CC0 1.0 |
| step_dirt_05.mp3 | Water Splash and sand footsteps | sand_footsteps_0.mp3 [event 3] | Peludo | CC0 1.0 |
| step_dirt_06.mp3 | Water Splash and sand footsteps | sand_footsteps_0.mp3 [event 4] | Peludo | CC0 1.0 |
| step_dirt_07.mp3 | Water Splash and sand footsteps | sand_footsteps_0.mp3 [event 5] | Peludo | CC0 1.0 |
| step_gravel_01.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-StoneL1.ogg | qubodup | CC0 1.0 |
| step_gravel_02.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-StoneR1.ogg | qubodup | CC0 1.0 |
| step_gravel_03.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-StoneL2.ogg | qubodup | CC0 1.0 |
| step_gravel_04.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-StoneR2.ogg | qubodup | CC0 1.0 |
| step_gravel_05.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-StoneL3.ogg | qubodup | CC0 1.0 |
| step_gravel_06.mp3 | Fantozzi's Footsteps (Grass/Sand & Stone) | Fantozzi-footsteps/Fantozzi-footsteps/ogg/Fantozzi-StoneR3.ogg | qubodup | CC0 1.0 |
| step_wood_01.mp3 | Steps in wood floor | steps in wood floor.wav [event 1] | mikeask | CC0 1.0 |
| step_wood_02.mp3 | Steps in wood floor | steps in wood floor.wav [event 2] | mikeask | CC0 1.0 |
| step_wood_03.mp3 | Steps in wood floor | steps in wood floor.wav [event 3] | mikeask | CC0 1.0 |
| step_wood_04.mp3 | Steps in wood floor | steps in wood floor.wav [event 4] | mikeask | CC0 1.0 |
| step_wood_05.mp3 | Steps in wood floor | steps in wood floor.wav [event 5] | mikeask | CC0 1.0 |
| step_wood_06.mp3 | Steps in wood floor | steps in wood floor.wav [event 6] | mikeask | CC0 1.0 |
| step_concrete_01.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/hard-footstep1.wav | OwlishMedia | CC0 1.0 |
| step_concrete_02.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/hard-footstep2.wav | OwlishMedia | CC0 1.0 |
| step_concrete_03.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/hard-footstep3.wav | OwlishMedia | CC0 1.0 |
| step_concrete_04.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Footsteps/hard-footstep4.wav | OwlishMedia | CC0 1.0 |
| step_concrete_05.mp3 | Metal footsteps on concrete | metal_steps_48k24b/metal_steps_01.wav | Thimras | CC0 1.0 |
| step_concrete_06.mp3 | Metal footsteps on concrete | metal_steps_48k24b/metal_steps_06.wav | Thimras | CC0 1.0 |
| step_water_01.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_09.ogg | rubberduck | CC0 1.0 |
| step_water_02.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_10.ogg | rubberduck | CC0 1.0 |
| step_water_03.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_14.ogg | rubberduck | CC0 1.0 |
| step_water_04.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_02.ogg | rubberduck | CC0 1.0 |
| step_water_05.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_06.ogg | rubberduck | CC0 1.0 |
| step_water_06.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_15.ogg | rubberduck | CC0 1.0 |
| swing_whoosh_01.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/tube-plastic-whoosh-01.wav | Vehicle | CC0 1.0 |
| swing_whoosh_02.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/tube-plastic-whoosh-02.wav | Vehicle | CC0 1.0 |
| swing_whoosh_03.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/tin-whistle-whoosh-01.wav | Vehicle | CC0 1.0 |
| swing_whoosh_04.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/tin-whistle-whoosh-02.wav | Vehicle | CC0 1.0 |
| swing_whoosh_05.mp3 | Air Woosh Move | air_move.wav | Almitory | CC0 1.0 |
| hit_flesh_01.mp3 | Impact | qubodupImpact/qubodupImpact/qubodupImpactMeat01.ogg | qubodup | CC0 1.0 |
| hit_flesh_02.mp3 | Impact | qubodupImpact/qubodupImpact/qubodupImpactMeat02.ogg | qubodup | CC0 1.0 |
| hit_flesh_03.mp3 | Punch | qubodupPunch/qubodupPunch/qubodupPunch03.ogg | qubodup | CC0 1.0 |
| hit_flesh_04.mp3 | Punch | qubodupPunch/qubodupPunch/qubodupPunch04.ogg | qubodup | CC0 1.0 |
| hit_flesh_05.mp3 | Punch | qubodupPunch/qubodupPunch/qubodupPunch05.ogg | qubodup | CC0 1.0 |
| punch_01.mp3 | Punch | qubodupPunch/qubodupPunch/qubodupPunch01.ogg | qubodup | CC0 1.0 |
| punch_02.mp3 | Punch | qubodupPunch/qubodupPunch/qubodupPunch02.ogg | qubodup | CC0 1.0 |
| punch_03.mp3 | Thwack Sounds | thwack-1.0/PCM/thwack-01.wav | AntumDeluge | CC0 1.0 |
| punch_04.mp3 | Thwack Sounds | thwack-1.0/PCM/thwack-04.wav | AntumDeluge | CC0 1.0 |
| punch_05.mp3 | Thwack Sounds | thwack-1.0/PCM/thwack-07.wav | AntumDeluge | CC0 1.0 |
| hit_wood_01.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_hit_01.ogg | rubberduck | CC0 1.0 |
| hit_wood_02.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_hit_02.ogg | rubberduck | CC0 1.0 |
| hit_wood_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_hit_03.ogg | rubberduck | CC0 1.0 |
| hit_wood_04.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_hit_05.ogg | rubberduck | CC0 1.0 |
| hit_wood_05.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_hit_07.ogg | rubberduck | CC0 1.0 |
| hit_wood_06.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_hit_09.ogg | rubberduck | CC0 1.0 |
| hit_metal_01.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/metal_hit_01.ogg | rubberduck | CC0 1.0 |
| hit_metal_02.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/metal_hit_02.ogg | rubberduck | CC0 1.0 |
| hit_metal_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/metal_hit_03.ogg | rubberduck | CC0 1.0 |
| hit_metal_04.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/metal_hit_05.ogg | rubberduck | CC0 1.0 |
| hit_metal_05.mp3 | Hit sounds | hits/Hits/Metal Hit 1.wav | pauliuw | CC0 1.0 |
| hit_metal_06.mp3 | Hit sounds | hits/Hits/Metal Hit 3.wav | pauliuw | CC0 1.0 |
| weapon_break_01.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_breaking_01.ogg | rubberduck | CC0 1.0 |
| weapon_break_02.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_breaking_02.ogg | rubberduck | CC0 1.0 |
| weapon_break_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_cracking_02.ogg | rubberduck | CC0 1.0 |
| weapon_break_04.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_cracking_04.ogg | rubberduck | CC0 1.0 |
| chop_wood_01.mp3 | Woodcutting | woodcutting_0.ogg | fvcalderan | CC0 1.0 |
| chop_wood_02.mp3 | 50 RPG sound effects | chop.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| chop_wood_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_slam_04.ogg | rubberduck | CC0 1.0 |
| chop_wood_04.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_hit_08.ogg | rubberduck | CC0 1.0 |
| tree_fall_01.mp3 | Tree Creaking | tree_creak_0.ogg | AntumDeluge | CC0 1.0 |
| tree_fall_02.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_falling_05.ogg | rubberduck | CC0 1.0 |
| tree_fall_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_falling_06.ogg | rubberduck | CC0 1.0 |
| branch_crack_01.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_cracking_01.ogg | rubberduck | CC0 1.0 |
| branch_crack_02.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_cracking_03.ogg | rubberduck | CC0 1.0 |
| branch_crack_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_breaking_01.ogg | rubberduck | CC0 1.0 |
| mine_stone_01.mp3 | Impact | qubodupImpact/qubodupImpact/qubodupImpactStone.ogg | qubodup | CC0 1.0 |
| mine_stone_02.mp3 | Breaking Rock | rock_break_0.ogg | themightyglider | CC0 1.0 |
| mine_stone_03.mp3 | Hit sounds | hits/Hits/Hard Hits.wav | pauliuw | CC0 1.0 |
| mine_stone_04.mp3 | Blacksmith's Hammer | blacksmithhammer.wav | VishwaJai | CC0 1.0 |
| mine_stone_05.mp3 | 68 Workshop Sounds | workshop/workshop/workshop - metal hammering 2.wav | bart | CC0 1.0 |
| pick_stone_01.mp3 | stone_rock_or_wood_moved_no_tick | stone_rock_or_wood_moved_no_tick.mp3 | omegagreg | CC0 1.0 |
| pick_stone_02.mp3 | Moving Boulder | boulder_drop_0.ogg | themightyglider | CC0 1.0 |
| pick_stone_03.mp3 | Hit sounds | hits/Hits/Hit.wav | pauliuw | CC0 1.0 |
| pick_branch_01.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/wood-twigs-break-01.wav | Vehicle | CC0 1.0 |
| pick_branch_02.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/wood-twigs-break-02.wav | Vehicle | CC0 1.0 |
| cloth_rustle_01.mp3 | 50 RPG sound effects | cloth1.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| cloth_rustle_02.mp3 | 50 RPG sound effects | cloth2.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| cloth_rustle_03.mp3 | 50 RPG sound effects | cloth3.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| cloth_rustle_04.mp3 | 50 RPG sound effects | cloth4.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| cloth_rustle_05.mp3 | 202 More Sound Effects | MoreSounds/Cloth/Cloth_01.wav | OwlishMedia | CC0 1.0 |
| bandage_rip_01.mp3 | 202 More Sound Effects | MoreSounds/Velcro/Velcro_01.wav | OwlishMedia | CC0 1.0 |
| bandage_rip_02.mp3 | 202 More Sound Effects | MoreSounds/Velcro/Velcro_02.wav | OwlishMedia | CC0 1.0 |
| bandage_rip_03.mp3 | 202 More Sound Effects | MoreSounds/Velcro/Velcro_03.wav | OwlishMedia | CC0 1.0 |
| bandage_rip_04.mp3 | 58 Random Sound Effects | Sound Effects/Rip_01.wav | TokyoGeisha | CC0 1.0 |
| hammer_nail_01.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/hammer_01.ogg | rubberduck | CC0 1.0 |
| hammer_nail_02.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/hammer_02.ogg | rubberduck | CC0 1.0 |
| hammer_nail_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/hammer_04.ogg | rubberduck | CC0 1.0 |
| hammer_nail_04.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_hammer_01.ogg | rubberduck | CC0 1.0 |
| saw_wood_01.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/handsaw-sawing-wood-01.wav | Vehicle | CC0 1.0 |
| saw_wood_02.mp3 | Saw or Wood Impact | saw_-_starninjas_0.ogg | StarNinjas | CC0 1.0 |
| craft_generic_01.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/tools_01.ogg | rubberduck | CC0 1.0 |
| craft_generic_02.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/tools_03.ogg | rubberduck | CC0 1.0 |
| craft_generic_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/tools_05.ogg | rubberduck | CC0 1.0 |
| craft_generic_04.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/tools_07.ogg | rubberduck | CC0 1.0 |
| craft_generic_05.mp3 | 68 Workshop Sounds | workshop/workshop/workshop - tool clatter.wav | bart | CC0 1.0 |
| build_place_01.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_slam_01.ogg | rubberduck | CC0 1.0 |
| build_place_02.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_slam_02.ogg | rubberduck | CC0 1.0 |
| build_place_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_slam_03.ogg | rubberduck | CC0 1.0 |
| build_place_04.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_slam_04.ogg | rubberduck | CC0 1.0 |
| build_place_05.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_falling_01.ogg | rubberduck | CC0 1.0 |
| crate_open_01.mp3 | 50 RPG sound effects | creak1.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| crate_open_02.mp3 | 50 RPG sound effects | creak2.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| crate_open_03.mp3 | 50 RPG sound effects | creak3.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| crate_open_04.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/wood_squeak_01.ogg | rubberduck | CC0 1.0 |
| chest_open_01.mp3 | 50 RPG sound effects | metalLatch.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| chest_open_02.mp3 | 50 RPG sound effects | metalClick.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| chest_open_03.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/lock_open_01.ogg | rubberduck | CC0 1.0 |
| chest_open_04.mp3 | 100 CC0 metal and wood SFX | 100-CC0-wood-metal-SFX/metal_open_01.ogg | rubberduck | CC0 1.0 |
| drawer_rummage_01.mp3 | Chips Bag Sounds | grabbing1_0.wav | JumboSizedFish | CC0 1.0 |
| drawer_rummage_02.mp3 | Chips Bag Sounds | grabbing2_0.wav | JumboSizedFish | CC0 1.0 |
| drawer_rummage_03.mp3 | Chips Bag Sounds | grabbing3_0.wav | JumboSizedFish | CC0 1.0 |
| drawer_rummage_04.mp3 | 68 Workshop Sounds | workshop/workshop/workshop - rummaging through nails.wav | bart | CC0 1.0 |
| drawer_rummage_05.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/drawer-open-01.wav | Vehicle | CC0 1.0 |
| loot_pickup_01.mp3 | 50 RPG sound effects | handleCoins.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| loot_pickup_02.mp3 | 50 RPG sound effects | handleCoins2.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| loot_pickup_03.mp3 | 50 RPG sound effects | handleSmallLeather.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| loot_pickup_04.mp3 | 202 More Sound Effects | MoreSounds/Money/Money_03.wav | OwlishMedia | CC0 1.0 |
| loot_pickup_05.mp3 | 202 More Sound Effects | MoreSounds/Money/Money_07.wav | OwlishMedia | CC0 1.0 |
| loot_pickup_06.mp3 | 202 More Sound Effects | MoreSounds/Money/Money_12.wav | OwlishMedia | CC0 1.0 |
| loot_pickup_07.mp3 | 202 More Sound Effects | MoreSounds/Money/Money_20.wav | OwlishMedia | CC0 1.0 |
| eat_crunch_01.mp3 | 7 Eating Crunches | crunch_-_tito/crunch.1.ogg | StarNinjas | CC0 1.0 |
| eat_crunch_02.mp3 | 7 Eating Crunches | crunch_-_tito/crunch.3.ogg | StarNinjas | CC0 1.0 |
| eat_crunch_03.mp3 | 58 Random Sound Effects | Sound Effects/Crunch_02.wav | TokyoGeisha | CC0 1.0 |
| eat_crunch_04.mp3 | 58 Random Sound Effects | Sound Effects/Crunch_04.wav | TokyoGeisha | CC0 1.0 |
| drink_gulp_01.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Human/drink-sip-and-swallow.wav | OwlishMedia | CC0 1.0 |
| drink_gulp_02.mp3 | 202 More Sound Effects | MoreSounds/Drink/Drink_03.wav | OwlishMedia | CC0 1.0 |
| drink_gulp_03.mp3 | 202 More Sound Effects | MoreSounds/Drink/Drink_05.wav | OwlishMedia | CC0 1.0 |
| water_pour_01.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/water-pour-01.wav | Vehicle | CC0 1.0 |
| water_pour_02.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/water-vial-fill-01.wav | Vehicle | CC0 1.0 |
| zombie_groan_01.mp3 | Zombie moans | darsycho__zombie-moans_0.ogg | Darsycho | CC0 1.0 |
| zombie_groan_02.mp3 | Zombie moans | darsycho__zombie-moans_0.ogg | Darsycho | CC0 1.0 |
| zombie_groan_03.mp3 | Zombie moans | darsycho__zombie-moans_0.ogg | Darsycho | CC0 1.0 |
| zombie_groan_04.mp3 | Zombie moans | darsycho__zombie-moans_0.ogg | Darsycho | CC0 1.0 |
| zombie_groan_05.mp3 | Zombie Moans 01 - By EmoPreben | zombiemoans_-_wav/ZombieMoans - Track 6 - ZombieMoan2.wav | EmoPreben | CC0 1.0 |
| zombie_groan_06.mp3 | Undead Moans | undead-moans/undead-1.ogg | AntumDeluge | CC0 1.0 |
| zombie_alert_01.mp3 | Zombie / Skeleton / Monster Voice Effects | Voice Effects Zombie-Skeleton-Monster Human Male/Voice Effects Zombie-Skeleton-Monster Human Male/zombieYell5.wav | ArcadeParty | CC0 1.0 |
| zombie_alert_02.mp3 | Zombie / Skeleton / Monster Voice Effects | Voice Effects Zombie-Skeleton-Monster Human Male/Voice Effects Zombie-Skeleton-Monster Human Male/zombieYell8.wav | ArcadeParty | CC0 1.0 |
| zombie_alert_03.mp3 | 16 Monster Growls | monster_-_starninjas/monster.11.ogg | StarNinjas | CC0 1.0 |
| zombie_alert_04.mp3 | Zombie moans | darsycho__zombie-moans_0.ogg | Darsycho | CC0 1.0 |
| zombie_attack_01.mp3 | Monster snarls | monster-snarl-attack.ogg | Darsycho | CC0 1.0 |
| zombie_attack_02.mp3 | Monster snarls | monster-snarl-attack.ogg | Darsycho | CC0 1.0 |
| zombie_attack_03.mp3 | Monster snarls | monster-snarl-attack.ogg | Darsycho | CC0 1.0 |
| zombie_attack_04.mp3 | Zombie noises and moans | zombienoises/fastzombie1.ogg | ianzazz | CC0 1.0 |
| zombie_hurt_01.mp3 | Zombie Pain | zombie_pain.ogg | Vinrax | CC0 1.0 |
| zombie_hurt_02.mp3 | Zomby sfx pack | 02_zombey.mp3 | saturn91 | CC0 1.0 |
| zombie_hurt_03.mp3 | Zomby sfx pack | 06_zombey.mp3 | saturn91 | CC0 1.0 |
| zombie_hurt_04.mp3 | Zomby sfx pack | 03_zombey.mp3 | saturn91 | CC0 1.0 |
| zombie_death_01.mp3 | Zombie / Skeleton / Monster Voice Effects | Voice Effects Zombie-Skeleton-Monster Human Male/Voice Effects Zombie-Skeleton-Monster Human Male/zombieDeath1.wav | ArcadeParty | CC0 1.0 |
| zombie_death_02.mp3 | Zombie / Skeleton / Monster Voice Effects | Voice Effects Zombie-Skeleton-Monster Human Male/Voice Effects Zombie-Skeleton-Monster Human Male/zombieDeath2.wav | ArcadeParty | CC0 1.0 |
| zombie_death_03.mp3 | Zombie / Skeleton / Monster Voice Effects | Voice Effects Zombie-Skeleton-Monster Human Male/Voice Effects Zombie-Skeleton-Monster Human Male/zombieDeath3.wav | ArcadeParty | CC0 1.0 |
| zombie_death_04.mp3 | Zombie / Skeleton / Monster Voice Effects | Voice Effects Zombie-Skeleton-Monster Human Male/Voice Effects Zombie-Skeleton-Monster Human Male/zombieDeath4.wav | ArcadeParty | CC0 1.0 |
| zombie_crawl_rise_01.mp3 | Zombie moans | darsycho__zombie-moans_0.ogg | Darsycho | CC0 1.0 |
| zombie_crawl_rise_02.mp3 | Hungry ghoul | hungry-ghoul_0.ogg | Darsycho | CC0 1.0 |
| zombie_crawl_rise_03.mp3 | Zomby sfx pack | 07_zombey.mp3 | saturn91 | CC0 1.0 |
| player_hurt_01.mp3 | Playersounds 1 - By Emopreben | Playersounds - ogg/Playersounds - ogg/Playersounds - Hurt1.ogg | EmoPreben | CC0 1.0 |
| player_hurt_02.mp3 | Playersounds 1 - By Emopreben | Playersounds - ogg/Playersounds - ogg/Playersounds - Hurt2.ogg | EmoPreben | CC0 1.0 |
| player_hurt_03.mp3 | Playersounds 1 - By Emopreben | Playersounds - ogg/Playersounds - ogg/Playersounds - Hurt3.ogg | EmoPreben | CC0 1.0 |
| player_hurt_04.mp3 | Playersounds 1 - By Emopreben | Playersounds - ogg/Playersounds - ogg/Playersounds - Hurt4.ogg | EmoPreben | CC0 1.0 |
| player_death_01.mp3 | Zombie / Skeleton / Monster Voice Effects | Voice Effects Zombie-Skeleton-Monster Human Male/Voice Effects Zombie-Skeleton-Monster Human Male/humanDeath1.wav | ArcadeParty | CC0 1.0 |
| player_death_02.mp3 | Zombie / Skeleton / Monster Voice Effects | Voice Effects Zombie-Skeleton-Monster Human Male/Voice Effects Zombie-Skeleton-Monster Human Male/humanDeath2.wav | ArcadeParty | CC0 1.0 |
| breath_heavy_01.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Human/breath-male.wav | OwlishMedia | CC0 1.0 |
| breath_heavy_02.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Human/scared-breathing.wav | OwlishMedia | CC0 1.0 |
| cough_01.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Human/cough1.wav | OwlishMedia | CC0 1.0 |
| cough_02.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Human/cough2.wav | OwlishMedia | CC0 1.0 |
| cough_03.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Human/cough3.wav | OwlishMedia | CC0 1.0 |
| gunshot_pistol_01.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/1911/A_34P.wav | bart | CC0 1.0 |
| gunshot_pistol_02.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/Walther PPQ/X_31P.wav | bart | CC0 1.0 |
| gunshot_pistol_03.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/Smith & Wesson 642/V_22P.wav | bart | CC0 1.0 |
| gunshot_pistol_04.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/1911/A_34P.wav | bart | CC0 1.0 |
| gunshot_shotgun_01.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/Mossberg/N_26P.wav | bart | CC0 1.0 |
| gunshot_shotgun_02.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/Nova/O_17P.wav | bart | CC0 1.0 |
| gunshot_shotgun_03.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/Model 12/K_17P.wav | bart | CC0 1.0 |
| gunshot_rifle_01.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/AR-15/D_24P.wav | bart | CC0 1.0 |
| gunshot_rifle_02.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/Tikka/W_24P.wav | bart | CC0 1.0 |
| gunshot_rifle_03.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/Marlin 336/I_17P.wav | bart | CC0 1.0 |
| gunshot_rifle_04.mp3 | The Free Firearm Sound Library | Prepared SFX Library/Prepared SFX Library/SKS/U_14P.wav | bart | CC0 1.0 |
| amb_wind_day_01.mp3 | Mild Wind Background Noise | wind background noise 2.wav [4.0s-14.0s, crossfaded loop] | Bashar3A | CC0 1.0 |
| amb_wind_strong_01.mp3 | Storm Arwen 2022 | storm_arwen_2022.flac [104.0s-114.5s, crossfaded loop] | Tsorthan Grove | CC0 1.0 |
| amb_night_01.mp3 | Sound Effects Pack | Owlish Media Sound Effects/Ambience/night-crickets-ambience-on-rural-property.wav [13.0s-23.5s, crossfaded loop] | OwlishMedia | CC0 1.0 |
| amb_birds_day_01.mp3 | Ambient Bird Sounds | birds-isaiah658_0.ogg [2.0s-12.5s, crossfaded loop] | isaiah658 | CC0 1.0 |
| rain_loop_01.mp3 | Rain in the Gutter Loop | rain-gutter-loop_0.mp3 [48.0s-58.0s, crossfaded loop] | Ogrebane | CC0 1.0 |
| fire_crackle_loop_01.mp3 | Fireplace Sound loop | fire.wav [12.0s-22.0s, crossfaded loop] | PagDev | CC0 1.0 |
| fire_ignite_01.mp3 | Catching fire | flame_0.ogg | themightyglider | CC0 1.0 |
| match_strike_01.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/match-light-01.wav | Vehicle | CC0 1.0 |
| match_strike_02.mp3 | Fantasy Sound Effects (Tinysized SFX) | tinysized/sfx-cc0/lighter-light-01.wav | Vehicle | CC0 1.0 |
| match_strike_03.mp3 | 58 Random Sound Effects | Sound Effects/Cigarette_Lighter_01.wav | TokyoGeisha | CC0 1.0 |
| match_strike_04.mp3 | 58 Random Sound Effects | Sound Effects/Cigarette_Lighter_02.wav | TokyoGeisha | CC0 1.0 |
| match_strike_05.mp3 | 58 Random Sound Effects | Sound Effects/Cigarette_Lighter_04.wav | TokyoGeisha | CC0 1.0 |
| gun_click_01.mp3 | Gun reload, lock or click sound | gun_reload_lock_or_click_sound.mp3 | pauliuw | CC0 1.0 |
| gun_click_02.mp3 | 50 RPG sound effects | metalClick.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| gun_reload_01.mp3 | 2 Gun Reloads | gun_reload_-_starninjas/gun_reload.1.ogg | StarNinjas | CC0 1.0 |
| gun_reload_02.mp3 | 2 Gun Reloads | gun_reload_-_starninjas/gun_reload.2.ogg | StarNinjas | CC0 1.0 |
| gun_reload_03.mp3 | Handgun Reload Sound Effect | reload.wav | zer0_sol | CC0 1.0 |
| gun_reload_04.mp3 | Gun reload sounds | gunreload1.wav | SpringySpringo | CC0 1.0 |
| bullet_impact_01.mp3 | Fleshy Bone Break/Snap SFX | wet_breaks/Wet Break 2.wav | Zane Little Music | CC0 1.0 |
| bullet_impact_02.mp3 | Fleshy Bone Break/Snap SFX | wet_breaks/Wet Break 5.wav | Zane Little Music | CC0 1.0 |
| bullet_impact_03.mp3 | Fleshy Bone Break/Snap SFX | wet_breaks/Wet Break 9.wav | Zane Little Music | CC0 1.0 |
| bullet_impact_04.mp3 | Impact | qubodupImpact/qubodupImpact/qubodupImpactStone.ogg | qubodup | CC0 1.0 |
| explosion_01.mp3 | Explosions | explosion1_0.ogg | EZduzziteh | CC0 1.0 |
| explosion_02.mp3 | Explosions | explosion3.ogg | EZduzziteh | CC0 1.0 |
| explosion_03.mp3 | Muffled Distant Explosion | NenadSimic - Muffled Distant Explosion.wav | NenadSimic | CC0 1.0 |
| distant_howl_01.mp3 | Wolf Monster Sound | wolf_monster_6.mp3 | CaveboyTup | CC0 1.0 |
| thunder_01.mp3 | Rain + Long Thunder | rain-thunder.ogg [21.0s-28.0s] | WuxiaScrub | CC0 1.0 |
| thunder_02.mp3 | Rain + Long Thunder | rain-thunder.ogg [30.4s-37.4s] | WuxiaScrub | CC0 1.0 |
| ui_click_01.mp3 | 10 Clicks and Switches | 10_clicks_and_switches/10 Clicks and Switches/click.1.ogg | StarNinjas | CC0 1.0 |
| ui_click_02.mp3 | 10 Clicks and Switches | 10_clicks_and_switches/10 Clicks and Switches/click.2.ogg | StarNinjas | CC0 1.0 |
| ui_click_03.mp3 | 10 Clicks and Switches | 10_clicks_and_switches/10 Clicks and Switches/click.3.ogg | StarNinjas | CC0 1.0 |
| ui_click_04.mp3 | 10 Clicks and Switches | 10_clicks_and_switches/10 Clicks and Switches/click.4.ogg | StarNinjas | CC0 1.0 |
| ui_click_05.mp3 | 10 Clicks and Switches | 10_clicks_and_switches/10 Clicks and Switches/click.5.ogg | StarNinjas | CC0 1.0 |
| ui_click_06.mp3 | 10 Clicks and Switches | 10_clicks_and_switches/10 Clicks and Switches/click.6.ogg | StarNinjas | CC0 1.0 |
| ui_click_07.mp3 | mouse click | mouseclick.wav | LFA | CC0 1.0 |
| ui_open_01.mp3 | 50 RPG sound effects | bookOpen.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| ui_open_02.mp3 | 50 RPG sound effects | bookFlip1.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| ui_open_03.mp3 | 50 RPG sound effects | bookFlip2.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| ui_open_04.mp3 | Light Switch Turn On And Off SFX | lightswitch_1/light_switch_turn_on.mp3 | FunnyDude | CC0 1.0 |
| ui_error_01.mp3 | 58 Random Sound Effects | Sound Effects/Something_On_Wood_01.wav | TokyoGeisha | CC0 1.0 |
| ui_error_02.mp3 | 58 Random Sound Effects | Sound Effects/Something_On_Wood_02.wav | TokyoGeisha | CC0 1.0 |
| ui_error_03.mp3 | 58 Random Sound Effects | Sound Effects/Something_On_Wood_03.wav | TokyoGeisha | CC0 1.0 |
| ui_confirm_01.mp3 | Light Switch Turn On And Off SFX | lightswitch_1/light_switch_turn_off.mp3 | FunnyDude | CC0 1.0 |
| ui_confirm_02.mp3 | 58 Random Sound Effects | Sound Effects/Click_01.wav | TokyoGeisha | CC0 1.0 |
| notification_01.mp3 | 58 Random Sound Effects | Sound Effects/Spoon_On_Glass_01.wav | TokyoGeisha | CC0 1.0 |
| notification_02.mp3 | 58 Random Sound Effects | Sound Effects/Spoon_On_Glass_02.wav | TokyoGeisha | CC0 1.0 |
| notification_03.mp3 | 58 Random Sound Effects | Sound Effects/Spoon_On_Cup_01.wav | TokyoGeisha | CC0 1.0 |
| notification_04.mp3 | 58 Random Sound Effects | Sound Effects/Spoon_On_Cup_02.wav | TokyoGeisha | CC0 1.0 |
| swing_knife_01.mp3 | 50 RPG sound effects | knifeSlice.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| swing_knife_02.mp3 | 50 RPG sound effects | knifeSlice2.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| door_open_01.mp3 | 50 RPG sound effects | doorOpen_1.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| door_open_02.mp3 | 50 RPG sound effects | doorOpen_2.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| door_open_03.mp3 | Door Lock Sounds | DoorLockSounds/DoorLockSounds/DoorOpen.ogg | Cough-E | CC0 1.0 |
| door_close_01.mp3 | 50 RPG sound effects | doorClose_1.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| door_close_02.mp3 | 50 RPG sound effects | doorClose_2.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| door_close_03.mp3 | 50 RPG sound effects | doorClose_3.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| door_close_04.mp3 | 50 RPG sound effects | doorClose_4.ogg | Kenney (Kenney Vleugels) | CC0 1.0 |
| dig_01.mp3 | Shovel Sound | shovel_0.ogg | themightyglider | CC0 1.0 |
| dig_02.mp3 | Sow seeds | sow_0.ogg | themightyglider | CC0 1.0 |
| rustle_plants_01.mp3 | Different steps on wood, stone, leaves, gravel and mud | [kdd]DifferentSteps_0/leaves01.ogg | TinyWorlds | CC0 1.0 |
| rustle_plants_02.mp3 | Different steps on wood, stone, leaves, gravel and mud | [kdd]DifferentSteps_0/leaves02.ogg | TinyWorlds | CC0 1.0 |
| splash_01.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_01.ogg | rubberduck | CC0 1.0 |
| splash_02.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_04.ogg | rubberduck | CC0 1.0 |
| splash_03.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_05.ogg | rubberduck | CC0 1.0 |
| splash_04.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_07.ogg | rubberduck | CC0 1.0 |
| splash_05.mp3 | 40 CC0 water / splash / slime SFX | water-splash-slime-sfx/splash_11.ogg | rubberduck | CC0 1.0 |
| splash_06.mp3 | Water Splash and sand footsteps | splash2_0.wav | Peludo | CC0 1.0 |
| clank_scrap_01.mp3 | 68 Workshop Sounds | workshop/workshop/workshop - metal clatter.wav | bart | CC0 1.0 |
| clank_scrap_02.mp3 | 68 Workshop Sounds | workshop/workshop/workshop - metal drop.wav | bart | CC0 1.0 |
| clank_scrap_03.mp3 | 68 Workshop Sounds | workshop/workshop/workshop - loud clatter.wav | bart | CC0 1.0 |
| clank_scrap_04.mp3 | 68 Workshop Sounds | workshop/workshop/workshop - clink thud.wav | bart | CC0 1.0 |
| clank_scrap_05.mp3 | 68 Workshop Sounds | workshop/workshop/workshop - scrape1.wav | bart | CC0 1.0 |
| zombie_growl_01.mp3 | Hungry ghoul | hungry-ghoul_0.ogg [event 1] | Darsycho | CC0 1.0 |
| zombie_growl_02.mp3 | Hungry ghoul | hungry-ghoul_0.ogg [event 2] | Darsycho | CC0 1.0 |
| zombie_growl_03.mp3 | Hungry ghoul | hungry-ghoul_0.ogg [event 3] | Darsycho | CC0 1.0 |
| zombie_growl_04.mp3 | Hungry ghoul | hungry-ghoul_0.ogg [event 4] | Darsycho | CC0 1.0 |
| zombie_growl_05.mp3 | Hungry ghoul | hungry-ghoul_0.ogg [event 5] | Darsycho | CC0 1.0 |
| zombie_growl_06.mp3 | Hungry ghoul | hungry-ghoul_0.ogg [event 6] | Darsycho | CC0 1.0 |
| can_open_01.mp3 | 58 Random Sound Effects | Sound Effects/Fizz_01.wav | TokyoGeisha | CC0 1.0 |
| can_open_02.mp3 | 58 Random Sound Effects | Sound Effects/Fizz_02.wav | TokyoGeisha | CC0 1.0 |

## Aliases (no extra files)

- `swing_bat` reuses the files of `swing_whoosh` (see manifest.json `alias_of`).
- `swing_axe` reuses the files of `swing_whoosh` (see manifest.json `alias_of`).
- `swing_spear` reuses the files of `swing_whoosh` (see manifest.json `alias_of`).
- `step_stone` reuses the files of `step_concrete` (see manifest.json `alias_of`).

## Not included

- `heartbeat`, `owl`, `horn_distant`, `bell_toll`: no clearly real-recorded CC0 source was found (the candidates were synthesized/clean-partial tones), so they were left out instead of padding the set.
