"""Generate Batch 3 (17 Khalifa/Bigg Boss style 9:16 cover posters) covering all remaining @keralainframe Reels."""
import pathlib
import subprocess
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

from generate_covers import HTML_TEMPLATE

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
BATCH = pathlib.Path(__file__).resolve().parent
FRAMES = BATCH / "assets" / "frames_b3"
CARDS = BATCH / "assets" / "cards_b3"
OUT = ROOT / "04_Exports" / "Covers"
OUT.mkdir(parents=True, exist_ok=True)


def refine_b3_crops() -> None:
    extra = [
        ("DgSqRhPTTPl", "summits_clean", 17.5),
        ("Df6YcBeT13p", "night_station", 13.5),
        ("Df3-3ULz73L", "saree_women", 12.0),
        ("Df2L1JIzb_X", "plaque_629", 21.5),
    ]
    for rid, tag, ts in extra:
        vid = ROOT / "research" / "reels" / rid / "video.mp4"
        dst = FRAMES / f"{rid}_{tag}.png"
        if not dst.exists():
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-ss", str(ts), "-i", str(vid), "-frames:v", "1", str(dst)],
                check=True,
            )

    def crop_pct(src_name: str, dst_name: str, x0: float, y0: float, x1: float, y1: float) -> None:
        im = Image.open(FRAMES / src_name).convert("RGB")
        w, h = im.size
        im.crop((int(w * x0), int(h * y0), int(w * x1), int(h * y1))).save(CARDS / f"{dst_name}.jpg", quality=94)

    crop_pct("DgSqRhPTTPl_elephant.png", "17_center_elephant", 0.14, 0.315, 0.86, 0.485)
    crop_pct("DgSqRhPTTPl_era.png", "17_left_era", 0.14, 0.335, 0.86, 0.455)
    crop_pct("DgSqRhPTTPl_summits_clean.png", "17_right_summits", 0.08, 0.28, 0.92, 0.45)
    crop_pct("DgSqRhPTTPl_tea.png", "17_bg_tea", 0.14, 0.32, 0.86, 0.47)
    crop_pct("DgPH5n1TBA3_podcast.png", "19_center_podcast", 0.05, 0.33, 0.95, 0.60)
    crop_pct("Df6YcBeT13p_night_station.png", "24_right_night", 0.0, 0.18, 1.0, 0.64)
    crop_pct("Df3-3ULz73L_saree_women.png", "25_center_saree", 0.0, 0.18, 1.0, 0.66)
    crop_pct("Df2L1JIzb_X_plaque_629.png", "27_right_plaque", 0.08, 0.30, 0.92, 0.56)
    crop_pct("Df14bi1Th0t_pickers.png", "28_left_pickers", 0.0, 0.26, 1.0, 0.66)
    crop_pct("Df0Ji-6yjFe_roof.png", "29_left_roof", 0.0, 0.28, 1.0, 0.66)


