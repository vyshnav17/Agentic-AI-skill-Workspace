"""Generate Batch 2 (8 Khalifa/Bigg Boss style 9:16 cover posters) for @keralainframe Reels."""
import pathlib
import subprocess
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

from generate_covers import HTML_TEMPLATE

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
BATCH = pathlib.Path(__file__).resolve().parent
FRAMES = BATCH / "assets" / "frames_b2"
CARDS = BATCH / "assets" / "cards_b2"
OUT = ROOT / "04_Exports" / "Covers"
OUT.mkdir(parents=True, exist_ok=True)


def refine_b2_crops() -> None:
    extra = [
        ("DgKv3NTTHnt", "peak_real", 9.5),
        ("DgAQWBKT7e_", "kolkali_center", 20.5),
        ("DgAQWBKT7e_", "duff_clean", 61.5),
        ("Df1pMy7TAzx", "full_costume", 82.5),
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

    crop_pct("DgKv3NTTHnt_peak_real.png", "09_center_peak", 0.0, 0.22, 1.0, 0.65)
    crop_pct("DgAQWBKT7e__kolkali_center.png", "10_left_kolkali", 0.0, 0.16, 1.0, 0.64)
    crop_pct("DgAQWBKT7e__duff_clean.png", "10_center_duff", 0.0, 0.25, 1.0, 0.62)
    crop_pct("Df1pMy7TAzx_full_costume.png", "13_left_crown", 0.0, 0.14, 1.0, 0.68)
    crop_pct("Dfzyzmuzh3P_towers.png", "14_center_towers", 0.0, 0.22, 1.0, 0.66)
    crop_pct("Dfzyzmuzh3P_bible.png", "14_right_bible", 0.0, 0.24, 1.0, 0.66)
    crop_pct("Dfy3Wn8TTJp_leap.png", "15_right_leap", 0.0, 0.275, 1.0, 0.62)
    crop_pct("DfywYS5T4m8_wings.png", "16_center_wings", 0.0, 0.34, 1.0, 0.64)
    crop_pct("DfywYS5T4m8_hill.png", "16_left_hill", 0.0, 0.365, 1.0, 0.565)
    crop_pct("DfywYS5T4m8_painting.png", "16_right_painting", 0.0, 0.23, 1.0, 0.66)


COVERS_B2 = [
    {
        "filename": "09_paithalmala_cover.png",
        "theme": "emerald",
        "top_left": "KANNUR • WESTERN GHATS",
        "top_right": "1,372 M ELEVATION",
        "kicker": "KANNUR → TALIPARAMBA → KUDIYANMALA",
        "title": "PAITHALMALA",
        "title_size": 94,
        "box": "1,372 M PEAK",
        "box_size": 78,
        "box_color": "amber",
        "ml_sub": "രാവിലെ ബസ് കയറിയാൽ മലമുകളിൽ നിന്ന് കാണാം!",
        "ml_size": 38,
        "bg_img": "assets/cards_b2/09_bg_map.jpg",
        "left": {"img": "assets/cards_b2/09_left_bus.jpg", "name": "KSRTC BUS", "val": "FREE*", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b2/09_center_peak.jpg", "name": "PAITHALMALA", "val": "1,372 M", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b2/09_right_grass.jpg", "name": "GRASS TRAIL", "val": "2-3 HRS", "val_color": "#00E5FF"},
        "stat1": "BEST VIEW: JAN – FEB",
        "stat2": "KUDIYANMALA • POTTANPLAVU",
        "category": "GEO-DOCUMENTARY",
    },
    {
        "filename": "10_duffmuttu_kolkali_cover.png",
        "theme": "emerald",
        "top_left": "NORTH MALABAR • FOLKLORE",
        "top_right": "2 LIVING RHYTHMS",
        "kicker": "MAPPILA & MALABAR HERITAGE",
        "title": "DUFFMUTTU",
        "title_size": 102,
        "box": "× KOLKALI",
        "box_size": 84,
        "box_color": "amber",
        "ml_sub": "ഒരു താളം കേട്ടാൽ കാലുകൾ അറിയാതെ ചലിക്കില്ലേ?",
        "ml_size": 38,
        "bg_img": "assets/cards_b2/10_right_kolkali.jpg",
        "left": {"img": "assets/cards_b2/10_left_kolkali.jpg", "name": "KOLKALI", "val": "STICKS", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b2/10_center_duff.jpg", "name": "DUFFMUTTU", "val": "MALABAR", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b2/10_right_kolkali.jpg", "name": "FOLK STAGE", "val": "LIVE BEAT", "val_color": "#00E5FF"},
        "stat1": "CLACK OF KOLKALI STICKS",
        "stat2": "THUNDER OF THE DUFF",
        "category": "CULTURE",
    },
    {
        "filename": "11_amma_eating_last_cover.png",
        "theme": "emerald",
        "top_left": "KERALA STORY",
        "top_right": "SUNDAY KITCHEN",
        "kicker": "EVERYONE'S FAVOURITE, EXCEPT HERS",
        "title": "AMMA",
        "title_size": 116,
        "box": "EATING LAST",
        "box_size": 78,
        "box_color": "amber",
        "ml_sub": "“അമ്മ കഴിച്ചോ?” എന്ന് നമ്മൾ എത്ര തവണ ചോദിച്ചു?",
        "ml_size": 37,
        "bg_img": "assets/cards_b2/11_center_curry.jpg",
        "left": {"img": "assets/cards_b2/11_left_grinding.jpg", "name": "AMMIKALLU", "val": "SPICES", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b2/11_center_curry.jpg", "name": "SUNDAY CURRY", "val": "KITCHEN", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b2/11_right_alone.jpg", "name": "ALONE AT TABLE", "val": "LAST", "val_color": "#00E5FF"},
        "stat1": "SAVING HER A SEAT",
        "stat2": "NEXT SUNDAY WITH AMMA",
        "category": "SHORT STORY",
    },
    {
        "filename": "12_pravasi_parcel_cover.png",
        "theme": "emerald",
        "top_left": "DUBAI → KOCHI • 3,400 KM",
        "top_right": "27 KG PARCEL",
        "kicker": "11 HOURS IN THE AIR • 15 HR SHIFT",
        "title": "PRAVASI PARCEL",
        "title_size": 86,
        "box": "2:14 AM VOICE NOTE",
        "box_size": 64,
        "box_color": "amber",
        "ml_sub": "27 കിലോ. 3,400 കിമി. ഒരു വോയ്സ് നോട്ട്!",
        "ml_size": 40,
        "bg_img": "assets/cards_b2/12_bg_box.jpg",
        "left": {"img": "assets/cards_b2/12_left_worlds.jpg", "name": "7:30 PM", "val": "2 WORLDS", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b2/12_center_map.jpg", "name": "DUBAI → KOCHI", "val": "3,400 KM", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b2/12_right_voicenote.jpg", "name": "2:14 AM NOTE", "val": "AMMA", "val_color": "#00E5FF"},
        "stat1": "27 KG • 3,400 KM FLIGHT",
        "stat2": "15 HR GULF SHIFT",
        "category": "HUMAN STORY",
    },
    {
        "filename": "13_kathakali_cover.png",
        "theme": "crimson",
        "top_left": "KERALA • LIVING ART",
        "top_right": "17TH CENTURY",
        "kicker": "BEFORE YOU HEAR A SINGLE WORD",
        "title": "KATHAKALI",
        "title_size": 108,
        "box": "VISUAL LANGUAGE",
        "box_size": 68,
        "box_color": "amber",
        "ml_sub": "കണ്ണുകളുടെ ഭാഷയിൽ നൂറ്റാണ്ടുകളുടെ കഥ!",
        "ml_size": 40,
        "bg_img": "assets/cards_b2/13_left_crown.jpg",
        "left": {"img": "assets/cards_b2/13_left_crown.jpg", "name": "COSTUME", "val": "KIREEDAM", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b2/13_center_pacha.jpg", "name": "PACHA • CHUTTI", "val": "HERO", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b2/13_right_maddalam.jpg", "name": "MADDALAM", "val": "DRUMS", "val_color": "#00E5FF"},
        "stat1": "17TH CENTURY ROOTS",
        "stat2": "HOURS OF CHUTTI PREP",
        "category": "LIVING ART",
    },
    {
        "filename": "14_puthenpally_cover.png",
        "theme": "emerald",
        "top_left": "THRISSUR • KERALA",
        "top_right": "1814 → 1940 → 1992",
        "kicker": "BASILICA OF OUR LADY OF DOLOURS",
        "title": "PUTHENPALLY",
        "title_size": 94,
        "box": "260 FT TOWER",
        "box_size": 78,
        "box_color": "amber",
        "ml_sub": "‘പുത്തൻപള്ളി’ — തൃശ്ശൂരിന്റെ ആകാശത്തോളം ഉയരുന്ന കഥ!",
        "ml_size": 35,
        "bg_img": "assets/cards_b2/14_bg_aerial.jpg",
        "left": {"img": "assets/cards_b2/14_left_altar.jpg", "name": "GOTHIC ALTAR", "val": "1935", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b2/14_center_towers.jpg", "name": "PUTHENPALLY", "val": "11 YRS", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b2/14_right_bible.jpg", "name": "BIBLE TOWER", "val": "260 FT", "val_color": "#00E5FF"},
        "stat1": "CONSECRATED 1940",
        "stat2": "MINOR BASILICA 1992",
        "category": "ARCHITECTURE",
    },
    {
        "filename": "15_kalaripayattu_cover.png",
        "theme": "crimson",
        "top_left": "KERALA • MARTIAL ART",
        "top_right": "NORTH MALABAR",
        "kicker": "NOT A RIBBON — A STEEL SWORD",
        "title": "KALARIPAYATTU",
        "title_size": 86,
        "box": "THE URUMI BLADE",
        "box_size": 68,
        "box_color": "red",
        "ml_sub": "ചുവടുകളും ആയുധങ്ങളും ജീവിക്കുന്ന പൈതൃകം!",
        "ml_size": 38,
        "bg_img": "assets/cards_b2/15_left_urumi.jpg",
        "left": {"img": "assets/cards_b2/15_left_urumi.jpg", "name": "URUMI", "val": "STEEL", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b2/15_center_coastal.jpg", "name": "KALARIPAYATTU", "val": "KERALA", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b2/15_right_leap.jpg", "name": "SWORD & SHIELD", "val": "LEAP", "val_color": "#00E5FF"},
        "stat1": "AROMAL • UNNIYARCHA",
        "stat2": "FLEXIBLE STEEL URUMI",
        "category": "MARTIAL HERITAGE",
    },
    {
        "filename": "16_jatayu_para_cover.png",
        "theme": "emerald",
        "top_left": "CHADAYAMANGALAM • KOLLAM",
        "top_right": "RAJIV ANCHAL",
        "kicker": "WORLD'S LARGEST BIRD SCULPTURE",
        "title": "JATAYU PARA",
        "title_size": 98,
        "box": "200 × 150 × 70 FT",
        "box_size": 68,
        "box_color": "amber",
        "ml_sub": "കേരളത്തിന്റെ വീരരക്ഷകൻ — ജടായുപ്പാറയുടെ കഥ!",
        "ml_size": 38,
        "bg_img": "assets/cards_b2/16_left_hill.jpg",
        "left": {"img": "assets/cards_b2/16_left_hill.jpg", "name": "KOLLAM HILL", "val": "SITE", "val_color": "#FFB800"},
        "center": {"img": "assets/cards_b2/16_center_wings.jpg", "name": "JATAYU PARA", "val": "200 FT", "val_color": "#30D158"},
        "right": {"img": "assets/cards_b2/16_right_painting.jpg", "name": "RAMAYANA", "val": "STORY", "val_color": "#00E5FF"},
        "stat1": "200 FT L × 150 FT W × 70 FT H",
        "stat2": "CHADAYAMANGALAM • KOLLAM",
        "category": "LANDMARK",
    },
]


def build_and_render_b2() -> None:
    refine_b2_crops()
    html_dir = BATCH / "html"
    html_dir.mkdir(exist_ok=True)

    rendered = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge")
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)

        for cfg in COVERS_B2:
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

    cw, ch = 540, 960
    sheet = Image.new("RGB", (cw * 4, ch * 2), (10, 12, 16))
    draw = ImageDraw.Draw(sheet)
    for idx, (_, pth) in enumerate(rendered):
        im = Image.open(pth).convert("RGB").resize((cw, ch), Image.Resampling.LANCZOS)
        ox = (idx % 4) * cw
        oy = (idx // 4) * ch
        sheet.paste(im, (ox, oy))
        draw.rectangle([ox + 2, oy + 120, ox + cw - 3, oy + 840], outline=(255, 59, 48), width=3)

    check_path = OUT / "covers_batch2_check.jpg"
    sheet.save(check_path, quality=92)
    print("Saved grid check:", check_path)


if __name__ == "__main__":
    build_and_render_b2()
