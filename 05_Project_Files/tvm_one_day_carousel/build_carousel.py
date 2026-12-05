import os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

PROJ = r"d:\vid editting\05_Project_Files\tvm_one_day_carousel"
OUT_DIR = os.path.join(PROJ, "out")
EXPORTS_DIR = r"d:\vid editting\04_Exports\Trivandrum_One_Day_Carousel"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(EXPORTS_DIR, exist_ok=True)

CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"


def raja_svg(pose: str) -> str:
    """Return custom expressive stick-figure body SVG for Bellari Raja (viewBox 0 0 420 480)."""
    torso = """
      <g id="torso">
        <path d="M 135 50 Q 150 28 180 24 Q 210 44 240 24 Q 270 28 285 50 L 310 110 L 272 124 L 266 238 Q 210 250 154 238 L 148 124 L 110 110 Z"
              fill="#FFFFFF" stroke="#111111" stroke-width="7" stroke-linejoin="round"/>
        <path d="M 174 34 Q 210 92 246 34" stroke="#F2A51C" stroke-width="8" fill="none" stroke-linecap="round"/>
      </g>
    """
    legs_default = """
      <g id="legs">
        <path d="M 180 236 L 164 345 L 156 440" stroke="#111111" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <ellipse cx="140" cy="446" rx="32" ry="13" fill="#111111"/>
        <path d="M 240 236 L 258 345 L 266 440" stroke="#111111" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <ellipse cx="282" cy="446" rx="32" ry="13" fill="#111111"/>
      </g>
    """
    legs_stride = """
      <g id="legs">
        <path d="M 182 236 L 146 340 L 122 436" stroke="#111111" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <ellipse cx="106" cy="442" rx="32" ry="13" fill="#111111"/>
        <path d="M 238 236 L 274 338 L 294 438" stroke="#111111" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <ellipse cx="312" cy="444" rx="32" ry="13" fill="#111111"/>
      </g>
    """

    # Note: Foreground arms/hands/props are placed AFTER torso so they never hide behind the shirt!
    poses = {
        "cover_swipe": legs_stride + """
          <path d="M 286 112 L 352 96 L 392 78" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="394" cy="76" r="22" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """ + torso + """
          <path d="M 134 112 L 82 162 L 142 204" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="146" cy="206" r="21" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """,

        "namaskaram": legs_default + torso + """
          <!-- Folded hands in front of chest -->
          <path d="M 134 114 L 116 178 L 194 152" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <path d="M 286 114 L 304 178 L 226 152" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <path d="M 210 100 Q 232 126 225 158 L 195 158 Q 188 126 210 100 Z" fill="#E8B89A" stroke="#111111" stroke-width="5" stroke-linejoin="round"/>
        """,

        "coffee_point": legs_default + """
          <path d="M 134 114 L 72 104 L 34 86" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="32" cy="84" r="21" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
          <path d="M 286 114 L 338 158 L 368 118" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="368" cy="122" r="20" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
          <rect x="352" y="72" width="32" height="36" rx="4" fill="#CBD5E1" stroke="#111111" stroke-width="4"/>
          <ellipse cx="368" cy="110" rx="24" ry="8" fill="#94A3B8" stroke="#111111" stroke-width="4"/>
          <path d="M 360 62 Q 354 48 364 36 M 374 62 Q 380 48 370 36" stroke="#FFB800" stroke-width="4" fill="none" stroke-linecap="round"/>
        """ + torso,

        "art_think": legs_default + """
          <path d="M 134 114 L 68 82 L 38 36" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="36" cy="34" r="21" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """ + torso + """
          <path d="M 286 114 L 330 144 L 266 36" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="262" cy="30" r="20" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """,

        "feast_hype": legs_stride + """
          <path d="M 134 114 L 74 90 L 42 36" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="40" cy="32" r="22" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
          <path d="M 286 114 L 346 90 L 378 36" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="380" cy="32" r="22" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """ + torso,

        "cliff_swagger": legs_stride + """
          <path d="M 134 114 L 64 116 L 24 96" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="24" cy="94" r="21" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """ + torso + """
          <path d="M 286 114 L 332 162 L 284 214" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="280" cy="216" r="20" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """,

        "sunset_camera": legs_default + torso + """
          <!-- Holding retro camera in front of chest -->
          <path d="M 134 114 L 78 148 L 136 132" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <path d="M 286 114 L 332 148 L 274 132" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <rect x="148" y="96" width="124" height="76" rx="14" fill="#1E293B" stroke="#F2A51C" stroke-width="5"/>
          <rect x="184" y="84" width="44" height="14" rx="5" fill="#F2A51C"/>
          <circle cx="210" cy="134" r="24" fill="#0B0E14" stroke="#00E5FF" stroke-width="5"/>
          <circle cx="210" cy="134" r="10" fill="#00E5FF"/>
          <circle cx="142" cy="134" r="19" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
          <circle cx="278" cy="134" r="19" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """,

        "music_vibe": legs_stride + """
          <path d="M 134 114 L 78 66 L 104 20" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="106" cy="18" r="21" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
          <path d="M 286 114 L 348 80 L 382 32" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="384" cy="28" r="21" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
          <text x="26" y="42" fill="#00E5FF" font-size="42" font-weight="900">♪</text>
          <text x="348" y="96" fill="#FFB800" font-size="38" font-weight="900">♫</text>
        """ + torso,

        "food_salute": legs_default + """
          <path d="M 134 114 L 68 122 L 42 74" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="40" cy="68" r="22" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """ + torso + """
          <path d="M 286 114 L 340 156 L 302 214" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="298" cy="216" r="20" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """,

        "boss_signoff": legs_stride + """
          <path d="M 134 114 L 68 106 L 30 96" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="28" cy="96" r="21" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
          <path d="M 286 114 L 354 78 L 386 24" stroke="#111111" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="388" cy="22" r="22" fill="#E8B89A" stroke="#111111" stroke-width="5"/>
        """ + torso,
    }

    return f"""<svg class="raja-body-svg" viewBox="0 0 420 475">{poses[pose]}</svg>"""