COVERS_B3 = [
    {
        "filename": "17_anamudi_cover.png",
        "theme": "emerald",
        "top_left": "IDUKKI • ERAVIKULAM",
        "top_right": "2,695 M SUMMIT",
        "kicker": "SOUTH INDIA'S HIGHEST PEAK",
        "title": "ANAMUDI",
        "title_size": 116,
        "box": "2,695 METRES",
        "box_size": 78,
        "box_color": "amber",
        "ml_sub": "മേഘങ്ങൾക്കുമുകളിൽ ദക്ഷിണേന്ത്യയുടെ നെറുക!",
        "ml_size": 38,
        "bg_img": "assets/cards_b3/17_bg_tea.jpg",
        "left": {"img": "assets/cards_b3/17_left_era.jpg", "name": "ERAVIKULAM", "val": "PARK", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/17_center_elephant.jpg", "name": "ELEPHANT HEAD", "val": "2,695 M", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/17_right_summits.jpg", "name": "4 SUMMITS", "val": "#1 PEAK", "val_color": "#00E5FF"},
        "stat1": "2,695 M • ABOVE DODDABETTA",
        "stat2": "MUNNAR → RAJAMALAI",
        "category": "GEO-DOCUMENTARY",
    },
    {
        "filename": "18_mission_chakkakomban_cover.png",
        "theme": "crimson",
        "top_left": "CHINNAKANAL • 27 NOV 2026",
        "top_right": "MISSION ON HOLD",
        "kicker": "BREAKING • RAPID RESPONSE TEAM",
        "title": "MISSION",
        "title_size": 108,
        "box": "STOPPED?!",
        "box_size": 84,
        "box_color": "red",
        "ml_sub": "മിഷൻ ചക്കക്കൊമ്പൻ ദൗത്യം നിർത്തിയത് എന്തുകൊണ്ട്?",
        "ml_size": 36,
        "bg_img": "assets/cards_b3/18_center_tusker.jpg",
        "left": {"img": "assets/cards_b3/18_left_jackfruit.jpg", "name": "CHAKKA", "val": "CROPS", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/18_center_tusker.jpg", "name": "CHAKKAKOMBAN", "val": "27 NOV", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/18_right_140.jpg", "name": "DAY 1 TEAM", "val": "140", "val_color": "#00E5FF"},
        "stat1": "140 PERSONNEL ON DAY 1",
        "stat2": "301 COLONY • SINKUKANDAM",
        "category": "FIELD REPORT",
    },
    {
        "filename": "19_gold_alert_cover.png",
        "theme": "emerald",
        "top_left": "ON AIR • KOCHI",
        "top_right": "10:30 AM DAILY",
        "kicker": "1 PAVAN = 8 GRAMS • 22K",
        "title": "KERALA GOLD",
        "title_size": 98,
        "box": "₹1,07,080 → ₹90,400",
        "box_size": 62,
        "box_color": "amber",
        "ml_sub": "കേരളത്തിലെ ഏറ്റവും വലിയ ത്രില്ലർ സ്വർണവിലയിൽ!",
        "ml_size": 36,
        "bg_img": "assets/cards_b3/19_center_podcast.jpg",
        "left": {"img": "assets/cards_b3/19_left_high.jpg", "name": "EARLY NOV", "val": "₹1,07,080", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/19_center_podcast.jpg", "name": "GOLD ALERT", "val": "10:30 AM", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/19_right_low.jpg", "name": "NOV 25 DROP", "val": "-₹16,680", "val_color": "#00E5FF"},
        "stat1": "1 PAVAN = 8G (22 CARAT)",
        "stat2": "BOUNCED TO ₹92,800",
        "category": "EXPLAINER",
    },
    {
        "filename": "20_idukki_name_cover.png",
        "theme": "emerald",
        "top_left": "PERIYAR • CARDAMOM HILLS",
        "top_right": "1922 ARCHIVE",
        "kicker": "BEFORE THE DAM WAS BUILT",
        "title": "IDUKKI",
        "title_size": 124,
        "box": "HOW IT GOT ITS NAME",
        "box_size": 62,
        "box_color": "amber",
        "ml_sub": "ഇടുക്കിക്ക് ആ പേര് എങ്ങനെ കിട്ടി?",
        "ml_size": 44,
        "bg_img": "assets/cards_b3/20_left_hills.jpg",
        "left": {"img": "assets/cards_b3/20_left_hills.jpg", "name": "CARDAMOM", "val": "HILLS", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/20_center_gorge.jpg", "name": "THE GORGE", "val": "IDUKKU", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/20_right_kolumban.jpg", "name": "KOLUMBAN", "val": "1922", "val_color": "#00E5FF"},
        "stat1": "KURAVAN & KURATHI HILLS",
        "stat2": "1922 • KOLUMBAN & WILLOWS",
        "category": "GEO-HISTORY",
    },
    {
        "filename": "21_cherukunnu_chorundo_cover.png",
        "theme": "emerald",
        "top_left": "CHERUKUNNU • KANNUR",
        "top_right": "KASHI LEGEND",
        "kicker": "SREE ANNAPOORNESWARI TEMPLE",
        "title": "CHORUNDO?",
        "title_size": 106,
        "box": "ANNADANAM",
        "box_size": 80,
        "box_color": "amber",
        "ml_sub": "“ചോറുണ്ടോ?” — കണ്ണൂരിന്റെ കരുതലിന്റെ കഥ!",
        "ml_size": 39,
        "bg_img": "assets/cards_b3/21_right_pond.jpg",
        "left": {"img": "assets/cards_b3/21_left_annadanam.jpg", "name": "ANNADANAM", "val": "DAILY", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/21_center_temple.jpg", "name": "CHERUKUNNU", "val": "KANNUR", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/21_right_pond.jpg", "name": "TEMPLE POND", "val": "7 DAYS", "val_color": "#00E5FF"},
        "stat1": "MEDAM 1 • 7-DAY FESTIVAL",
        "stat2": "KASHI → CHERUKUNNU",
        "category": "HERITAGE",
    },
    {
        "filename": "22_parassinikadavu_cover.png",
        "theme": "crimson",
        "top_left": "VALAPATTANAM RIVER • KANNUR",
        "top_right": "20 KM FROM KANNUR",
        "kicker": "PARASSINIKADAVU MADAPPURA",
        "title": "MUTHAPPAN",
        "title_size": 102,
        "box": "DIRECT REPLY",
        "box_size": 76,
        "box_color": "amber",
        "ml_sub": "ഭക്തർ സങ്കടം പറയുമ്പോൾ മുത്തപ്പന്റെ മറുപടി!",
        "ml_size": 38,
        "bg_img": "assets/cards_b3/22_left_madappura.jpg",
        "left": {"img": "assets/cards_b3/22_left_madappura.jpg", "name": "MADAPPURA", "val": "RIVER", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/22_center_theyyam.jpg", "name": "MUTHAPPAN", "val": "DAILY", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/22_right_twoforms.jpg", "name": "2 FORMS", "val": "THEYYAM", "val_color": "#00E5FF"},
        "stat1": "OPEN TO ALL FAITHS",
        "stat2": "FREE FOOD & STAY • PRASADAM",
        "category": "CULTURE",
    },
    {
        "filename": "23_last_monsoon_cover.png",
        "theme": "emerald",
        "top_left": "KUTTANAD • MONSOON",
        "top_right": "SHORT FILM",
        "kicker": "ELEVEN MONSOONS • ONE UMBRELLA",
        "title": "THE LAST",
        "title_size": 106,
        "box": "MONSOON",
        "box_size": 84,
        "box_color": "amber",
        "ml_sub": "ചില മടക്കയാത്രകൾ വൈകരുത് — വിളിക്കൂ വീട്ടിലേക്ക്!",
        "ml_size": 36,
        "bg_img": "assets/cards_b3/23_left_paddy.jpg",
        "left": {"img": "assets/cards_b3/23_left_paddy.jpg", "name": "KUTTANAD", "val": "RAIN", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/23_center_umbrella.jpg", "name": "1 UMBRELLA", "val": "11 YRS", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/23_right_walk.jpg", "name": "WAITING", "val": "HOME", "val_color": "#00E5FF"},
        "stat1": "11 MONSOONS OF WAITING",
        "stat2": "DON'T WAIT FOR ANOTHER JUNE",
        "category": "SHORT FILM",
    },
    {
        "filename": "24_malabar_express_cover.png",
        "theme": "emerald",
        "top_left": "MANGALURU → SHORANUR",
        "top_right": "COACH S4",
        "kicker": "INDIAN RAILWAYS • WINDOW SEAT",
        "title": "MALABAR",
        "title_size": 112,
        "box": "EXPRESS",
        "box_size": 86,
        "box_color": "amber",
        "ml_sub": "എത്ര ദൂരം പോയാലും മനസ്സ് മടങ്ങുന്നത് നാട്ടിലേക്കാണ്!",
        "ml_size": 37,
        "bg_img": "assets/cards_b3/24_right_night.jpg",
        "left": {"img": "assets/cards_b3/24_left_ticket.jpg", "name": "TICKET", "val": "COACH S4", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/24_center_window.jpg", "name": "WINDOW SEAT", "val": "DAWN", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/24_right_night.jpg", "name": "NIGHT TRAIN", "val": "MONSOON", "val_color": "#00E5FF"},
        "stat1": "MANGALURU CNTL → SHORANUR",
        "stat2": "HOMEWARD BOUND",
        "category": "NOSTALGIA",
    },
    {
        "filename": "25_kasavu_elegance_cover.png",
        "theme": "emerald",
        "top_left": "KERALA • HANDLOOM",
        "top_right": "500 YEARS",
        "kicker": "ONE DRAPE • WHITE & GOLD",
        "title": "KASAVU",
        "title_size": 120,
        "box": "500 YRS OF STYLE",
        "box_size": 64,
        "box_color": "amber",
        "ml_sub": "കാലം മാറിയാലും മങ്ങാത്ത കേരളത്തിന്റെ തനിമ!",
        "ml_size": 38,
        "bg_img": "assets/cards_b3/25_left_jasmine.jpg",
        "left": {"img": "assets/cards_b3/25_left_jasmine.jpg", "name": "JASMINE", "val": "GOLD", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/25_center_saree.jpg", "name": "KASAVU SAREE", "val": "500 YRS", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/25_right_weaver.jpg", "name": "HANDLOOM", "val": "CRAFT", "val_color": "#00E5FF"},
        "stat1": "500 YEARS OF HERITAGE",
        "stat2": "CLASSIC × MODERN LOOK",
        "category": "CULTURE",
    },
    {
        "filename": "26_chaya_thattukada_cover.png",
        "theme": "emerald",
        "top_left": "KERALA NIGHT STORY",
        "top_right": "RAIN + CHAYA",
        "kicker": "NOT JUST STREET FOOD — IT'S HOME",
        "title": "CHAYA &",
        "title_size": 110,
        "box": "THATTUKADA",
        "box_size": 78,
        "box_color": "amber",
        "ml_sub": "മഴ വന്നാൽ ചായയും പഴംപൊരിയും നിർബന്ധമാണല്ലോ!",
        "ml_size": 37,
        "bg_img": "assets/cards_b3/26_center_stall.jpg",
        "left": {"img": "assets/cards_b3/26_left_glass.jpg", "name": "HOT CHAYA", "val": "RAIN", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/26_center_stall.jpg", "name": "THATTUKADA", "val": "NIGHT", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/26_right_vada.jpg", "name": "FRITTERS", "val": "CRISPY", "val_color": "#00E5FF"},
        "stat1": "KERALA NIGHT VIBE",
        "stat2": "CHAYA • PAZHAMPORI • VADA",
        "category": "SHORT STORY",
    },
    {
        "filename": "27_cheraman_masjid_cover.png",
        "theme": "emerald",
        "top_left": "KODUNGALLUR • MUZIRIS",
        "top_right": "ESTD. 629 A.D.",
        "kicker": "HERITAGE FILE 01 • KERALA",
        "title": "CHERAMAN",
        "title_size": 106,
        "box": "JUMA MASJID",
        "box_size": 78,
        "box_color": "amber",
        "ml_sub": "ഒരു രാജാവിന്റെ കഥ — കടലുകൾ കടന്ന ബന്ധങ്ങൾ!",
        "ml_size": 37,
        "bg_img": "assets/cards_b3/27_center_mosque.jpg",
        "left": {"img": "assets/cards_b3/27_left_lamp.jpg", "name": "OIL LAMP", "val": "KERALA", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/27_center_mosque.jpg", "name": "CHERAMAN", "val": "629 AD", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/27_right_plaque.jpg", "name": "INSCRIPTION", "val": "MUZIRIS", "val_color": "#00E5FF"},
        "stat1": "TRADITIONAL DATE: 629 A.D.",
        "stat2": "MUZIRIS • BENNY KURIAKOSE",
        "category": "HERITAGE FILE",
    },
    {
        "filename": "28_munnar_views_cover.png",
        "theme": "emerald",
        "top_left": "IDUKKI • WESTERN GHATS",
        "top_right": "TEA COUNTRY",
        "kicker": "MATTUPETTY • TOP STATION • ERAVIKULAM",
        "title": "MUNNAR",
        "title_size": 120,
        "box": "ROADS IN CLOUDS",
        "box_size": 68,
        "box_color": "amber",
        "ml_sub": "മൂടൽമഞ്ഞും തേയിലത്തോട്ടങ്ങളും — മൂന്നാറിന്റെ സൗന്ദര്യം!",
        "ml_size": 35,
        "bg_img": "assets/cards_b3/28_center_hills.jpg",
        "left": {"img": "assets/cards_b3/28_left_pickers.jpg", "name": "TEA ESTATES", "val": "GREEN", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/28_center_hills.jpg", "name": "MUNNAR HILLS", "val": "GHATS", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/28_right_harvest.jpg", "name": "HARVEST", "val": "MORNING", "val_color": "#00E5FF"},
        "stat1": "NILGIRI TAHR • ERAVIKULAM",
        "stat2": "MATTUPETTY • TOP STATION",
        "category": "TRAVEL",
    },
    {
        "filename": "29_guruvayur_temple_cover.png",
        "theme": "emerald",
        "top_left": "THRISSUR • KERALA",
        "top_right": "GURU + VAYU",
        "kicker": "BEFORE KERALA AWAKES",
        "title": "GURUVAYUR",
        "title_size": 102,
        "box": "SACRED ICON",
        "box_size": 78,
        "box_color": "amber",
        "ml_sub": "ഭക്തിയും പാരമ്പര്യവും — ഗുരുവായൂരിന്റെ പുലർകാലം!",
        "ml_size": 37,
        "bg_img": "assets/cards_b3/29_right_panorama.jpg",
        "left": {"img": "assets/cards_b3/29_left_roof.jpg", "name": "SANCTUM ROOF", "val": "GOLD", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/29_center_gopuram.jpg", "name": "GURUVAYUR", "val": "BHAKTI", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/29_right_panorama.jpg", "name": "NALAMBALAM", "val": "THRISSUR", "val_color": "#00E5FF"},
        "stat1": "GURU + VAYU TRADITION",
        "stat2": "SREE KRISHNA TEMPLE",
        "category": "HERITAGE",
    },
    {
        "filename": "30_vadakkumnathan_cover.png",
        "theme": "emerald",
        "top_left": "THEKKINKADU MAIDAN",
        "top_right": "THRISSUR HEART",
        "kicker": "PARASURAMA LEGEND • POORAM",
        "title": "VADAKKUM-",
        "title_size": 98,
        "box": "NATHAN",
        "box_size": 92,
        "box_color": "amber",
        "ml_sub": "തൃശ്ശൂരിന്റെ ചരിത്രവും പൂരത്തിന്റെ ആത്മാവും!",
        "ml_size": 38,
        "bg_img": "assets/cards_b3/30_left_day.jpg",
        "left": {"img": "assets/cards_b3/30_left_day.jpg", "name": "THEKKINKADU", "val": "MAIDAN", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/30_center_night.jpg", "name": "GOPURAM", "val": "THRISSUR", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/30_right_pillars.jpg", "name": "CARVED STONE", "val": "CRAFT", "val_color": "#00E5FF"},
        "stat1": "HEART OF THRISSUR POORAM",
        "stat2": "KERALA TIMBER ARCHITECTURE",
        "category": "HERITAGE",
    },
    {
        "filename": "31_theyyam_doc_cover.png",
        "theme": "crimson",
        "top_left": "NORTH MALABAR • KANNUR",
        "top_right": "LIVING TRADITION",
        "kicker": "STAND BEFORE A LIVING GOD",
        "title": "THEYYAM",
        "title_size": 116,
        "box": "SHORT DOC",
        "box_size": 80,
        "box_color": "red",
        "ml_sub": "നിറങ്ങൾക്കപ്പുറം ഒരു ജനതയുടെ വിശ്വാസവും ചരിത്രവും!",
        "ml_size": 36,
        "bg_img": "assets/cards_b3/31_left_courtyard.jpg",
        "left": {"img": "assets/cards_b3/31_left_courtyard.jpg", "name": "SACRED GROVE", "val": "KAVU", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/31_center_face.jpg", "name": "THEYYAM", "val": "MALABAR", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/31_right_makeup.jpg", "name": "FACE ART", "val": "PREP", "val_color": "#00E5FF"},
        "stat1": "NORTH MALABAR TRADITION",
        "stat2": "FAITH • MUSIC • COMMUNITY",
        "category": "DOCUMENTARY",
    },
    {
        "filename": "32_temples_of_kozhikode_cover.png",
        "theme": "emerald",
        "top_left": "CALICUT • KOZHIKODE",
        "top_right": "3 TEMPLES • 1 TRAIL",
        "kicker": "TALI • AZHAKODI • LOKANARKAVU",
        "title": "TEMPLES OF",
        "title_size": 94,
        "box": "KOZHIKODE",
        "box_size": 86,
        "box_color": "amber",
        "ml_sub": "കടലും രുചികളും മാത്രമല്ല — കോഴിക്കോടിന്റെ ചരിത്രം!",
        "ml_size": 36,
        "bg_img": "assets/cards_b3/32_left_tali.jpg",
        "left": {"img": "assets/cards_b3/32_left_tali.jpg", "name": "TALI TEMPLE", "val": "ZAMORIN", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/32_center_pillars.jpg", "name": "KOZHIKODE", "val": "3 SHRINES", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/32_right_mural.jpg", "name": "PATTATHANAM", "val": "SCHOLARS", "val_color": "#00E5FF"},
        "stat1": "TALI • AZHAKODI • LOKANARKAVU",
        "stat2": "REVATHI PATTATHANAM",
        "category": "HERITAGE",
    },
    {
        "filename": "33_kannur_emotion_cover.png",
        "theme": "crimson",
        "top_left": "KANNUR • MALABAR",
        "top_right": "LAND OF THEYYAM",
        "kicker": "NOT JUST A PLACE — AN EMOTION",
        "title": "THIS IS",
        "title_size": 106,
        "box": "KANNUR",
        "box_size": 96,
        "box_color": "amber",
        "ml_sub": "തീയും ചെണ്ടമേളവും കടൽക്കാറ്റും — ഇതാണ് കണ്ണൂർ!",
        "ml_size": 38,
        "bg_img": "assets/cards_b3/33_right_beach.jpg",
        "left": {"img": "assets/cards_b3/33_left_theyyam.jpg", "name": "THEYYAM", "val": "FIRE", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b3/33_center_fort.jpg", "name": "ST. ANGELO", "val": "500 YRS", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b3/33_right_beach.jpg", "name": "MUZHAPPILANGAD", "val": "DRIVE-IN", "val_color": "#00E5FF"},
        "stat1": "ASIA'S LONGEST DRIVE-IN BEACH",
        "stat2": "ST. ANGELO FORT • HANDLOOM",
        "category": "TRAVEL STORY",
    },
]


