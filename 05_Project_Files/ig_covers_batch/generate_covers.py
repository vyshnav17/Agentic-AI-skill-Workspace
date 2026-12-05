"""Generate 8 Khalifa/Bigg Boss style 9:16 cover posters for @keralainframe Reels."""
import json
import pathlib
import subprocess
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
BATCH = pathlib.Path(__file__).resolve().parent
FRAMES = BATCH / "assets" / "frames"
CARDS = BATCH / "assets" / "cards"
OUT = ROOT / "04_Exports" / "Covers"
OUT.mkdir(parents=True, exist_ok=True)
CARDS.mkdir(parents=True, exist_ok=True)


def extract_and_refine_crops() -> None:
    """Fix the 5 tight crops and extract 2 extra crisp frames from reels."""
    extra = [
        ("DgITiQ0T7Rv", "trail", 43.5),
        ("DgP2Gi8TxFN", "tea_harvest", 99.5),
    ]
    for rid, tag, ts in extra:
        vid = ROOT / "research" / "reels" / rid / "video.mp4"
        dst = FRAMES / f"{rid}_{tag}.png"
        if not dst.exists():
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-ss", str(ts), "-i", str(vid), "-frames:v", "1", str(dst)],
                check=True,
            )

    def crop_pct(src_path: pathlib.Path, dst_name: str, x0: float, y0: float, x1: float, y1: float) -> None:
        im = Image.open(src_path).convert("RGB")
        w, h = im.size
        im.crop((int(w * x0), int(h * y0), int(w * x1), int(h * y1))).save(CARDS / f"{dst_name}.jpg", quality=94)

    # Tighten crops so zero stray frame text or watermarks appear inside cards
    crop_pct(FRAMES / "DgITiQ0T7Rv_coast.png", "02_bg_coast", 0.0, 0.14, 1.0, 0.60)
    crop_pct(FRAMES / "DgITiQ0T7Rv_trail.png", "02_right_ridge", 0.14, 0.25, 0.86, 0.56)
    crop_pct(FRAMES / "Dft41vnTuHO_parassini.png", "03_center_parassini", 0.0, 0.28, 1.0, 0.71)
    crop_pct(FRAMES / "Dft41vnTuHO_raja.png", "03_left_raja", 0.0, 0.30, 1.0, 0.70)
    crop_pct(FRAMES / "Dft41vnTuHO_kottiyoor.png", "03_right_kottiyoor", 0.0, 0.27, 1.0, 0.70)
    crop_pct(FRAMES / "DgP2Gi8TxFN_map.png", "04_left_map", 0.05, 0.20, 0.95, 0.56)
    crop_pct(FRAMES / "DgP2Gi8TxFN_top_view.png", "04_right_topstation", 0.14, 0.21, 0.85, 0.365)
    crop_pct(FRAMES / "DgP2Gi8TxFN_tea_harvest.png", "04_tea_harvest", 0.14, 0.24, 0.85, 0.42)
    crop_pct(FRAMES / "DgK_fQ1Tp4o_kumki.png", "05_right_kumki", 0.06, 0.24, 0.82, 0.60)
    crop_pct(FRAMES / "DgKc-q2TZsr_paddy.png", "07_right_paddy", 0.0, 0.36, 1.0, 0.72)