SLIDES_DATA = [
    # Slide 1: Cover Hook (custom layout)
    {
        "id": "slide-01",
        "kind": "cover",
        "theme": "dawn",
        "time_pill": "05:30 AM → 10:30 PM",
        "slide_num": "01/10",
        "l1": "ഒറ്റ ദിവസം കൊണ്ട്",
        "box": "തിരുവനന്തപുരം",
        "l3": "ഫുൾ എക്സ്പ്ലോർ ചെയ്യാം!",
        "left_img": "assets/photos/padmanabhaswamy.jpg",
        "left_cap": "05:30 AM • EAST FORT",
        "right_img": "assets/photos/kovalam_sunset.jpg",
        "right_cap": "05:30 PM • KOVALAM",
        "pose": "cover_swipe",
        "bubble": "മച്ചാനെ! ഫുഡ്, ഹെറിറ്റേജ്, ബീച്ച്, നൈറ്റ് വൈബ് — 8 സ്പോട്ട്സ്, കിളി പോവുന്ന 1-ഡേ റൂട്ട്! SWIPE ➔",
        "bottom_tags": [
            ("FOOD & CULTURE", "#FFB800"),
            ("HERITAGE & ICONIC", "#00E5FF"),
            ("SWIPE 01/10 →", "#30D158"),
        ],
    },
    # Slide 2: Padmanabhaswamy Temple (Dawn)
    {
        "id": "slide-02",
        "kind": "spot",
        "theme": "dawn",
        "time_pill": "05:30 AM – 07:30 AM",
        "slide_num": "02/10",
        "kicker": "STOP 01 • HERITAGE & SOUL",
        "kicker_color": "#FFB800",
        "title_l1": "ശ്രീ പത്മനാഭസ്വാമി",
        "title_box": "ക്ഷേത്രം & പത്മതീർത്ഥം",
        "en_sub": "SREE PADMANABHASWAMY TEMPLE • EAST FORT",
        "photos": [
            {"src": "assets/photos/padmanabhaswamy.jpg", "cap": "GOLDEN GOPURAM AT DAWN", "rot": "-2.2deg", "style": "single", "pos": "center 20%"}
        ],
        "chips": [
            ("TIMING", "പ്രഭാത ദർശനം • 05:30 AM – 07:30 AM", "#FFB800"),
            ("DRESS CODE", "മുണ്ടും നേര്യതും / സാരി (നിർബന്ധം)", "#00E5FF"),
            ("EMOTION", "ഉദയസൂര്യനിലെ ഗോപുരവും ശാന്തതയും", "#30D158"),
        ],
        "pose": "namaskaram",
        "bubble": "രാവിലെ തന്നെ എത്തണം കേട്ടോ! തിരക്കില്ലാത്ത പ്രഭാത ദർശനവും പത്മതീർത്ഥക്കുളക്കരയിലെ ആ വൈബും — വേറെ ലെവൽ!",
        "bottom_tags": [("EAST FORT", "#FFB800"), ("CENTURIES OLD", "#FFFFFF"), ("SWIPE 02/10 →", "#30D158")],
    },
    # Slide 3: Morning Food & Chalai
    {
        "id": "slide-03",
        "kind": "spot",
        "theme": "morning",
        "time_pill": "07:45 AM – 09:15 AM",
        "slide_num": "03/10",
        "kicker": "STOP 02 • BREAKFAST & CULTURE",
        "kicker_color": "#30D158",
        "title_l1": "ഈസ്റ്റ് ഫോർട്ട് ചായ &",
        "title_box": "പുട്ട്-കടല + ചാല",
        "en_sub": "AGRAHARAM FILTER COFFEE • CHALAI MARKET WALK",
        "photos": [
            {"src": "assets/photos/puttu_kadala.jpg", "cap": "STEAMING PUTTU & KADALA", "rot": "-3.5deg", "style": "dual_top"},
            {"src": "assets/photos/filter_coffee.jpg", "cap": "STEEL TUMBLER COFFEE", "rot": "3.2deg", "style": "dual_bot"},
        ],
        "chips": [
            ("MUST TRY", "ആവി പറക്കുന്ന പുട്ട്-കടല / ചൂട് ദോശ", "#FFB800"),
            ("WALK", "200+ വർഷം പഴക്കമുള്ള ചാല മാർക്കറ്റ്", "#00E5FF"),
        ],
        "pose": "coffee_point",
        "bubble": "ദർശനം കഴിഞ്ഞാൽ നേരെ ഫോർട്ട് സ്ട്രീറ്റിലേക്ക്! ഒരു പ്ലേറ്റ് പുട്ടും കടലയും പിന്നെ കടുപ്പത്തിലൊരു ഫിൽറ്റർ കോഫിയും!",
        "bottom_tags": [("MORNING FOOD", "#FFB800"), ("CHALAI BAZAAR", "#00E5FF"), ("SWIPE 03/10 →", "#30D158")],
    },
    # Slide 4: Royal Heritage & Art
    {
        "id": "slide-04",
        "kind": "spot",
        "theme": "morning",
        "time_pill": "09:30 AM – 12:00 PM",
        "slide_num": "04/10",
        "kicker": "STOP 03 • ROYAL HERITAGE & ART",
        "kicker_color": "#00E5FF",
        "title_l1": "കുതിരമാളിക &",
        "title_box": "നേപ്പിയർ മ്യൂസിയം",
        "en_sub": "KUTHIRAMALIKA PALACE • SREE CHITRA ART GALLERY",
        "photos": [
            {"src": "assets/photos/napier_museum.jpg", "cap": "NAPIER MUSEUM (1880)", "rot": "-3deg", "style": "dual_top"},
            {"src": "assets/photos/kuthiramalika.jpg", "cap": "122 WOODEN HORSES", "rot": "3deg", "style": "dual_bot"},
        ],
        "chips": [
            ("HIGHLIGHT", "രാജാ രവിവർമ്മയുടെ ഒറിജിനൽ ചിത്രങ്ങൾ!", "#FFB800"),
            ("ALERT", "ശ്രദ്ധിക്കണേ: തിങ്കളാഴ്ച മ്യൂസിയം CLOSED!", "#FF3B30"),
        ],
        "pose": "art_think",
        "bubble": "ചാല വഴി നേരെ കുതിരമാളികയും നേപ്പിയറും! 122 തടിയിലുണ്ടാക്കിയ കുതിരകളും രവിവർമ്മ പെയിന്റിംഗുകളും മിസ്സാക്കല്ലേ!",
        "bottom_tags": [("ART & PALACE", "#00E5FF"), ("MON CLOSED", "#FF3B30"), ("SWIPE 04/10 →", "#30D158")],
    },
    # Slide 5: Iconic TVM Sadya & Boli
    {
        "id": "slide-05",
        "kind": "spot",
        "theme": "noon",
        "time_pill": "12:30 PM – 02:00 PM",
        "slide_num": "05/10",
        "kicker": "STOP 04 • ICONIC TVM FOOD",
        "kicker_color": "#FFB800",
        "title_l1": "തിരുവനന്തപുരം സദ്യ:",
        "title_box": "ബോളി + പാൽപ്പായസം",
        "en_sub": "TRAVANCORE SADYA • THE LEGENDARY MIX",
        "photos": [
            {"src": "assets/photos/boli_payasam.jpg", "cap": "BOLI + PAALPAYASAM MIX!", "rot": "-3.2deg", "style": "dual_top"},
            {"src": "assets/photos/sadya_full.jpg", "cap": "24+ ITEM BANANA LEAF", "rot": "2.8deg", "style": "dual_bot"},
        ],
        "chips": [
            ("THE MAGIC", "ചൂട് പാൽപ്പായസത്തിൽ മധുരമുള്ള ബോളി!", "#FFB800"),
            ("PRO TIP", "1:00 PM-ന് മുന്നേ എത്തുക, ഇല്ലേൽ നീണ്ട ക്യൂ!", "#30D158"),
        ],
        "pose": "feast_hype",
        "bubble": "ബാക്കി കേരളക്കാർക്ക് ഇതൊരു ഷോക്ക് ആവും — പക്ഷേ പാൽപ്പായസവും ബോളിയും മിക്സ് ആക്കാത്ത TVM ട്രിപ്പ് ഇല്ല മച്ചാനെ!",
        "bottom_tags": [("LUNCH TIME", "#FFB800"), ("MUST TRY COMBO", "#00E5FF"), ("SWIPE 05/10 →", "#30D158")],
    },
    # Slide 6: Azhimala Cliff Shiva Statue
    {
        "id": "slide-06",
        "kind": "spot",
        "theme": "afternoon",
        "time_pill": "02:30 PM – 04:30 PM",
        "slide_num": "06/10",
        "kicker": "STOP 05 • ICONIC COASTAL VIEW",
        "kicker_color": "#00E5FF",
        "title_l1": "കടൽക്കരയിലെ വിസ്മയം",
        "title_box": "ആഴിമല ശിവ പ്രതിമ",
        "en_sub": "AZHIMALA CLIFF SHIVA STATUE • 58 FT TALL",
        "photos": [
            {"src": "assets/photos/azhimala_shiva.jpg", "cap": "58-FT GANGADHARESHWARA", "rot": "-2.2deg", "style": "single", "pos": "center 18%"}
        ],
        "chips": [
            ("ICONIC", "അറബിക്കടലിന് അഭിമുഖമായി 58 അടി പ്രതിമ", "#00E5FF"),
            ("COASTAL ROUTE", "വിഴിഞ്ഞം വഴി കോവളത്തേക്ക് കിടിലൻ ഡ്രൈവ്", "#FFB800"),
            ("CAMERA TIP", "തിരമാല അടിക്കുന്ന പാറക്കെട്ട് ഫ്രെയിം!", "#30D158"),
        ],
        "pose": "cliff_swagger",
        "bubble": "ലഞ്ച് കഴിഞ്ഞ് സൗത്തിലേക്ക് വിട്ടാൽ കടലിന് മേലെ തലയുയർത്തി നിൽക്കുന്ന ആഴിമല ശിവൻ! കാറ്റും തിരയും കിളി പോവുന്ന വ്യൂ!",
        "bottom_tags": [("SOUTH COAST", "#00E5FF"), ("58 FT STATUE", "#FFB800"), ("SWIPE 06/10 →", "#30D158")],
    },
    # Slide 7: Kovalam Golden Hour Sunset
    {
        "id": "slide-07",
        "kind": "spot",
        "theme": "sunset",
        "time_pill": "05:00 PM – 06:30 PM",
        "slide_num": "07/10",
        "kicker": "STOP 06 • SUNSET & EMOTION",
        "kicker_color": "#FFB800",
        "title_l1": "ഗോൾഡൻ അവർ വൈബ്:",
        "title_box": "കോവളം ലൈറ്റ്‌ഹൗസ്",
        "en_sub": "KOVALAM LIGHTHOUSE BEACH • ARABIAN SEA",
        "photos": [
            {"src": "assets/photos/kovalam_sunset.jpg", "cap": "GOLDEN HOUR AT KOVALAM", "rot": "-2.5deg", "style": "single"}
        ],
        "chips": [
            ("VIEWPOINT", "ചുവപ്പും വെളുപ്പും ലൈറ്റ്‌ഹൗസ് ടോപ്പ് വ്യൂ", "#FFB800"),
            ("SUNSET", "05:30 PM – 06:20 PM (ഗോൾഡൻ അവർ!)", "#FF6B35"),
            ("VIBE", "കടൽക്കാറ്റും തിരമാലയും — പ്യുവർ റിലാക്സ്", "#00E5FF"),
        ],
        "pose": "sunset_camera",
        "bubble": "സന്ധ്യയ്ക്ക് നേരെ കോവളത്തേക്ക്! ലൈറ്റ്‌ഹൗസിന് മുകളിലത്തെ ആ 360° സൺസെറ്റ് കണ്ടാൽ മച്ചാനെ, തിരിച്ചു പോവാൻ തോന്നില്ല!",
        "bottom_tags": [("GOLDEN HOUR", "#FFB800"), ("360° VIEW", "#00E5FF"), ("SWIPE 07/10 →", "#30D158")],
    },
    # Slide 8: Shangumugham & Manaveeyam Veedhi
    {
        "id": "slide-08",
        "kind": "spot",
        "theme": "night",
        "time_pill": "07:00 PM – 08:30 PM",
        "slide_num": "08/10",
        "kicker": "STOP 07 • NIGHT CULTURE & ART",
        "kicker_color": "#00E5FF",
        "title_l1": "ശംഖുമുഖം &",
        "title_box": "മാനവീയം വീഥി",
        "en_sub": "SHANGUMUGHAM BEACH • MANAVEEYAM NIGHTLIFE",
        "photos": [
            {"src": "assets/photos/manaveeyam.jpg", "cap": "MANAVEEYAM CULTURAL STREET", "rot": "-3deg", "style": "dual_top"},
            {"src": "assets/photos/shangumugham.jpg", "cap": "SHANGUMUGHAM EVENING", "rot": "2.8deg", "style": "dual_bot"},
        ],
        "chips": [
            ("CULTURE", "പാട്ടും വരയും തെരുവ് കലയും — 24×7 വൈബ്!", "#00E5FF"),
            ("CHILL", "വെള്ളയമ്പലം സ്ട്രീറ്റ് ലൈറ്റ്സ് & സുലൈമാനി", "#FFB800"),
        ],
        "pose": "music_vibe",
        "bubble": "രാത്രിയായാൽ തിരുവനന്തപുരം ഉറങ്ങില്ല! ശംഖുമുഖം കാറ്റും കഴിഞ്ഞ് നേരെ മാനവീയം വീഥിയിലേക്ക് — ലൈവ് മ്യൂസിക്കും സ്ട്രീറ്റ് ആർട്ടും!",
        "bottom_tags": [("NIGHT CULTURE", "#00E5FF"), ("LIVE MUSIC", "#FFB800"), ("SWIPE 08/10 →", "#30D158")],
    },
    # Slide 9: Late-Night Parotta & Perattu Finale
    {
        "id": "slide-09",
        "kind": "spot",
        "theme": "nightfood",
        "time_pill": "08:45 PM – 10:30 PM",
        "slide_num": "09/10",
        "kicker": "STOP 08 • NIGHT FOOD FINALE",
        "kicker_color": "#30D158",
        "title_l1": "നൈറ്റ് തട്ടുകട വൈബ്:",
        "title_box": "പൊറോട്ട & പെരട്ട്",
        "en_sub": "LATE-NIGHT TVM • THATTUKADA & KATTAN CHAYA",
        "photos": [
            {"src": "assets/photos/parotta_beef.jpg", "cap": "CRISPY PAROTTA & SPICY FRY", "rot": "-2.5deg", "style": "single"}
        ],
        "chips": [
            ("MUST EAT", "മൊരിഞ്ഞ പൊറോട്ട + ചിക്കൻ പെരട്ട് / ബീഫ്", "#FFB800"),
            ("NIGHT SPOT", "ചാല / വഴുതക്കാട് / പഴവങ്ങാടി സ്ട്രീറ്റ്", "#00E5FF"),
            ("FINISHER", "അവസാനം ചൂടൻ കട്ടൻ ചായ — ഫുൾ തൃപ്തി!", "#30D158"),
        ],
        "pose": "food_salute",
        "bubble": "ഈ ട്രിപ്പ് തീരണമെങ്കിൽ രാത്രിയിലെ ആ പൊറോട്ടയും സ്പൈസി പെരട്ടും, പഴവങ്ങാടിയിലെ കട്ടനും അടിക്കണം — മോനേ സീൻ!",
        "bottom_tags": [("NIGHT FOOD", "#30D158"), ("MUST EAT", "#FFB800"), ("SWIPE 09/10 →", "#00E5FF")],
    },
    # Slide 10: Full Timeline Cheat Sheet & CTA
    {
        "id": "slide-10",
        "kind": "summary",
        "theme": "dawn",
        "time_pill": "FULL 1-DAY CHEAT SHEET",
        "slide_num": "10/10",
        "kicker": "SAVE THIS ROUTE • SHARE WITH YOUR GANG",
        "title_l1": "തിരുവനന്തപുരം",
        "title_box": '<span style="font-family:Montserrat,sans-serif;font-weight:900;letter-spacing:0.03em;">1-DAY ROUTE MAP</span>',
        "timeline": [
            ("05:30 AM", "പത്മനാഭസ്വാമി ക്ഷേത്രം & പത്മതീർത്ഥം", "#FFB800"),
            ("07:45 AM", "ഫോർട്ട് സ്ട്രീറ്റ് പുട്ട് + ഫിൽറ്റർ കോഫി & ചാല", "#30D158"),
            ("09:30 AM", "കുതിരമാളിക & നേപ്പിയർ മ്യൂസിയം", "#00E5FF"),
            ("12:30 PM", "TVM സദ്യ + ബോളി & പാൽപ്പായസം", "#FFB800"),
            ("02:30 PM", "ആഴിമല ശിവ പ്രതിമ & കോസ്റ്റൽ ഡ്രൈവ്", "#00E5FF"),
            ("05:00 PM", "കോവളം ലൈറ്റ്‌ഹൗസ് സൺസെറ്റ്", "#FF6B35"),
            ("07:00 PM", "ശംഖുമുഖം & മാനവീയം വീഥി നൈറ്റ് വൈബ്", "#00E5FF"),
            ("08:45 PM", "നൈറ്റ് പൊറോട്ട + പെരട്ട് & കട്ടൻ ചായ", "#30D158"),
        ],
        "pose": "boss_signoff",
        "bubble": "സേവ് ആക്കി വെച്ചോ മച്ചാനെ! അടുത്ത വീക്കെൻഡ് ഗ്യാങ്ങുമായി തിരുവനന്തപുരം പിടിക്കാം! 🔥",
        "bottom_tags": [("@keralainframes", "#FFB800"), ("SAVE THIS POST", "#00E5FF"), ("FOLLOW FOR MORE", "#30D158")],
    },
]