def build_and_render_b3() -> None:
    refine_b3_crops()
    html_dir = BATCH / "html"
    html_dir.mkdir(exist_ok=True)

    rendered = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge")
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)

        for cfg in COVERS_B3:
            canvas_bg = (
                "radial-gradient(circle at 50% 48%, rgba(2, 44, 34, 0.78) 0%, #0B0E14 70%)"
                if cfg["theme"] == "emerald"
                else "radial-gradient(circle at 50% 48%, rgba(217, 43, 43, 0.32) 0%, #0B0E14 70%)"
            )
            if cfg["box_color"] == "red":
                box_bg, box_fg = "#D92B2B", "#FFFFFF"
                box_shadow = "0 0 55px rgba(217, 43, 43, 0.55), 0 18px 44px rgba(0,0,0,0.55)"
            else:
                box_bg, box_fg = "#F2A51C", "#111111"
                box_shadow = "0 0 55px rgba(242, 165, 28, 0.52), 0 18px 44px rgba(0,0,0,0.55)"

            html = HTML_TEMPLATE.format(
                canvas_bg=canvas_bg,
                title_size=cfg["title_size"],
                box_bg=box_bg,
                box_fg=box_fg,
                box_size=cfg["box_size"],
                box_shadow=box_shadow,
                ml_size=cfg["ml_size"],
                bg_img="../" + cfg["bg_img"],
                top_left=cfg["top_left"],
                top_right=cfg["top_right"],
                kicker=cfg["kicker"],
                title=cfg["title"],
                box=cfg["box"],
                ml_sub=cfg["ml_sub"],
                l_img="../" + cfg["left"]["img"],
                l_name=cfg["left"]["name"],
                l_val=cfg["left"]["val"],
                l_val_color=cfg["left"]["val_color"],
                r_img="../" + cfg["right"]["img"],
                r_name=cfg["right"]["name"],
                r_val=cfg["right"]["val"],
                r_val_color=cfg["right"]["val_color"],
                c_img="../" + cfg["center"]["img"],
                c_name=cfg["center"]["name"],
                c_val=cfg["center"]["val"],
                c_val_color=cfg["center"]["val_color"],
                stat1=cfg["stat1"],
                stat2=cfg["stat2"],
                category=cfg["category"],
            )
            html_file = html_dir / (cfg["filename"].replace(".png", ".html"))
            html_file.write_text(html, encoding="utf-8")

            page.goto(html_file.as_uri(), wait_until="load")
            page.evaluate("() => document.fonts.ready")
            out_png = OUT / cfg["filename"]
            page.screenshot(path=str(out_png), type="png")
            rendered.append((cfg["filename"], out_png))
            print("Rendered:", out_png)

        browser.close()

    # Build 5x4 contact sheet with 3:4 IG profile grid crop box drawn in red
    cw, ch = 432, 768
    cols = 5
    rows = (len(rendered) + cols - 1) // cols
    sheet = Image.new("RGB", (cw * cols, ch * rows), (10, 12, 16))
    draw = ImageDraw.Draw(sheet)
    for idx, (_, pth) in enumerate(rendered):
        im = Image.open(pth).convert("RGB").resize((cw, ch), Image.Resampling.LANCZOS)
        ox = (idx % cols) * cw
        oy = (idx // cols) * ch
        sheet.paste(im, (ox, oy))
        draw.rectangle([ox + 2, oy + 96, ox + cw - 3, oy + 672], outline=(255, 59, 48), width=3)

    check_path = OUT / "covers_batch3_check.jpg"
    sheet.save(check_path, quality=92)
    print("Saved grid check:", check_path)


if __name__ == "__main__":
    build_and_render_b3()