COVERS = [
    {
        "filename": "01_chakkakomban_arikomban_cover.png",
        "reel_id": "DgMadxBT-OD",
        "theme": "emerald",
        "top_left": "CHINNAKANAL • IDUKKI",
        "top_right": "APR 29, 2023",
        "kicker": "WILD TUSKER LEGACY",
        "title": "CHAKKAKOMBAN",
        "title_size": 92,
        "box": "× ARIKOMBAN",
        "box_size": 76,
        "box_color": "amber",
        "ml_sub": "ഈ മണ്ണ് ഞങ്ങളുടേതും — സ്വന്തം മണ്ണ്!",
        "ml_size": 42,
        "bg_img": "assets/cards/01_bg_truck.jpg",
        "left": {"img": "assets/cards/01_left_chakka.jpg", "name": "CHAKKAKOMBAN", "val": "IDUKKI", "val_color": "#FFB800"},
        "center": {"img": "assets/cards/01_center_eye.jpg", "name": "SWANTHAM MANNU", "val": "2 TUSKERS", "val_color": "#30D158"},
        "right": {"img": "assets/cards/01_right_ari.jpg", "name": "ARIKOMBAN", "val": "2023", "val_color": "#00E5FF"},
        "stat1": "CHINNAKANAL FOREST",
        "stat2": "29 APR 2023 • ARIKOMBAN",
        "category": "WILDLIFE STORY",
    },
    {
        "filename": "02_ranipuram_peak_cover.png",
        "reel_id": "DgITiQ0T7Rv",
        "theme": "emerald",
        "top_left": "KASARAGOD • WESTERN GHATS",
        "top_right": "750 M ELEVATION",
        "kicker": "KANHANGAD → MADATHUMALA",
        "title": "RANIPURAM",
        "title_size": 112,
        "box": "45 KM TO CLOUDS",
        "box_size": 68,
        "box_color": "amber",
        "ml_sub": "ഒരേ ദിവസം കടലും മലനിരകളും!",
        "ml_size": 44,
        "bg_img": "assets/cards/02_bg_coast.jpg",
        "left": {"img": "assets/cards/02_left_gate.jpg", "name": "PANATHADY", "val": "ENTRY", "val_color": "#FFB800"},
        "center": {"img": "assets/cards/02_center_summit.jpg", "name": "RANIPURAM PEAK", "val": "750 M", "val_color": "#30D158"},
        "right": {"img": "assets/cards/02_right_ridge.jpg", "name": "SHOLA TRAIL", "val": "2.5 KM", "val_color": "#00E5FF"},
        "stat1": "45 KM FROM KANHANGAD",
        "stat2": "5 KM ROUND TREK",
        "category": "GEO-DOCUMENTARY",
    },
    {
        "filename": "03_temples_of_kannur_cover.png",
        "reel_id": "Dft41vnTuHO",
        "theme": "emerald",
        "top_left": "NORTH MALABAR • KANNUR",
        "top_right": "4 SACRED SHRINES",
        "kicker": "LIVING HISTORY & THEYYAM",
        "title": "TEMPLES OF",
        "title_size": 94,
        "box": "KANNUR",
        "box_size": 96,
        "box_color": "amber",
        "ml_sub": "തെയ്യവും ചരിത്രവും ഒന്നിക്കുന്ന ക്ഷേത്രങ്ങൾ!",
        "ml_size": 40,
        "bg_img": "assets/cards/03_bg_madayi.jpg",
        "left": {"img": "assets/cards/03_left_raja.jpg", "name": "RAJARAJESHWARA", "val": "SHIVA", "val_color": "#FFB800"},
        "center": {"img": "assets/cards/03_center_parassini.jpg", "name": "PARASSINIKADAVU", "val": "THEYYAM", "val_color": "#30D158"},
        "right": {"img": "assets/cards/03_right_kottiyoor.jpg", "name": "KOTTIYOOR", "val": "28 DAYS", "val_color": "#00E5FF"},
        "stat1": "4 ICONIC TEMPLES",
        "stat2": "MADAYI KAVU • KOTTIYOOR",
        "category": "HERITAGE",
    },
    {
        "filename": "04_munnar_lost_railway_cover.png",
        "reel_id": "DgP2Gi8TxFN",
        "theme": "emerald",
        "top_left": "KUNDALA VALLEY RAILWAY",
        "top_right": "DESTROYED 1924",
        "kicker": "CAN YOU CATCH A TRAIN TO MUNNAR?",
        "title": "MUNNAR",
        "title_size": 118,
        "box": "LOST RAILWAY",
        "box_size": 76,
        "box_color": "amber",
        "ml_sub": "1924-ലെ പ്രളയത്തിൽ മറഞ്ഞ റെയിൽപാത!",
        "ml_size": 40,
        "bg_img": "assets/cards/04_left_map.jpg",
        "left": {"img": "assets/cards/04_left_map.jpg", "name": "TOP STATION", "val": "ROUTE", "val_color": "#FFB800"},
        "center": {"img": "assets/cards/04_center_railway.jpg", "name": "BLAIRGOWRIE HALT", "val": "PRE-1924", "val_color": "#30D158"},
        "right": {"img": "assets/cards/04_right_topstation.jpg", "name": "2025 VISITORS", "val": "30.18L", "val_color": "#00E5FF"},
        "stat1": "30,18,598 VISITORS (2025)",
        "stat2": "1924 GREAT FLOOD",
        "category": "GEO-HISTORY",
    },
    {
        "filename": "05_chakkakomban_collar_cover.png",
        "reel_id": "DgK_fQ1Tp4o",
        "theme": "crimson",
        "top_left": "CHINNAKANAL • IDUKKI",
        "top_right": "25 NOV 2026",
        "kicker": "FOREST DEPT MISSION",
        "title": "CHAKKAKOMBAN",
        "title_size": 90,
        "box": "RADIO COLLAR",
        "box_size": 76,
        "box_color": "red",
        "ml_sub": "വനം വകുപ്പ് രംഗത്ത് — ലക്ഷ്യം റേഡിയോ കോളർ!",
        "ml_size": 39,
        "bg_img": "assets/cards/05_left_mist.jpg",
        "left": {"img": "assets/cards/05_left_mist.jpg", "name": "CHINNAKANAL", "val": "MIST", "val_color": "#FFB800"},
        "center": {"img": "assets/cards/05_center_hill.jpg", "name": "CHAKKAKOMBAN", "val": "25 NOV", "val_color": "#30D158"},
        "right": {"img": "assets/cards/05_right_kumki.jpg", "name": "KUMKI TEAM", "val": "TRACK", "val_color": "#00E5FF"},
        "stat1": "IDUKKI • CHINNAKANAL",
        "stat2": "TARGET: RADIO COLLAR",
        "category": "FIELD REPORT",
    },
    {
        "filename": "06_kaliyatta_mahotsavam_cover.png",
        "reel_id": "DgUQyLazers",
        "theme": "crimson",
        "top_left": "CHERUKUNNU • KANNUR",
        "top_right": "NOV 30 – DEC 1, 2026",
        "kicker": "PAYYAN VALAPPU THARAVADU",
        "title": "KALIYATTA",
        "title_size": 106,
        "box": "MAHOTSAVAM",
        "box_size": 78,
        "box_color": "amber",
        "ml_sub": "തീയും തോറ്റവും വിശ്വാസവും ഒന്നാകുന്ന രാവ്!",
        "ml_size": 40,
        "bg_img": "assets/cards/06_bg_chenda.jpg",
        "left": {"img": "assets/cards/06_left_kulavan.jpg", "name": "KULAVAN", "val": "6:00 AM", "val_color": "#FFB800"},
        "center": {"img": "assets/cards/06_center_kelan.jpg", "name": "KANDANAR KELAN", "val": "4:00 AM", "val_color": "#30D158"},
        "right": {"img": "assets/cards/06_right_gulikan.jpg", "name": "GULIKAN", "val": "7:00 AM", "val_color": "#00E5FF"},
        "stat1": "OTHAYAMMADAM • KANNUR",
        "stat2": "DEC 1 • 4AM / 6AM / 7AM",
        "category": "DOCUMENTARY",
    },
    {
        "filename": "07_alappuzha_backwaters_cover.png",
        "reel_id": "DgKc-q2TZsr",
        "theme": "emerald",
        "top_left": "VEMBANAD LAKE • ~100 KM",
        "top_right": "4 STOPS • 1 DAY",
        "kicker": "ALLEPPEY → KUMARAKOM → KUTTANAD",
        "title": "NO ROADS",
        "title_size": 112,
        "box": "ONLY WATER",
        "box_size": 80,
        "box_color": "amber",
        "ml_sub": "റോഡില്ല, ട്രാഫിക്കില്ല... കായൽക്കാറ്റ് മാത്രം!",
        "ml_size": 41,
        "bg_img": "assets/cards/07_bg_bridge.jpg",
        "left": {"img": "assets/cards/07_left_boat.jpg", "name": "VEMBANAD", "val": "~100 KM", "val_color": "#FFB800"},
        "center": {"img": "assets/cards/07_center_houseboat.jpg", "name": "BACKWATERS", "val": "4 STOPS", "val_color": "#30D158"},
        "right": {"img": "assets/cards/07_right_paddy.jpg", "name": "KUTTANAD", "val": "-2M SEA", "val_color": "#00E5FF"},
        "stat1": "~100 KM VEMBANAD LAKE",
        "stat2": "2M BELOW SEA LEVEL",
        "category": "TRAVEL MAP",
    },
    {
        "filename": "08_ochira_kali_cover.png",
        "reel_id": "DgRr0khzI7O",
        "theme": "emerald",
        "top_left": "OCHIRA • KOLLAM",
        "top_right": "MIDHUNAM DAY 1 & 2",
        "kicker": "PARABRAHMA TEMPLE • OPEN-AIR",
        "title": "OCHIRA KALI",
        "title_size": 102,
        "box": "NO IDOL TEMPLE",
        "box_size": 74,
        "box_color": "amber",
        "ml_sub": "കേരളത്തിൽ ഇതുപോലൊരു ഉത്സവം വേറെ എവിടെ?",
        "ml_size": 39,
        "bg_img": "assets/cards/08_center_battle.jpg",
        "left": {"img": "assets/cards/08_left_temple.jpg", "name": "PARABRAHMA", "val": "NO IDOL", "val_color": "#FFB800"},
        "center": {"img": "assets/cards/08_center_battle.jpg", "name": "PADANILAM", "val": "DAY 1-2", "val_color": "#30D158"},
        "right": {"img": "assets/cards/08_right_kettukala.jpg", "name": "KETTUKALA", "val": "28 ONAM", "val_color": "#00E5FF"},
        "stat1": "NO SANCTUM • NO IDOL",
        "stat2": "ONATTUKARA • 28TH ONAM",
        "category": "HERITAGE",
    },
]


