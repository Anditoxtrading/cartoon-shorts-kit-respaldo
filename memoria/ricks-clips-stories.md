---
name: ricks-clips-stories
description: "Where the user's Rick's Clips style shorts live and which topics are already used"
metadata:
  node_type: memory
  type: project
  originSessionId: 428344d9-d975-4f14-afb1-4fa6aeb2c8c0
  modified: 2026-12-16T14:10:38.256Z
---

The user (writes in Spanish) makes Rick's Clips style shorts. Skill to use from 2026-12-13: see [[use-cartoon-shorts-kit]]. Old kit and stories 01-06: `C:\cartoon-kit`, one folder per story in `rick-match\stories\NN-slug\`.

As of 2026-12-13: 01 salted cows (kit example), 02 mensaje en la cabeza, 03 caballo muerto, 04 ladrones de pelucas, 05 perros contrabandistas (script, voice and shot scripts exist, no final video in its folder), 06 crestas de gallo falsas (chosen 2026-12-13; script v1 recorded by the user as their own voice take, script and voice approved; the Blender version was dropped and it was redone with the new skill; finished video + thumbnail delivered 2026-12-13, third short made with that skill).

Shorts made with the new skill live in `C:\Users\yaner\OneDrive\Desktop\shorts ricks clips\` (`shorts/<name>/`, finals in `deliver/`, recipes in `recetas/`, see [[recetas-por-video]]): water_on_sand, pajaro_pintado, crestas, ojos_de_vidrio (story 07, glass-eye workshop, London 1850; topic, script and voice approved 2026-12-13; finished video, thumbnail and caption delivered 2026-12-14).

aceite_de_sapo (story 08, Edo toad-oil seller whose sword was only sharp at the tip; topic, own WAV voice and set still approved 2026-12-14; finished video, thumbnail and caption note delivered and approved by the user 2026-12-14).

piel_azotada (story 09, Northern Wei judge Li Hui beats a sheepskin until salt falls out; topic, script and own WAV voice approved 2026-12-14; set approved, animated and delivered the same day).

gato_del_cuartel (story 10, WWI sniper logs a sunbathing cat that gives away a German HQ; topic chosen 2026-12-14; script v1 in shorts/gato_del_cuartel/; set aside 2026-12-14 because the user wants a sniper story with an epic bullet-chase camera move). tirador_sordo (Lichfield 1643, deaf marksman on the cathedral tower; topic, script and own WAV voice approved 2026-12-14; user asked for drone/flythrough shots besides the bullet chase; first set approved 2026-12-14, then the user asked for more realistic sets; set rebuilt and block 1 (f0-451) animated and approved by the user 2026-12-14, with the request of MORE DISTANCE between marksman and general: street lengthened 70 m, 139 m to the door; block 2 (f452-1029) approved 2026-12-14; block 3 (f1030-1672, bullet chase) approved 2026-12-14; closing drone, sound, 1080 final, thumbnail "¿BALA DE TECHO?", note and recipe 08 delivered and approved by the user 2026-12-14; see [[more-realistic-sets]]).

Old topics were nearly all from one Paris source; see [[vary-the-world]].

For 06 the user supplied the finished narration WAV themselves instead of having it generated with the kit's voice engine.

torre_de_lluvia (story 11, "La lluvia que nadie le pagó": Charles Hatfield, San Diego 1916; topic, script and own WAV voice approved; set still approved 2026-12-15; animated, reviewed in two rounds and rendered 2026-12-15; final video, thumbnail "HIZO LLOVER / ¡Y LO DEMANDARON!" and note delivered and approved by the user 2026-12-15; recipe recetas/11_lluvia.md).

muneca_edison (recipe 12) was discarded by the user. Pending in the folder and not chosen on 2026-12-15: ascensor (Otis, has voice) and alquimista_del_sultan (script only).

campana_de_tinta (story 13, Song magistrate's ink-smeared bell, Mengxi Bitan book 13; chosen 2026-12-15 from 6 candidates; script v2 of 229 words approved and own WAV voice delivered 2026-12-15 (fitted to 61.07 s = 1832 f, words_es.json); production sheet PRODUCCION.md; set built with the torre_de_lluvia renderer (run.cjs/player.ts, fija.ts); three 1080 stills fija_gancho/patio/calle.jpg shown for approval (stop 3) on 2026-12-15). Other candidates offered that day, all with few shorts on YouTube: Kulibin's upstream barge, Buffalmacco's beetles with candles, Rhodes sewage vs the helepolis, Sertorius's dust, Paconius's spool.
Set stills approved by the user ("Aprobado, anima") 2026-12-15; animated, reviewed in two rounds, 1080 master rendered; final video, thumbnail "SOLO UNA MANO / SALIÓ LIMPIA", note and recipe recetas/13_campana.md delivered 2026-12-15; final video APPROVED by the user ("Aprobado") 2026-12-16.

carpintero_florencia (story 14, "El carpintero que dejó de ser él": Brunelleschi's 1409 prank on the fat woodcarver, Manetti's Novella del Grasso; topic chosen, script and own WAV voice approved, set stills approved ("Aprobado, anima") 2026-12-16; animated, one independent review round, 1080 master rendered; final video, thumbnail "¿YO SOY / MATEO?" (own frame THUMB 7000), note and recipe recetas/14_carpintero.md delivered 2026-12-16, awaiting the user's verdict). rodas_barro (story 15, Rhodes ~305 BC: the dismissed architect pours the city's filth through a hole in the wall and the helepolis sinks, Vitruvius X.16; chosen by the user 2026-12-16 out of 4 options (Sertorius dust, Kulibin barge, Kim Yu-sin kite were the others); YouTube had ~6 recent low-view shorts on it, max 4.3K; script v1 of 234 words; the user approved it by sending their own WAV the same day (62.42 s = 1872 f, words_es.json); production sheet PRODUCCION.md (14 rows, 10 cuts); world built in rodas.ts/torre.ts/utileria.ts with the carpintero renderer (run.cjs/player.ts, fija.ts); three 1080 stills fija_gancho/barro/agora.jpg shown for approval (stop 3) on 2026-12-16; approved ("anima") with the note to make the characters' floor shadows read, which became rule R1 + sombra.ts; animated, two reviewer rounds, 1080 master; thumbnail "TORRE / HUNDIDA"; recipe recetas/15_rodas.md). v2 fixed the black-bucket veil. On 2026-12-16 the user asked for a quality rework (invisible pours, stiff characters, bad cuts, no epic shots) → v3: rules R14–R17, flights, visible pours, a crane that breaks, a glass tower, a mud crown and lurch, a dip to black, two reviewer rounds; delivered as deliver/La_torre_que_se_hundio_v3.mp4 the same day and APPROVED by the user ("Ahora si, apruebo") on 2026-12-16.
rodas: World used: Rhodes (Greek walls at night, agora at noon, dusk plain, dawn mud, the bay) — vary next time.
carpintero: World used: Florence, many places (square, night street, cell, bedroom, rooftop, noon street) — vary next time.
