"""Cocoa powder on the faces of the Zia and of Ugo, for the test reel 29.

usage: python3 -I tools/cacao_volti.py <in.jpg> <out.jpg> [debug_dir]   (needs opencv-python-headless)
Coordinates are those of the 2048x3640 reference image. The head of each person is cut out with
GrabCut, so the powder stays on the person and not on the wall behind.
"""
import sys

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom

src, out = sys.argv[1], sys.argv[2]
dbg = sys.argv[3] if len(sys.argv) > 3 else None
rgb = np.asarray(Image.open(src).convert("RGB"))
im = rgb.astype(np.float32) / 255.0
H, W, _ = im.shape
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lum = im @ np.array([0.299, 0.587, 0.114], np.float32)


def noise(scale, seed):
    r = np.random.default_rng(seed)
    n = gaussian_filter(r.random((H // scale + 3, W // scale + 3)).astype(np.float32), 1.0)
    n = zoom(n, scale, order=1)[:H, :W]
    return (n - n.min()) / (n.max() - n.min() + 1e-6)


def d_ell(cx, cy, rx, ry):
    return np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def head_mask(box, fg_ells, pr_ells, outer):
    """GrabCut inside box: fg_ells surely the person, pr_ells probably, outside `outer` surely not."""
    x0, y0, x1, y1 = box
    crop = cv2.cvtColor(rgb[y0:y1, x0:x1], cv2.COLOR_RGB2BGR)
    m = np.full(crop.shape[:2], cv2.GC_BGD, np.uint8)
    sx, sy = xx[y0:y1, x0:x1], yy[y0:y1, x0:x1]
    inside = lambda e: (((sx - e[0]) / e[2]) ** 2 + ((sy - e[1]) / e[3]) ** 2) <= 1  # noqa: E731
    m[inside(outer)] = cv2.GC_PR_BGD
    for e in pr_ells:
        m[inside(e)] = cv2.GC_PR_FGD
    for e in fg_ells:
        m[inside(e)] = cv2.GC_FGD
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(crop, m, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    sel = ((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)).astype(np.float32)
    # keep the biggest piece, fill small holes
    n, lab, stats, _ = cv2.connectedComponentsWithStats(sel.astype(np.uint8), 8)
    if n > 1:
        k = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        sel = (lab == k).astype(np.float32)
    sel = cv2.morphologyEx(sel, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    full = np.zeros((H, W), np.float32)
    full[y0:y1, x0:x1] = gaussian_filter(sel, 1.5)
    return full


rng = np.random.default_rng(29)
grain = rng.random((H, W)).astype(np.float32)
n_mid = noise(10, 2)
n_low = noise(48, 1)

# ---------- the Zia ----------
zia_person = head_mask(
    (1380, 640, 2048, 1560),
    fg_ells=[(1758, 1150, 120, 170), (1755, 900, 150, 70)],
    pr_ells=[(1755, 1080, 270, 360), (1765, 1400, 150, 110)],
    outer=(1755, 1100, 330, 470),
)
d = np.minimum.reduce([d_ell(1758, 1140, 200, 250), d_ell(1755, 960, 280, 210), d_ell(1765, 1390, 170, 120) * 1.15])
zia_cov = smooth(0.0, 0.25, 1.0 - d + 0.35 * (n_mid - 0.5) + 0.12 * (grain - 0.5))
zia_cov *= zia_person * (0.86 + 0.14 * n_low)

# ---------- Ugo ----------
ugo_person = head_mask(
    (0, 600, 640, 1330),
    fg_ells=[(300, 1000, 120, 170), (290, 820, 120, 60)],
    pr_ells=[(295, 960, 230, 320)],
    outer=(300, 980, 300, 380),
)
d = np.minimum(d_ell(300, 1010, 190, 245), d_ell(290, 830, 215, 125))
ugo_cov = smooth(0.0, 0.25, 1.0 - d + 0.35 * (n_mid - 0.5) + 0.12 * (grain - 0.5))
side = np.clip(0.86 + (xx - 120) / 1400, 0.86, 1.0)  # the sneeze comes from the right
ugo_cov *= ugo_person * side * (0.9 + 0.1 * n_low)

cov = np.maximum(zia_cov, ugo_cov)

# eyes and teeth stay lighter: the comic «white eyes in a brown face»
sat = im.max(axis=2) - im.min(axis=2)
bright = smooth(0.62, 0.82, gaussian_filter(lum, 0.8)) * (1 - smooth(0.12, 0.25, sat))
for cx, cy, rx, ry in ((1660, 1080, 60, 34), (1810, 1072, 60, 34), (1758, 1203, 62, 20),
                       (265, 962, 50, 26), (392, 960, 50, 26)):
    cov *= 1 - 0.85 * bright * (d_ell(cx, cy, rx, ry) < 1)

# specks of powder on the dark clothes near the faces
specks = gaussian_filter((grain > 0.988).astype(np.float32), 1.4) * 8
dark = 1 - smooth(0.18, 0.32, lum)
zone = np.maximum(smooth(0, 0.3, 1 - d_ell(260, 1330, 300, 230)) * (xx < 430),
                  smooth(0, 0.3, 1 - d_ell(1760, 1430, 260, 160)))
cov = np.maximum(cov, np.clip(specks, 0, 1) * zone * dark * 0.8)

cov = gaussian_filter(cov, 0.8)

# ---------- the powder: matte brown, flat light, grainy ----------
shade = np.clip(0.35 + 0.8 * (gaussian_filter(lum, 3.0) - 0.35), 0.12, 1.0)
dark_c = np.array([0.23, 0.135, 0.085], np.float32)
light_c = np.array([0.58, 0.39, 0.26], np.float32)
powder = dark_c + (light_c - dark_c) * shade[..., None]
tex = 0.84 + 0.30 * gaussian_filter(rng.random((H, W)).astype(np.float32), 0.6) + 0.10 * (n_mid - 0.5)
powder *= tex[..., None]
dots = gaussian_filter((rng.random((H, W)) > 0.993).astype(np.float32), 0.7) * 3
powder += 0.10 * np.clip(dots, 0, 1)[..., None]  # a few lighter grains
powder = np.clip(powder, 0, 1)

a = (0.94 * cov)[..., None]
res = im * (1 - a) + powder * a
Image.fromarray((np.clip(res, 0, 1) * 255 + 0.5).astype(np.uint8)).save(out, quality=93)
if dbg:
    Image.fromarray((cov * 255).astype(np.uint8)).save(f"{dbg}/cov.png")
print("ok", out)