HTML_TEMPLATE = """<!doctype html>
<html lang="ml">
  <head>
    <meta charset="UTF-8" />
    <style>
      @font-face {{ font-family: 'Montserrat'; src: url('../../khalifa_boxoffice_reel/assets/fonts/Montserrat.ttf') format('truetype'); font-weight: 100 900; }}
      @font-face {{ font-family: 'Manjari'; src: url('../../khalifa_boxoffice_reel/assets/fonts/Manjari-Bold.ttf') format('truetype'); font-weight: 700; }}
      @font-face {{ font-family: 'NotoMal'; src: url('../../khalifa_boxoffice_reel/assets/fonts/NotoSansMalayalam-ExtraBold.ttf') format('truetype'); font-weight: 800; }}
      @font-face {{ font-family: 'JetBrainsMono'; src: url('../../khalifa_boxoffice_reel/assets/fonts/JetBrainsMono.ttf') format('truetype'); font-weight: 100 800; }}

      * {{ box-sizing: border-box; margin: 0; padding: 0; }}
      html, body {{
        width: 1080px;
        height: 1920px;
        overflow: hidden;
        background: #0B0E14;
        font-family: 'Montserrat', 'NotoMal', sans-serif;
        color: #FFFFFF;
      }}
      .canvas {{
        width: 1080px;
        height: 1920px;
        position: relative;
        overflow: hidden;
        background: {canvas_bg};
      }}
      .bg-photo {{
        position: absolute;
        inset: 0;
        width: 1080px;
        height: 1920px;
        object-fit: cover;
        opacity: 0.13;
        filter: saturate(0.35) contrast(1.25);
      }}
      .grid {{
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(rgba(255, 184, 0, 0.055) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255, 184, 0, 0.055) 1px, transparent 1px);
        background-size: 62px 62px;
      }}
      .vignette {{
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(11,14,20,0.88) 0%, rgba(11,14,20,0.16) 46%, rgba(11,14,20,0.94) 100%);
      }}

      /* Top telemetry (outside 3:4 grid crop for Reels fullscreen) */
      .top-bar {{
        position: absolute;
        top: 118px;
        left: 72px;
        width: 936px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-family: 'JetBrainsMono', monospace;
        font-size: 23px;
        font-weight: 700;
        color: #B0B7C3;
        letter-spacing: 0.07em;
      }}
      .rec-pill {{
        display: inline-flex;
        align-items: center;
        gap: 10px;
        background: rgba(255, 59, 48, 0.16);
        border: 1.5px solid #FF3B30;
        border-radius: 999px;
        padding: 8px 18px;
        color: #FFFFFF;
      }}
      .rec-dot {{
        width: 11px;
        height: 11px;
        border-radius: 50%;
        background: #FF3B30;
        box-shadow: 0 0 12px #FF3B30;
      }}

      /* 3:4 Grid-Safe Hero Headline Block (Y: 268 - 640) */
      .title-block {{
        position: absolute;
        top: 268px;
        left: 44px;
        width: 992px;
        text-align: center;
        z-index: 5;
      }}
      .kicker {{
        display: inline-block;
        background: #FFB800;
        color: #0B0E14;
        font-family: 'JetBrainsMono', monospace;
        font-size: 24px;
        font-weight: 800;
        letter-spacing: 0.10em;
        padding: 7px 22px;
        border-radius: 8px;
        margin-bottom: 14px;
      }}
      .main-title {{
        font-size: {title_size}px;
        font-weight: 900;
        line-height: 0.98;
        letter-spacing: -0.01em;
        color: #FFFFFF;
        text-shadow: 0 10px 36px rgba(0, 0, 0, 0.9);
      }}
      .box-wrap {{
        margin-top: 12px;
        display: flex;
        justify-content: center;
      }}
      .punch-box {{
        display: inline-block;
        background: {box_bg};
        color: {box_fg};
        border-radius: 22px;
        padding: 10px 36px 12px;
        font-size: {box_size}px;
        font-weight: 900;
        line-height: 1.02;
        white-space: nowrap;
        box-shadow: {box_shadow};
      }}
      .sub-ml {{
        margin-top: 16px;
        font-family: 'Manjari', 'NotoMal', sans-serif;
        font-size: {ml_size}px;
        font-weight: 700;
        color: #FFB800;
        text-shadow: 0 4px 18px rgba(0, 0, 0, 0.95);
      }}

      /* 3-Card Stage (Y: 660 - 1190, safely inside 3:4 grid crop) */
      .cards-stage {{
        position: absolute;
        top: 660px;
        left: 40px;
        width: 1000px;
        height: 525px;
        z-index: 4;
      }}
      .card {{
        position: absolute;
        background: #0B0E14;
        border: 3px solid #FFFFFF;
        border-radius: 16px;
        box-shadow: 0 24px 54px rgba(0, 0, 0, 0.88);
        overflow: hidden;
      }}
      .card img {{
        width: 100%;
        object-fit: cover;
        object-position: center;
        display: block;
      }}
      .card-cap {{
        padding: 10px 11px;
        background: #161922;
        font-family: 'JetBrainsMono', monospace;
        font-size: 16.5px;
        font-weight: 800;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
      }}
      .card-left {{
        top: 66px;
        left: 10px;
        width: 282px;
        transform: rotate(-3.5deg);
        z-index: 1;
      }}
      .card-left img {{ height: 312px; }}

      .card-right {{
        top: 66px;
        right: 10px;
        width: 282px;
        transform: rotate(3.5deg);
        z-index: 1;
      }}
      .card-right img {{ height: 312px; }}

      .card-center {{
        top: 8px;
        left: 312px;
        width: 376px;
        border: 4px solid #F2A51C;
        box-shadow: 0 28px 64px rgba(0, 0, 0, 0.95), 0 0 44px rgba(242, 165, 28, 0.30);
        z-index: 3;
      }}
      .card-center img {{ height: 416px; }}

      /* Stat Chips Row */
      .stats-row {{
        position: absolute;
        top: 1222px;
        left: 50px;
        width: 980px;
        display: flex;
        justify-content: center;
        gap: 18px;
        z-index: 5;
      }}
      .stat-chip {{
        background: rgba(15, 20, 25, 0.92);
        border: 1.8px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        padding: 13px 22px;
        font-family: 'JetBrainsMono', monospace;
        font-size: 24px;
        font-weight: 800;
        white-space: nowrap;
      }}

      /* Brand Footer inside 3:4 crop (Y: 1345..1510) */
      .brand-footer {{
        position: absolute;
        top: 1345px;
        left: 90px;
        width: 900px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 22px;
        background: rgba(2, 44, 34, 0.78);
        border: 2px solid rgba(250, 204, 72, 0.72);
        border-radius: 20px;
        padding: 16px 32px;
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.72);
        z-index: 5;
      }}
      .brand-dp {{
        width: 92px;
        height: 92px;
        border-radius: 20px;
        border: 2px solid #FACC48;
        object-fit: cover;
      }}
      .brand-text {{
        display: flex;
        flex-direction: column;
        gap: 4px;
      }}
      .brand-title {{
        font-size: 33px;
        font-weight: 900;
        letter-spacing: 0.06em;
        color: #FFFFFF;
      }}
      .brand-sub {{
        font-family: 'JetBrainsMono', monospace;
        font-size: 23px;
        font-weight: 700;
        color: #FACC48;
      }}

      .bottom-tag {{
        position: absolute;
        top: 1730px;
        left: 90px;
        width: 900px;
        text-align: center;
        font-family: 'JetBrainsMono', monospace;
        font-size: 23px;
        letter-spacing: 0.14em;
        color: rgba(255, 255, 255, 0.45);
      }}
    </style>
  </head>
  <body>
    <div class="canvas">
      <img class="bg-photo" src="{bg_img}" alt="" />
      <div class="grid"></div>
      <div class="vignette"></div>

      <div class="top-bar">
        <div class="rec-pill"><div class="rec-dot"></div><span>{top_left}</span></div>
        <span>{top_right}</span>
      </div>

      <div class="title-block">
        <div class="kicker">{kicker}</div>
        <div class="main-title">{title}</div>
        <div class="box-wrap"><div class="punch-box">{box}</div></div>
        <div class="sub-ml">{ml_sub}</div>
      </div>

      <div class="cards-stage">
        <div class="card card-left">
          <img src="{l_img}" alt="" />
          <div class="card-cap"><span>{l_name}</span><span style="color:{l_val_color};">{l_val}</span></div>
        </div>

        <div class="card card-right">
          <img src="{r_img}" alt="" />
          <div class="card-cap"><span>{r_name}</span><span style="color:{r_val_color};">{r_val}</span></div>
        </div>

        <div class="card card-center">
          <img src="{c_img}" alt="" />
          <div class="card-cap" style="padding:13px 16px; font-size:22px;">
            <span style="color:#FFB800;">{c_name}</span>
            <span style="color:{c_val_color};">{c_val}</span>
          </div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-chip" style="border-color:#30D158; color:#30D158;">{stat1}</div>
        <div class="stat-chip" style="border-color:#00E5FF; color:#00E5FF;">{stat2}</div>
      </div>

      <div class="brand-footer">
        <img class="brand-dp" src="../../../03_Graphics_Assets/Logos/insta_dp.png" alt="Kerala In Frames" />
        <div class="brand-text">
          <div class="brand-title">KERALA IN FRAMES</div>
          <div class="brand-sub">@keralainframe • {category}</div>
        </div>
      </div>

      <div class="bottom-tag">SWIPE UP TO WATCH FULL STORY</div>
    </div>
  </body>
</html>
"""


