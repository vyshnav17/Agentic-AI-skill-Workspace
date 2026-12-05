# SPEC: Bigg Boss — The Hidden Psychology & ₹200 Cr Empire

GOAL:    Take the viewer from the claustrophobia of 100 days under 24/7 cameras to awe at the psychological machine and ₹200 Cr+ business behind Bigg Boss, ending with a comment prompt and @keralainframe follow CTA.
OUTPUT:  HyperFrames, 1080 x 1920, 60 fps
TIME:    123.02 s x 60 = 7381 frames (clocked strictly to assets/audio/voiceover.wav)
LOOK:    ground #0B0E14 (deep void slate with subtle surveillance grid and 4% grain);
         surface rgba(15, 20, 25, 0.88) frosted HUD panels with 1.5px rgba(255,255,255,0.16) border;
         ink #FFFFFF primary, #B0B7C3 secondary units;
         accents: #FFB800 (electric gold - primary focus, active words, counters),
                  #00E5FF (hyper cyan - surveillance / 1999 NL / 24x7 stream),
                  #FF3B30 (alert red - isolation / fights / REC indicator),
                  #30D158 (mint green - ₹ Crore budget / salary bars);
         display face: Montserrat Black 900 (52px, ALL CAPS, +0.08em tracking);
         Malayalam face: Manjari Bold 800 (40px captions, 46px titles);
         telemetry face: JetBrains Mono Bold (30px, tabular-nums);
         medium: Surveillance Broadcast + Polaroid Archival Documentary Cards (2.5px #FFFFFF border, 6px radius, 0 16px 36px rgba(0,0,0,0.65) shadow).
OBJECTS: Surveillance CCTV camera, Big Brother watching eye reticle, 1984 George Orwell portrait card, John de Mol 1997-1999 broadcast card, psychological pressure meter, Salman Khan / Kamal Haasan / Mohanlal Polaroid cards, ₹ Crore bar chart, 24x7 Live OTT badge, @keralainframe end card.
MOTION:  Continuous camera push/pan across 80%+ of runtime (never dead static);
         enter: power4.out (14-20f) or spring overshoot (scale 0.85 -> 1.06 -> 1.0 over 21f);
         exit: power4.in (12f) matched on vector across scene cuts;
         punch-in: 1.15x over 42f on landmark reveals.
SHOTS:
  - Shot 1 [0.00s - 16.30s | 0 - 978f] THE HOOK:
    Surveillance REC HUD ("DAY 01 / 100 • NO PHONE • NO WATCH"), CCTV photo card, Big Brother Eye vector pulse, fast montage cuts at 0.0s, 2.56s, 6.5s, 12.77s; SFX: shutter.wav (0.05s), bass_drop.wav (2.56s & 12.77s).
  - Shot 2 [16.30s - 39.49s | 978 - 2369f] THE ORIGIN (1949 -> 1997 -> 1999):
    Timeline HUD locks 1949 -> 1997 -> 1999; George Orwell card enters (16.3s), Netherlands -> John de Mol card (23.6s), Big Brother 1999 social experiment card (33.0s); SFX: whoosh_1.wav (16.3s), card_drop.wav (17.0s, 24.5s), bass_drop.wav (33.0s).
  - Shot 3 [39.49s - 58.83s | 2369 - 3530f] THE PSYCHOLOGY:
    Split/stacked tension HUD ("PSYCHOLOGY • ISOLATION • TASKS"), ticking clock pulse, stress meter rising 0% -> 100%, TV studio / confrontation energy; SFX: clock_tick.wav (39.5s - 55s), whoosh_2.wav (39.5s), counter_tick.wav.
  - Shot 4 [58.83s - 75.92s | 3530 - 4555f] INDIA & MALAYALAM TAKEOVER:
    Year counter 2006 -> 2010 (S4) -> 2018; Salman Khan Polaroid card (63.1s), Kamal Haasan card (68.0s), Mohanlal / Lalettan mass entry punch-in (71.5s); SFX: whoosh_1.wav (58.8s), card_drop.wav (63.1s, 68.0s), bass_drop.wav (71.5s).
  - Shot 5 [75.92s - 104.11s | 4555 - 6247f] INSANE MONEY & CONTROVERSIES:
    Money HUD counter ("₹50 CR - ₹200 CR BUDGET • ₹20 CR HOUSE"); animated horizontal salary bar chart (Salman ₹200+ Cr, Kamal ₹50 Cr, Lalettan ₹24 Cr) at 85.27s; trending controversy ticker (Sabumon -> Akhil Marar); SFX: counter_tick.wav, bass_drop.wav (85.3s), whoosh_2.wav (94.7s).
  - Shot 6 [104.11s - 123.02s | 6247 - 7381f] OUTRO & CTA:
    24x7 OTT Live Stream HUD pulse (104.1s), interactive comment prompt ("FAVOURITE CONTESTANT? COMMENT BELOW"), @keralainframe brand card landing cleanly at 117.1s and holding to 123.02s; SFX: whoosh_1.wav (104.1s), bass_drop.wav (117.1s).
BANNED:  Static empty slides, tiny floating boxes on black void, text below Y=1630px, unverified numbers.
QA:      Check frames at 0s, 3s, 13s, 17s, 25s, 42s, 64s, 72s, 88s, 105s, 119s via snapshot --review.
