import argparse
import os
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
SPRITES = os.path.join(ROOT, "public", "sprites")
BG_DIR = os.path.join(ROOT, "public", "bg")
DBG = ROOT / "out" / "asset_debug"

SKIN_RGB = (206, 213, 222, 255)
INK_RGB = (15, 16, 20, 255)


def chroma_key_green(src_path: str, dst_path: str) -> Image.Image:
    bgr = cv2.imread(src_path)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    b, g, r = cv2.split(bgr.astype(np.float32))
    g_excess = g - np.maximum(r, b)
    alpha = np.clip((42.0 - g_excess) / 28.0, 0.0, 1.0)
    green_hsv = (hsv[:, :, 0] >= 35) & (hsv[:, :, 0] <= 90) & (hsv[:, :, 1] > 90) & (hsv[:, :, 2] > 70)
    alpha[green_hsv & (g_excess > 38)] = 0.0
    alpha_u8 = cv2.GaussianBlur((alpha * 255).astype(np.uint8), (3, 3), 0.6)
    fringe = alpha_u8 < 245
    g_despill = np.where(fringe, np.minimum(g, np.maximum(r, b) + 6.0), g)
    rgba = cv2.merge([
        np.clip(r, 0, 255).astype(np.uint8),
        np.clip(g_despill, 0, 255).astype(np.uint8),
        np.clip(b, 0, 255).astype(np.uint8),
        alpha_u8,
    ])
    im = Image.fromarray(rgba, "RGBA")
    im.save(dst_path)
    return im


def sample_skin_color(im: Image.Image, box=(575, 345, 645, 385)) -> tuple[int, int, int, int]:
    crop = np.array(im.crop(box))
    med = np.median(crop.reshape(-1, 4), axis=0).astype(int)
    return (int(med[0]), int(med[1]), int(med[2]), 255)


def build_mouth_sprites(base_think: Image.Image):
    skin = sample_skin_color(base_think, box=(575, 365, 640, 395))
    # Original horizontal mouth line is at y=409..414; chin crease is at y=428..434
    for variant in ("closed", "mid", "open"):
        ov = Image.new("RGBA", base_think.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        # Mask only the mouth line area (above chin shadow)
        d.ellipse([574, 397, 646, 425], fill=skin)
        if variant == "closed":
            d.line([(582, 411), (636, 410)], fill=INK_RGB, width=4)
        elif variant == "mid":
            d.ellipse([586, 401, 634, 423], fill=(28, 22, 26, 255), outline=INK_RGB, width=3)
            d.rectangle([596, 404, 624, 409], fill=(244, 246, 250, 255))
        else:
            d.ellipse([582, 398, 638, 427], fill=(24, 18, 22, 255), outline=INK_RGB, width=3)
            d.rectangle([592, 401, 628, 408], fill=(246, 248, 252, 255))
            d.ellipse([596, 416, 624, 425], fill=(168, 76, 84, 255))
        ov.save(os.path.join(SPRITES, f"mouth_{variant}.png"))


def draw_bloodshot_eyes(d: ImageDraw.ImageDraw, wide=True):
    # Replace eyes at left (530..582, 256..292) and right (632..694, 256..292)
    h_pad = 4 if wide else 0
    for (cx, cy, rx) in [(556, 274, 24), (664, 273, 25)]:
        ry = 14 + h_pad
        # Skin cover over original drooping lids
        d.ellipse([cx - rx - 8, cy - ry - 12, cx + rx + 8, cy + ry + 10], fill=(198, 206, 216, 255))
        # Eye bags underneath
        d.arc([cx - rx, cy + 4, cx + rx, cy + ry + 12], 10, 170, fill=(95, 106, 120, 220), width=3)
        # Bloodshot sclera
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(250, 248, 248, 255), outline=INK_RGB, width=4)
        # Red veins
        d.line([(cx - rx + 4, cy - 2), (cx - 10, cy + 1)], fill=(225, 48, 48, 255), width=2)
        d.line([(cx - rx + 6, cy + 5), (cx - 12, cy + 3)], fill=(225, 48, 48, 255), width=2)
        d.line([(cx + rx - 4, cy - 3), (cx + 11, cy)], fill=(225, 48, 48, 255), width=2)
        # Small startled pupil
        d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=INK_RGB)
        d.ellipse([cx - 3, cy - 4, cx - 1, cy - 2], fill=(255, 255, 255, 255))


