import json, os, io, sqlite3, contextlib
tmp = os.environ.get("TMPDIR", "/tmp")
bad = 0
for c in json.load(open(f"{tmp}/cp_py.json")):
    if c.get("ts"):
        continue
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            exec(c["sol"] + "\n\n" + c["tests"], {"__name__": "__main__"})
        if c.get("out") is not None and buf.getvalue().strip() != c["out"]:
            raise AssertionError("output " + repr(buf.getvalue()))
    except Exception as e:
        bad += 1
        print("FAIL py", c["id"], e)
for c in json.load(open(f"{tmp}/cp_sql.json")):
    db = sqlite3.connect(":memory:")
    db.executescript(c["setup"])
    rows = [list(r) for r in db.execute(c["sol"]).fetchall()]
    if rows != c["expect"]:
        bad += 1
        print("FAIL sql", c["id"], rows)
print("python/sql failures:", bad)

# icons
from PIL import Image, ImageDraw, ImageFont
os.makedirs("icons", exist_ok=True)
def icon(size, pad, name):
    im = Image.new("RGB", (size, size), "#131f24")
    d = ImageDraw.Draw(im)
    r = size - 2 * pad
    d.rounded_rectangle([pad, pad, pad + r, pad + r], radius=r // 5, fill="#58cc02")
    try:
        f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", int(r * 0.42))
    except Exception:
        f = ImageFont.load_default()
    d.text((size / 2, size / 2), "</>", font=f, fill="white", anchor="mm")
    im.save(f"icons/{name}")
icon(192, 0, "icon-192.png"); icon(512, 0, "icon-512.png"); icon(512, 70, "maskable-512.png"); icon(180, 0, "apple-touch-icon.png")
print("icons ok")
