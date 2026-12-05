---
name: reel-script-writer
description: "Turn a reel that already went viral into your own script in your language and voice, keeping the structure and pacing that worked. Upload or link the reference reel; you get the transcript, a beat-by-beat script table, 2–3 hooks, a caption and a fact check."
---

# Reel Script Writer

The user found a reel that worked (often with the viral-reel-finder skill). This skill turns it into a script they can record today, in their language, sounding like them, with the same beats in the same order.

> **Curious Jake edition.** Defaults: language = **Malayalam**, keep the **first hook line in English**, comment keyword = **AI**, promoting = **curiousjake.com**. Voice: short spoken Malayalam, no jargon, English tech words stay in English. Use the saved style profile if there is one.

## 0. Ask once, then go
Only for what's missing, in one message:
- The **reference reel**: a video file (a screen recording from the phone works) or a pasted transcript.
- **Language** of the script — default **Malayalam**.
- **Their voice**: 2–3 of their own captions or scripts, or a style note. If a `style.md` exists in the Project or chat, use it.
- **What they're promoting** (default **curiousjake.com**) and the **comment keyword** (default **AI**).
- **What to keep in English** — default: the opening hook line.

## 1. Get the words
```bash
S=<this skill folder>/scripts
bash $S/setup.sh en            # or: bash $S/setup.sh other   (any non-English reference)
python3 $S/transcribe.py ref.mp4 en
python3 $S/frames.py ref.mp4   # sheet.jpg + caps_*.jpg
```
Look at `sheet.jpg`. If the reel has burned-in captions, find the band they sit in (as a fraction of the height) and re-run `frames.py ref.mp4 <top> <height>`. Read `caps_*.jpg`: the captions with timestamps are often more accurate than the speech model. Merge both into one clean transcript with times. If the speech model returns almost nothing (music under the voice does this), work from the caption strip, or ask the user to paste the reel's captions.

## 2. Map the beats
Write a table: time → what's said → what's on screen. Then label each beat: **hook**, **claim**, **proof**, **list items**, **best part**, **reassurance**, **CTA**. Note the pace: words per second and how often the graphic changes.

## 3. Write the script
Keep the order of beats and the rhythm. Write new words. Translate the ideas, not sentence by sentence.
- **Speak, don't write.** Short spoken sentences, the way the user talks. Keep English tech words in English inside other languages (skill, post, comment, edit, AI).
- **Same length, roughly.** Malayalam and Hindi run longer than English; cut words, not beats.
- **Numbers and names exactly as said aloud** ("21 proven hooks", "2.5 lakhs").
- **Use their real numbers** for proof lines. Never invent views, money or results.
- **Fact check every claim** from the reference. Flag anything that's unverifiable or false ("100% safe", "never gets flagged", "runs on autopilot") and give a safer line next to it.

Format:

| Time | On screen | VO (in their language) |
|---|---|---|

Then:
- **2–3 hooks** for 0:00–0:03 for trial reels: one that matches the reference, one bolder ("X just killed Y" or a big proof number), and one personal ("my whole team is…").
- **Caption** (2–4 short lines + keyword CTA + 3–4 hashtags) and the **DM line** for the keyword.
- **Before recording**: the 2–4 things they must check (numbers, claims, names).

## 4. Save their voice
After the first script, write a short `style.md`: sentence length, words they use, words they never use, how they open and close, English words they keep. Offer it as a file and suggest keeping it in a Claude Project, so every future script starts from it.

## Rules
- Don't copy the creator's script word for word, and don't reuse their name, branding or characters.
- If the user asks for "exactly like this", keep the structure, beats and claims that are true. Still use their own words.
- If a claim in the reference is false, don't put it in the user's mouth. Flag it and offer a true version.

---
_**Curious Jake edition** — adapted from the free "reel-script-writer" skill for @curiousjake_ · curiousjake.com. Defaults and voice only; the method is the original creators'. Never copy a creator's script or branding._