def build_derived_poses(base_think: Image.Image):
    # 1. Startled (bloodshot wide eyes + cold screen glow cast on face, NO floating phone)
    startled = base_think.copy()
    d = ImageDraw.Draw(startled)
    draw_bloodshot_eyes(d, wide=True)
    d.line([(526, 242), (576, 232)], fill=INK_RGB, width=6)
    d.line([(638, 232), (694, 242)], fill=INK_RGB, width=6)
    startled.save(os.path.join(SPRITES, "pose_startled.png"))

    # 2. Crying / Panicked (bloodshot eyes + comic blue tear streams)
    crying = base_think.copy()
    d = ImageDraw.Draw(crying)
    draw_bloodshot_eyes(d, wide=True)
    d.line([(526, 248), (578, 236)], fill=INK_RGB, width=6)
    d.line([(640, 236), (694, 248)], fill=INK_RGB, width=6)
    for (tx, ty) in [(545, 288), (674, 287)]:
        pts = [(tx - 6, ty), (tx - 11, ty + 62), (tx - 4, ty + 88), (tx + 5, ty + 76), (tx + 7, ty)]
        d.polygon(pts, fill=(96, 165, 250, 235), outline=INK_RGB)
        d.line([(tx - 1, ty + 14), (tx - 3, ty + 64)], fill=(219, 234, 254, 230), width=3)
    crying.save(os.path.join(SPRITES, "pose_crying.png"))

    # 3. Zoomer / Dev colleague variant (glasses + cleaner textured hair tuft)
    dev = base_think.copy()
    d = ImageDraw.Draw(dev)
    hair_pts = [
        (540, 168), (546, 124), (574, 96), (618, 86), (664, 86), (710, 98),
        (752, 128), (776, 184), (754, 174), (722, 148), (660, 134), (596, 138), (558, 152)
    ]
    d.polygon(hair_pts, fill=(32, 30, 36, 255), outline=INK_RGB)
    d.line([(585, 112), (660, 102)], fill=(65, 62, 72, 220), width=3)
    d.line([(610, 122), (700, 118)], fill=(65, 62, 72, 220), width=3)
    d.rounded_rectangle([518, 250, 594, 298], radius=8, outline=INK_RGB, width=6)
    d.rounded_rectangle([626, 250, 704, 298], radius=8, outline=INK_RGB, width=6)
    d.line([(594, 271), (626, 271)], fill=INK_RGB, width=6)
    d.line([(704, 270), (748, 258)], fill=INK_RGB, width=5)
    dev.save(os.path.join(SPRITES, "pose_zoomer_dev.png"))


def build_textured_backgrounds():
    w, h = 1280, 720
    rng = np.random.default_rng(123)

    # 1. bg_bedroom.png: Moody 3AM dark bedroom with pillow depth, blind moonlight streaks & bokeh
    bed = Image.new("RGB", (w, h), (8, 11, 20))
    d = ImageDraw.Draw(bed)
    # Wall gradient / moonlight streaks
    d.polygon([(0, 0), (580, 0), (420, 460), (0, 460)], fill=(15, 23, 42))
    for i in range(6):
        y0 = 40 + i * 52
        d.polygon([(40, y0), (420, y0 + 25), (390, y0 + 48), (20, y0 + 20)], fill=(30, 58, 108))
    # Rumpled pillows & dark bed sheets
    d.rounded_rectangle([-60, 420, 880, 780], radius=120, fill=(22, 27, 40))
    d.ellipse([120, 390, 620, 620], fill=(34, 41, 58))
    # Nightstand silhouette + soft cyan phone bounce light on right
    d.rectangle([880, 480, 1300, 740], fill=(12, 15, 22))
    d.ellipse([900, 410, 1200, 560], fill=(28, 72, 115))
    bed = bed.filter(ImageFilter.GaussianBlur(radius=28))
    # Add fine photographic film grain + radial vignette
    arr = np.array(bed).astype(np.float32)
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - w * 0.45) / (w * 0.65)) ** 2 + ((yy - h * 0.48) / (h * 0.65)) ** 2)
    vignette = np.clip(1.05 - 0.58 * (dist ** 1.7), 0.18, 1.0)[..., None]
    grain = rng.normal(0, 3.2, (h, w, 1))
    arr = np.clip(arr * vignette + grain, 0, 255).astype(np.uint8)
    Image.fromarray(arr).save(os.path.join(BG_DIR, "bg_bedroom.png"))

    # 2. bg_desk.png: Moody late-night desk with sleek diagonal RGB LED neon strip + monitor glow
    desk = Image.new("RGB", (w, h), (7, 8, 14))
    d = ImageDraw.Draw(desk)
    # Blurred wall shelf / poster frames
    d.rectangle([95, 55, 295, 225], fill=(16, 20, 32))
    d.rectangle([950, 65, 1185, 260], fill=(22, 16, 34))
    # Subtle diagonal purple/pink LED strip like Pouria's gamer desk + cool cyan monitor wash
    d.line([(760, 340), (1260, 120)], fill=(155, 36, 165), width=18)
    d.line([(760, 340), (1260, 120)], fill=(235, 140, 255), width=5)
    d.ellipse([20, 140, 480, 560], fill=(18, 58, 106))
    # Dark wood desk surface + matte monitor bezel on left
    d.polygon([(0, 540), (1280, 510), (1280, 720), (0, 720)], fill=(36, 24, 18))
    d.polygon([(20, 210), (310, 185), (340, 520), (40, 550)], fill=(14, 18, 28))
    d.ellipse([160, 460, 520, 610], fill=(26, 86, 138))
    desk = desk.filter(ImageFilter.GaussianBlur(radius=20))
    arr = np.array(desk).astype(np.float32)
    vignette = np.clip(1.05 - 0.62 * (dist ** 1.65), 0.14, 1.0)[..., None]
    grain = rng.normal(0, 3.2, (h, w, 1))
    arr = np.clip(arr * vignette + grain, 0, 255).astype(np.uint8)
    Image.fromarray(arr).save(os.path.join(BG_DIR, "bg_desk.png"))


