# Story and script, the "Rick's Clips" method

Source: the script part of the earlier rick-style-short skill (measured on 31 shorts of the target channel). Nothing else of that skill is used: no Blender, picture, sound or voice parts.
**Use it with `script.md`:** this file decides the STORY (concept gate, shape, title); `script.md` keeps the countable G list. Where numbers differ, the ones here win for the story and the structure; run the G list as a final count anyway.

## 0. What the evidence says (why these rules)
- Premise decides the ceiling: true story about a real person doing ONE strange-looking physical thing, with the reason hidden. Non-fiction median 9.9M views (n=24) vs fiction/hypothetical 3.9M (n=6).
- Hold the answer back: pivot on "You see," and reveal near the end. "You see" is in 10 of the top 10 shorts (10.1M median with it, 5.7M without).
- Open with the act, never a question or "you": "He did…" 9.8M median; question/second-person opening 0.24M (n=2, small sample).
- 55-66 s. Over 66 s did far worse (1.0M, n=3).
- Title = concrete object or group + mystery verb. "The X That Y" 10.8M; "How X" 6.2M; "The Science Behind X" 0.15M.
- Copy the story SHAPE, never the story: remakes of a channel's stories got ~0 views; original stories in the same shape broke out.

## 1. Concept gate (reject the idea if any line fails)
- `true_event`: a documented real event, law, invention, trick or experiment. Keep the sources in `shorts/<name>/SOURCES.md`; list invented comedy bits in the same file, separately.
- `act`: one physical action by one person with a specific object, sayable in ≤ 20 words.
- `mechanism`: the hidden reason, in ≤ 2 sentences, no jargon.
- `payoff_image`: one visual where the hidden reason pays off (a wave drops on the pirates, the ball drops).
- `not_done_before`: search YouTube Shorts, TikTok, Reels and Facebook with ≥ 2 phrasings. Reject only if a popular short exists.
- Reject: fiction, "what if", second-person "you" premises, body or biology explainers, science-explainer questions.
- Best families: odd laws, old inventions and engineering tricks, scams and heists, absurd practices with a funny situation.

## 2. Finding the story
Mine obscure real tricks or practices that put a funny situation on screen (example: drovers fed cattle salt so they drank before being weighed by the pound, which is where "watered stock" comes from). Offer 5-6 candidates in a table (hook, big exaggeration, set, loop ending) and let the user pick. Verify every fact of the chosen one with a search before writing.

## 3. Script shape (55-66 s, ~200-245 words at ~3.7 words/s)
Speech starts at 0.00 s. Pauses over 0.25 s add up to < 1 s.

| Beat | % of runtime |
|---|---|
| 1. Hook act | 0-5 |
| 2. Doubt or mockery | 5-12 |
| 3. "You see," + stakes / backstory (1-2 sentences) | 12-30 |
| 4. Escalation: the rival or authority wins first, time passes ("Weeks later…") | 30-60 |
| 5. The turn | 60-70 |
| 6. Reveal of the mechanism, often after a second "You see," (at 64-90 % of the words) | 70-92 |
| 7. Payoff image, last word = the punchline | 92-99 |

- **Hook:** sentence 1 ≤ 20 words, third-person past tense: "[He/They/A man] [did a concrete strange act with a specific object]". About 12 words in the first 3 s. Optional ticking threat ("an army is marching straight for his fort"). Sentence 2 is the mockery ("The whole court burst out laughing.").
- "You see," appears once or twice: after the hook (3-15 % of the words) and/or before the reveal.
- Short sentences. Dialogue in quotes, voiced by the same deadpan narrator.
- 1-5 concrete numbers (39 feet, 82 holes, 1 inch). Never real names: only "he", "they", or a role.
- The last word is the payoff noun or verb; then 0.6-0.9 s of moving picture. No call to action. No "let me be honest" beat.
- Mark each change of time of day in the script (day for the setup, sunset or storm for the turn, night or a warm interior for the explanation), so the set and the light can follow the story.
- Frame 0 should show the character mid-act with the object and the threat in frame (it is the feed thumbnail).

## 4. Title (4-7 words, Title Case, no question mark, no emoji)
- A: "The [Object] That [Verb] [Thing]". B: "Why [Group] [Past-tense verb] [Odd Object]".
- Banned: "Science Behind", "Actually Work", "Hates You", "Every …", "Would You".

## 5. Checks before showing the script (count with `wc -w`, never by eye)
Concept gate passes · words 200-245 · first sentence ≤ 20 words and in the past tense · "You see," present · payoff on the last word · 1-5 numbers · 0 real names · then the G list in `script.md`. Report only the failing lines.