def build_and_render() -> None:
    extract_and_refine_crops()
    html_dir = BATCH / "html"
    html_dir.mkdir(exist_ok=True)

    rendered_paths = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge")
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)

        for cfg in COVERS:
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
            rendered_paths.append((cfg["filename"], out_png))
            print("Rendered:", out_png)

        browser.close()

    # Build 4x2 contact sheet with 3:4 IG profile grid crop box drawn in red (Y: 240..1680)
    cw, ch = 540, 960
    sheet = Image.new("RGB", (cw * 4, ch * 2), (10, 12, 16))
    draw = ImageDraw.Draw(sheet)
    for idx, (_, pth) in enumerate(rendered_paths):
        im = Image.open(pth).convert("RGB").resize((cw, ch), Image.Resampling.LANCZOS)
        ox = (idx % 4) * cw
        oy = (idx // 4) * ch
        sheet.paste(im, (ox, oy))
        # Red 3:4 profile grid crop box (1080x1440 centered -> y=240..1680 -> scaled y=120..840)
        draw.rectangle([ox + 2, oy + 120, ox + cw - 3, oy + 840], outline=(255, 59, 48), width=3)

    check_path = OUT / "covers_batch_check.jpg"
    sheet.save(check_path, quality=92)
    print("Saved grid check:", check_path)


if __name__ == "__main__":
    build_and_render()