THEMES = {
    "dawn": ("#041E16", "rgba(242, 165, 28, 0.28)"),
    "morning": ("#061A1E", "rgba(48, 209, 88, 0.22)"),
    "noon": ("#141208", "rgba(255, 184, 0, 0.26)"),
    "afternoon": ("#061420", "rgba(0, 229, 255, 0.24)"),
    "sunset": ("#1C0F0B", "rgba(255, 107, 53, 0.30)"),
    "night": ("#0B0E18", "rgba(108, 92, 231, 0.28)"),
    "nightfood": ("#071A12", "rgba(48, 209, 88, 0.24)"),
}


def render_photo_block(photos):
    if len(photos) == 1:
        p = photos[0]
        pos = p.get("pos", "center center")
        return f"""
        <div class="polaroid-single" style="transform: rotate({p['rot']});">
          <img src="{p['src']}" style="object-position:{pos};" alt="" />
          <div class="pol-cap">{p['cap']}</div>
        </div>
        """
    else:
        p1, p2 = photos[0], photos[1]
        return f"""
        <div class="polaroid-stack">
          <div class="pol-card pol-top" style="transform: rotate({p1['rot']});">
            <div class="pol-cap pol-cap-top">{p1['cap']}</div>
            <img src="{p1['src']}" alt="" />
          </div>
          <div class="pol-card pol-bot" style="transform: rotate({p2['rot']});">
            <img src="{p2['src']}" alt="" />
            <div class="pol-cap">{p2['cap']}</div>
          </div>
        </div>
        """