def build_portraits(alex_path: Path):
    # Grayscale editorial corporate portrait for Alex (He Hacked His Own Company idiom)
    alex = Image.open(alex_path).convert("L").convert("RGB")
    alex = ImageEnhance.Contrast(alex).enhance(1.15)
    alex.save(os.path.join(SPRITES, "portrait_alex_bw.png"))

    # Crop centered headshots of our illustrated engineer & Dev for Meet tiles
    think = Image.open(os.path.join(SPRITES, "pose_thinking.png"))
    dev = Image.open(os.path.join(SPRITES, "pose_zoomer_dev.png"))
    crop_box = (290, 45, 960, 715)
    think.crop(crop_box).resize((600, 600), Image.Resampling.LANCZOS).save(os.path.join(SPRITES, "portrait_you_cutout.png"))
    dev.crop(crop_box).resize((600, 600), Image.Resampling.LANCZOS).save(os.path.join(SPRITES, "portrait_dev_cutout.png"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build the prototype sprite and background assets.")
    parser.add_argument("--sleeping", type=Path, required=True, help="Green-screen sleeping pose image.")
    parser.add_argument("--thinking", type=Path, required=True, help="Green-screen thinking pose image.")
    parser.add_argument("--alex", type=Path, required=True, help="Source portrait for Alex.")
    args = parser.parse_args()
    for source in (args.sleeping, args.thinking, args.alex):
        if not source.is_file():
            parser.error(f"Image does not exist: {source}")

    os.makedirs(SPRITES, exist_ok=True)
    os.makedirs(BG_DIR, exist_ok=True)
    DBG.mkdir(parents=True, exist_ok=True)
    sleep_im = chroma_key_green(
        str(args.sleeping),
        os.path.join(SPRITES, "pose_sleeping.png"),
    )
    think_im = chroma_key_green(
        str(args.thinking),
        os.path.join(SPRITES, "pose_thinking.png"),
    )
    build_mouth_sprites(think_im)
    build_derived_poses(think_im)
    build_textured_backgrounds()
    build_portraits(args.alex)

    # Build a 2x2 verification composite to inspect visually
    bg_bed = Image.open(os.path.join(BG_DIR, "bg_bedroom.png")).convert("RGBA")
    bg_desk = Image.open(os.path.join(BG_DIR, "bg_desk.png")).convert("RGBA")
    startled = Image.open(os.path.join(SPRITES, "pose_startled.png")).resize((1280, 720))
    crying = Image.open(os.path.join(SPRITES, "pose_crying.png")).resize((1280, 720))
    m_open = Image.open(os.path.join(SPRITES, "mouth_open.png")).resize((1280, 720))
    sleep_r = sleep_im.resize((1280, 720))
    dev_r = Image.open(os.path.join(SPRITES, "pose_zoomer_dev.png")).resize((1280, 720))

    p1 = Image.alpha_composite(bg_bed, sleep_r)
    p2 = Image.alpha_composite(bg_bed, startled)
    p3 = Image.alpha_composite(Image.alpha_composite(bg_desk, crying), m_open)
    p4 = Image.alpha_composite(bg_desk, dev_r)

    sheet = Image.new("RGB", (1280, 720))
    sheet.paste(p1.convert("RGB").resize((640, 360)), (0, 0))
    sheet.paste(p2.convert("RGB").resize((640, 360)), (640, 0))
    sheet.paste(p3.convert("RGB").resize((640, 360)), (0, 360))
    sheet.paste(p4.convert("RGB").resize((640, 360)), (640, 360))
    sheet.save(DBG / "verify_composites.jpg", quality=92)
    print("Built all sprites, mouths, backgrounds, and verify_composites.jpg")