def render_chips(chips):
    out = []
    for k, v, col in chips:
        out.append(f"""
        <div class="info-chip" style="border-left: 6px solid {col};">
          <span class="chip-k" style="color:{col};">{k}</span>
          <span class="chip-v">{v}</span>
        </div>
        """)
    return "\n".join(out)


def render_bottom(tags):
    spans = []
    for i, (txt, col) in enumerate(tags):
        if i > 0:
            spans.append('<span class="b-dot">•</span>')
        spans.append(f'<span style="color:{col};">{txt}</span>')
    return f'<div class="bottom-pill">{"".join(spans)}</div>'


def render_slide_html(s):
    bg_base, glow = THEMES[s["theme"]]
    bg_style = f"background: radial-gradient(circle at 52% 44%, {glow} 0%, {bg_base} 68%), #0B0E14;"

    top_bar = f"""
    <div class="top-bar">
      <div class="brand-pill">
        <img src="assets/images/insta_dp.png" alt="@keralainframes" />
        <span>@<span class="hl">keralainframes</span></span>
      </div>
      <div class="time-pill">
        <span>{s['time_pill']}</span>
        <span class="slide-badge">{s['slide_num']}</span>
      </div>
    </div>
    """

    if s["kind"] == "cover":
        body = f"""
        <div class="cover-hero">
          <div class="cover-l1">{s['l1']}</div>
          <div class="cover-box">{s['box']}</div>
          <div class="cover-l3">{s['l3']}</div>
        </div>

        <div class="cover-stage">
          <div class="cover-tile left">
            <img src="{s['left_img']}" alt="" />
            <div class="tile-cap">{s['left_cap']}</div>
          </div>
          <div class="cover-tile right">
            <img src="{s['right_img']}" alt="" />
            <div class="tile-cap">{s['right_cap']}</div>
          </div>
          <div class="raja-rig cover-raja">
            <img class="raja-head" src="assets/images/raja_head.png" alt="Bellari Raja" />
            {raja_svg(s['pose'])}
          </div>
        </div>

        <div class="speech-box speech-cover">
          <div class="speech-tag">BELLARI RAJA • TVM GUIDE</div>
          <div class="speech-txt">{s['bubble']}</div>
        </div>
        {render_bottom(s['bottom_tags'])}
        """
    elif s["kind"] == "summary":
        rows = []
        for tm, place, col in s["timeline"]:
            rows.append(f"""
            <div class="tl-row">
              <div class="tl-time" style="color:{col}; border-color:{col};">{tm}</div>
              <div class="tl-dot" style="background:{col}; box-shadow: 0 0 14px {col};"></div>
              <div class="tl-place">{place}</div>
            </div>
            """)
        body = f"""
        <div class="spot-header summary-header">
          <div class="kicker" style="color:#00E5FF; border-color:rgba(0,229,255,0.45); background:rgba(0,229,255,0.14);">{s['kicker']}</div>
          <div class="spot-title-row">
            <span class="spot-l1">{s['title_l1']}</span>
            <span class="spot-box">{s['title_box']}</span>
          </div>
        </div>

        <div class="summary-grid">
          <div class="tl-card">
            <div class="tl-spine"></div>
            {"".join(rows)}
          </div>
          <div class="summary-right">
            <div class="budget-card">
              <div class="bk">EST. BUDGET / PERSON</div>
              <div class="bv">₹1,200 – ₹1,800</div>
              <div class="bn">Food + Auto/Bus + Entry</div>
            </div>
            <div class="alert-card">
              <div class="ak">⚠️ PRO ALERT</div>
              <div class="av">തിങ്കളാഴ്ച മ്യൂസിയം &<br/>കുതിരമാളിക CLOSED!</div>
            </div>
            <div class="raja-rig summary-raja">
              <img class="raja-head" src="assets/images/raja_head.png" alt="Bellari Raja" />
              {raja_svg(s['pose'])}
            </div>
          </div>
        </div>

        <div class="speech-box">
          <div class="speech-tag">BELLARI RAJA SAYS</div>
          <div class="speech-txt">{s['bubble']}</div>
        </div>
        {render_bottom(s['bottom_tags'])}
        """
    else:
        kc = s["kicker_color"]
        body = f"""
        <div class="spot-header">
          <div class="kicker" style="color:{kc}; border-color:{kc}66; background:{kc}1F;">{s['kicker']}</div>
          <div class="spot-title-ml">
            <div class="spot-l1">{s['title_l1']}</div>
            <div class="spot-box">{s['title_box']}</div>
          </div>
          <div class="en-sub">{s['en_sub']}</div>
        </div>

        <div class="spot-stage">
          <div class="left-col">
            {render_photo_block(s['photos'])}
            <div class="chips-col">
              {render_chips(s['chips'])}
            </div>
          </div>
          <div class="right-col">
            <div class="raja-rig spot-raja">
              <img class="raja-head" src="assets/images/raja_head.png" alt="Bellari Raja" />
              {raja_svg(s['pose'])}
            </div>
          </div>
        </div>

        <div class="speech-box">
          <div class="speech-tail"></div>
          <div class="speech-tag">BELLARI RAJA GUIDE</div>
          <div class="speech-txt">{s['bubble']}</div>
        </div>
        {render_bottom(s['bottom_tags'])}
        """

    return f"""
    <div id="{s['id']}" class="slide" style="{bg_style}">
      <div class="grid-overlay"></div>
      <div class="vignette"></div>
      {top_bar}
      {body}
    </div>
    """


CSS = """
@font-face { font-family: 'Montserrat'; src: url('assets/fonts/Montserrat.ttf') format('truetype'); font-weight: 100 900; }
@font-face { font-family: 'JetBrainsMono'; src: url('assets/fonts/JetBrainsMono.ttf') format('truetype'); font-weight: 100 800; }
@font-face { font-family: 'TNJoy'; src: url('assets/fonts/RIT-tnjoy-extrabold.ttf') format('truetype'); font-weight: 800; }
@font-face { font-family: 'AnekMal'; src: url('assets/fonts/AnekMalayalam.ttf') format('truetype'); font-weight: 100 900; }

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #000; font-family: 'Montserrat', 'AnekMal', sans-serif; color: #FFFFFF; }

.slide {
  width: 1080px;
  height: 1350px;
  position: relative;
  overflow: hidden;
  margin-bottom: 0;
}
.grid-overlay {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
  background-size: 54px 54px;
  pointer-events: none;
}
.vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 50% 45%, transparent 45%, rgba(6, 8, 12, 0.72) 100%);
  pointer-events: none;
}

/* Top Bar */
.top-bar {
  position: absolute;
  top: 38px;
  left: 48px;
  right: 48px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 10;
}
.brand-pill {
  display: flex; align-items: center; gap: 11px;
  background: rgba(11, 16, 22, 0.90);
  border: 1.5px solid rgba(242, 165, 28, 0.65);
  border-radius: 999px;
  padding: 6px 20px 6px 8px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.45);
}
.brand-pill img { width: 38px; height: 38px; border-radius: 10px; object-fit: cover; }
.brand-pill span { font-size: 21px; font-weight: 800; letter-spacing: 0.03em; }
.brand-pill .hl { color: #F2A51C; }

.time-pill {
  display: flex; align-items: center; gap: 12px;
  background: rgba(11, 16, 22, 0.90);
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  padding: 8px 10px 8px 20px;
  font-family: 'JetBrainsMono', monospace;
  font-size: 19px; font-weight: 800; color: #FFFFFF;
}
.slide-badge {
  background: #F2A51C;
  color: #111111;
  padding: 4px 14px;
  border-radius: 999px;
  font-size: 18px;
  font-weight: 900;
}

/* Cover Slide (Slide 1) */
.cover-hero {
  position: absolute;
  top: 118px;
  left: 40px;
  right: 40px;
  text-align: center;
  z-index: 8;
}
.cover-l1 {
  font-family: 'TNJoy', 'AnekMal', sans-serif;
  font-size: 62px;
  line-height: 1.12;
  color: #FFFFFF;
  text-shadow: 0 8px 28px rgba(0,0,0,0.85);
}
.cover-box {
  display: inline-block;
  margin-top: 10px;
  background: #F2A51C;
  color: #111111;
  font-family: 'TNJoy', 'AnekMal', sans-serif;
  font-size: 84px;
  line-height: 1.08;
  padding: 12px 42px 16px;
  border-radius: 22px;
  box-shadow: 0 0 55px rgba(242, 165, 28, 0.55), 0 16px 38px rgba(0,0,0,0.6);
}
.cover-l3 {
  margin-top: 12px;
  font-family: 'TNJoy', 'AnekMal', sans-serif;
  font-size: 54px;
  color: #00E5FF;
  text-shadow: 0 6px 22px rgba(0,0,0,0.9);
}

.cover-stage {
  position: absolute;
  top: 430px;
  left: 0;
  right: 0;
  height: 580px;
  z-index: 6;
}
.cover-tile {
  position: absolute;
  width: 310px;
  background: #FFFFFF;
  padding: 10px 10px 40px 10px;
  border-radius: 16px;
  box-shadow: 0 24px 55px rgba(0,0,0,0.75);
  border: 3px solid #F2A51C;
}
.cover-tile img {
  width: 100%; height: 265px; object-fit: cover; border-radius: 10px; display: block;
}
.cover-tile .tile-cap {
  position: absolute; bottom: 8px; left: 0; right: 0; text-align: center;
  font-family: 'JetBrainsMono', monospace; font-size: 16px; font-weight: 800; color: #0B0E14;
}
.cover-tile.left { left: 42px; top: 90px; transform: rotate(-6deg); z-index: 4; }
.cover-tile.right { right: 42px; top: 70px; transform: rotate(6deg); z-index: 4; }

.raja-rig { position: relative; }
.raja-head { position: relative; z-index: 5; object-fit: contain; filter: drop-shadow(0 14px 26px rgba(0,0,0,0.6)); }
.raja-body-svg { position: relative; z-index: 3; overflow: visible; }

.cover-raja {
  position: absolute;
  left: 330px;
  top: 10px;
  width: 420px;
  height: 560px;
  z-index: 7;
}
.cover-raja .raja-head { width: 235px; height: 285px; margin-left: 92px; display: block; }
.cover-raja .raja-body-svg { width: 350px; height: 390px; margin-left: 35px; margin-top: -42px; }

/* Spot Slide Header */
.spot-header {
  position: absolute;
  top: 106px;
  left: 48px;
  right: 48px;
  z-index: 8;
}
.kicker {
  display: inline-block;
  font-family: 'JetBrainsMono', monospace;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.1em;
  padding: 5px 16px;
  border-radius: 999px;
  border: 1.5px solid;
  margin-bottom: 8px;
}
.spot-title-ml { display: flex; flex-direction: column; align-items: flex-start; gap: 5px; }
.spot-l1 {
  font-family: 'TNJoy', 'AnekMal', sans-serif;
  font-size: 46px;
  line-height: 1.08;
  color: #FFFFFF;
  text-shadow: 0 6px 20px rgba(0,0,0,0.85);
}
.spot-box {
  display: inline-block;
  background: #F2A51C;
  color: #111111;
  font-family: 'TNJoy', 'AnekMal', sans-serif;
  font-size: 54px;
  line-height: 1.08;
  padding: 7px 26px 10px;
  border-radius: 16px;
  box-shadow: 0 0 40px rgba(242, 165, 28, 0.40), 0 12px 28px rgba(0,0,0,0.55);
}
.en-sub {
  margin-top: 8px;
  font-family: 'JetBrainsMono', monospace;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #B0B7C3;
}

/* Spot Middle Stage */
.spot-stage {
  position: absolute;
  top: 348px;
  left: 48px;
  right: 48px;
  height: 610px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  z-index: 6;
}
.left-col {
  width: 575px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.polaroid-single {
  width: 545px;
  background: #FFFFFF;
  padding: 10px 10px 38px 10px;
  border-radius: 16px;
  box-shadow: 0 22px 50px rgba(0,0,0,0.75);
  position: relative;
}
.polaroid-single img {
  width: 100%; height: 245px; object-fit: cover; border-radius: 10px; display: block;
}
.pol-cap {
  position: absolute; bottom: 8px; left: 16px; right: 16px; text-align: center;
  font-family: 'JetBrainsMono', monospace; font-size: 16px; font-weight: 800; color: #0B0E14;
  letter-spacing: 0.04em;
}

.polaroid-stack {
  position: relative;
  width: 565px;
  height: 368px;
}
.pol-card {
  position: absolute;
  background: #FFFFFF;
  padding: 10px 10px 36px 10px;
  border-radius: 14px;
  box-shadow: 0 20px 48px rgba(0,0,0,0.78);
}
.pol-card img { width: 100%; object-fit: cover; border-radius: 8px; display: block; }
.pol-top { width: 320px; top: 2px; left: 4px; z-index: 2; padding: 34px 10px 10px 10px; }
.pol-top img { height: 210px; }
.pol-cap-top { top: 7px; bottom: auto; }
.pol-bot { width: 320px; top: 102px; right: 4px; z-index: 3; border: 3px solid #F2A51C; }
.pol-bot img { height: 210px; }

.chips-col { display: flex; flex-direction: column; gap: 9px; margin-top: 2px; }
.info-chip {
  background: rgba(15, 22, 30, 0.90);
  border: 1.5px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  padding: 8px 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  box-shadow: 0 10px 24px rgba(0,0,0,0.4);
}
.chip-k { font-family: 'JetBrainsMono', monospace; font-size: 14px; font-weight: 800; letter-spacing: 0.08em; }
.chip-v { font-family: 'AnekMal', sans-serif; font-size: 21px; font-weight: 700; color: #FFFFFF; line-height: 1.24; }

.right-col { width: 380px; height: 590px; position: relative; }
.spot-raja {
  position: absolute;
  right: -10px;
  top: 28px;
  width: 390px;
  height: 550px;
}
.spot-raja .raja-head { width: 225px; height: 274px; margin-left: 82px; display: block; }
.spot-raja .raja-body-svg { width: 355px; height: 400px; margin-left: 18px; margin-top: -42px; }

/* Speech Guide Bubble */
.speech-box {
  position: absolute;
  bottom: 116px;
  left: 48px;
  right: 48px;
  background: rgba(13, 22, 26, 0.94);
  border: 2.5px solid #F2A51C;
  border-radius: 22px;
  padding: 20px 26px 20px;
  box-shadow: 0 18px 44px rgba(0,0,0,0.72), 0 0 28px rgba(242, 165, 28, 0.18);
  z-index: 9;
}
.speech-tail {
  position: absolute;
  top: -16px;
  right: 145px;
  width: 28px;
  height: 28px;
  background: #0D161A;
  border-left: 2.5px solid #F2A51C;
  border-top: 2.5px solid #F2A51C;
  transform: rotate(45deg);
}
.speech-cover { bottom: 116px; }
.speech-tag {
  display: inline-block;
  background: #F2A51C;
  color: #111111;
  font-family: 'JetBrainsMono', monospace;
  font-size: 15px;
  font-weight: 900;
  letter-spacing: 0.08em;
  padding: 4px 12px;
  border-radius: 6px;
  margin-bottom: 8px;
}
.speech-txt {
  font-family: 'AnekMal', sans-serif;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.38;
  color: #FFFFFF;
}

/* Bottom Pill */
.bottom-pill {
  position: absolute;
  bottom: 36px;
  left: 48px;
  right: 48px;
  background: rgba(11, 16, 22, 0.94);
  border: 1.5px solid rgba(255, 255, 255, 0.18);
  border-radius: 16px;
  padding: 15px 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'Montserrat', sans-serif;
  font-size: 21px;
  font-weight: 900;
  letter-spacing: 0.06em;
  box-shadow: 0 12px 32px rgba(0,0,0,0.6);
  z-index: 9;
}
.b-dot { color: rgba(255,255,255,0.3); }

/* Slide 10 Summary */
.summary-header .spot-title-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.summary-grid {
  position: absolute;
  top: 270px;
  left: 48px;
  right: 48px;
  height: 700px;
  display: flex;
  gap: 24px;
  z-index: 6;
}
.tl-card {
  width: 615px;
  background: rgba(12, 18, 25, 0.90);
  border: 1.5px solid rgba(255, 255, 255, 0.16);
  border-radius: 20px;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
}
.tl-spine {
  position: absolute;
  left: 168px;
  top: 42px;
  bottom: 42px;
  width: 3px;
  background: linear-gradient(180deg, #FFB800, #00E5FF, #FF6B35, #30D158);
  opacity: 0.55;
}
.tl-row { display: flex; align-items: center; gap: 14px; position: relative; z-index: 2; }
.tl-time {
  width: 130px;
  text-align: center;
  font-family: 'JetBrainsMono', monospace;
  font-size: 18px;
  font-weight: 800;
  background: rgba(0,0,0,0.5);
  border: 1.5px solid;
  border-radius: 8px;
  padding: 6px 4px;
  flex-shrink: 0;
}
.tl-dot { width: 14px; height: 14px; border-radius: 50%; flex-shrink: 0; border: 2px solid #0B0E14; }
.tl-place { font-family: 'AnekMal', sans-serif; font-size: 22px; font-weight: 700; color: #FFFFFF; line-height: 1.2; }

.summary-right { flex: 1; display: flex; flex-direction: column; gap: 14px; position: relative; }
.budget-card {
  background: rgba(15, 22, 30, 0.92);
  border: 2px solid #FFB800;
  border-radius: 16px;
  padding: 14px 18px;
}
.bk { font-family: 'JetBrainsMono', monospace; font-size: 14px; font-weight: 800; color: #FFB800; }
.bv { font-family: 'Montserrat', sans-serif; font-size: 30px; font-weight: 900; color: #FFFFFF; margin-top: 2px; }
.bn { font-size: 15px; color: #B0B7C3; margin-top: 2px; }

.alert-card {
  background: rgba(36, 12, 14, 0.92);
  border: 2px solid #FF3B30;
  border-radius: 16px;
  padding: 12px 18px;
}
.ak { font-family: 'JetBrainsMono', monospace; font-size: 15px; font-weight: 900; color: #FF3B30; }
.av { font-family: 'AnekMal', sans-serif; font-size: 20px; font-weight: 700; color: #FFFFFF; margin-top: 3px; line-height: 1.25; }

.summary-raja { width: 340px; height: 420px; margin-left: 10px; margin-top: -10px; }
.summary-raja .raja-head { width: 185px; height: 225px; margin-left: 78px; display: block; }
.summary-raja .raja-body-svg { width: 300px; height: 340px; margin-left: 20px; margin-top: -45px; }
"""


def build_and_render():
    slides_html = "\n".join(render_slide_html(s) for s in SLIDES_DATA)
    full_html = f"""<!doctype html>
<html lang="ml">
<head>
  <meta charset="UTF-8" />
  <style>{CSS}</style>
</head>
<body>
  {slides_html}
</body>
</html>
"""
    html_path = os.path.join(PROJ, "slides.html")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(full_html)
    print("Wrote", html_path)

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME_PATH)
        page = browser.new_page(viewport={"width": 1080, "height": 1350}, device_scale_factor=1)
        page.goto("file:///" + html_path.replace("\\", "/"))
        page.wait_for_load_state("networkidle")
        page.wait_for_timeout(500)

        for idx, s in enumerate(SLIDES_DATA, start=1):
            el = page.locator(f"#{s['id']}")
            out_png = os.path.join(OUT_DIR, f"slide_{idx:02d}.png")
            export_png = os.path.join(EXPORTS_DIR, f"tvm_carousel_slide_{idx:02d}.png")
            el.screenshot(path=out_png)
            el.screenshot(path=export_png)
            print(f"Rendered slide_{idx:02d}.png")

        browser.close()

    # Build 5x2 contact sheet for fast visual QA
    cols, rows = 5, 2
    cw, ch = 540, 675
    sheet = Image.new("RGB", (cols * cw, rows * ch), (10, 12, 18))
    draw = ImageDraw.Draw(sheet)
    for idx in range(1, 11):
        r, c = divmod(idx - 1, cols)
        im = Image.open(os.path.join(OUT_DIR, f"slide_{idx:02d}.png")).resize((cw, ch), Image.Resampling.LANCZOS)
        sheet.paste(im, (c * cw, r * ch))
        draw.rectangle([c * cw + 8, r * ch + 8, c * cw + 120, r * ch + 40], fill=(242, 165, 28))
        draw.text((c * cw + 18, r * ch + 16), f"SLIDE {idx:02d}", fill=(17, 17, 17))
    sheet_path = os.path.join(PROJ, "carousel_check.jpg")
    sheet.save(sheet_path, quality=92)
    print("Saved contact sheet:", sheet_path)


if __name__ == "__main__":
    build_and_render()
