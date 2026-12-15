import os
import struct
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'public'))

NAVY_TOP = (17, 35, 63)
NAVY_BOT = (6, 13, 26)
EM_TOP = (52, 211, 153)
TEAL_BOT = (13, 148, 136)
GOLD_TOP = (243, 205, 115)
GOLD_BOT = (185, 138, 38)
GOLD_DK = (150, 108, 24)
GOLD_LINE = (232, 182, 76)
INK = (10, 22, 40)

BARS = [(114, 320), (218, 260), (322, 195)]
BAR_W = 76
BAR_BASE = 410
BAR_R = 16
COIN = (360.0, 128.0)

SVG = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-label="Idle Clicker">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11233f"/><stop offset="1" stop-color="#060d1a"/></linearGradient>
<linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#0d9488"/></linearGradient>
<linearGradient id="coin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3cd73"/><stop offset="1" stop-color="#b98a26"/></linearGradient>
</defs>
<rect width="512" height="512" rx="112" fill="url(#bg)"/>
<rect x="114" y="320" width="76" height="90" rx="16" fill="url(#bar)"/>
<rect x="218" y="260" width="76" height="150" rx="16" fill="url(#bar)"/>
<rect x="322" y="195" width="76" height="215" rx="16" fill="url(#bar)"/>
<rect x="98" y="420" width="316" height="8" rx="4" fill="#e8b64c"/>
<circle cx="360" cy="128" r="50" fill="url(#coin)"/>
<circle cx="360" cy="128" r="37" fill="none" stroke="#966c18" stroke-width="6"/>
<path d="M343 142 L360 122 L377 142" fill="none" stroke="#0a1628" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
'''


def mix(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)


def in_rr(x, y, x0, y0, x1, y1, r):
    if x < x0 or x > x1 or y < y0 or y > y1:
        return False
    cx = min(max(x, x0 + r), x1 - r)
    cy = min(max(y, y0 + r), y1 - r)
    dx = x - cx
    dy = y - cy
    return dx * dx + dy * dy <= r * r


def seg_d2(px, py, ax, ay, bx, by):
    vx = bx - ax
    vy = by - ay
    t = ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy)
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    dx = px - (ax + t * vx)
    dy = py - (ay + t * vy)
    return dx * dx + dy * dy


def shade(u, v, rounded, s):
    if rounded and not in_rr(u, v, 0, 0, 512, 512, 112):
        return (0, 0, 0, 0)
    c = mix(NAVY_TOP, NAVY_BOT, v / 512.0)
    x = 256 + (u - 256) / s
    y = 256 + (v - 256) / s
    for (x0, top) in BARS:
        if in_rr(x, y, x0, top, x0 + BAR_W, BAR_BASE, BAR_R):
            c = mix(EM_TOP, TEAL_BOT, (y - top) / float(BAR_BASE - top))
            return (c[0], c[1], c[2], 1)
    if in_rr(x, y, 98, 420, 414, 428, 4):
        return (GOLD_LINE[0], GOLD_LINE[1], GOLD_LINE[2], 1)
    dx = x - COIN[0]
    dy = y - COIN[1]
    d2 = dx * dx + dy * dy
    if d2 <= 2500:
        c = mix(GOLD_TOP, GOLD_BOT, (y - 78) / 100.0)
        if 1156 <= d2 <= 1600:
            c = GOLD_DK
        elif seg_d2(x, y, 343, 142, 360, 122) <= 20.25 or seg_d2(x, y, 360, 122, 377, 142) <= 20.25:
            c = INK
    return (c[0], c[1], c[2], 1)


def render(size, aa, rounded, s):
    rows = []
    n = aa * aa
    step = 512.0 / (size * aa)
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            r = g = b = a = 0.0
            for sy in range(aa):
                v = (py * aa + sy + 0.5) * step
                for sx in range(aa):
                    u = (px * aa + sx + 0.5) * step
                    c = shade(u, v, rounded, s)
                    if c[3]:
                        r += c[0]
                        g += c[1]
                        b += c[2]
                        a += 1
            if a:
                row += bytes((int(r / a + 0.5), int(g / a + 0.5), int(b / a + 0.5), int(255 * a / n + 0.5)))
            else:
                row += b'\x00\x00\x00\x00'
        rows.append(bytes(row))
    return rows


def write_png(path, size, rows):
    def chunk(tag, data):
        body = tag + data
        return struct.pack('>I', len(data)) + body + struct.pack('>I', zlib.crc32(body) & 0xffffffff)
    raw = b''.join(rows)
    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(raw, 9))
    png += chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)


TARGETS = [
    ('icon-512.png', 512, 2, True, 1.0),
    ('maskable-512.png', 512, 2, False, 0.8),
    ('icon-192.png', 192, 3, True, 1.0),
    ('apple-touch-icon.png', 180, 3, False, 0.9),
    ('favicon-32.png', 32, 4, True, 1.0),
    ('favicon-16.png', 16, 4, True, 1.0),
]


def main():
    if not os.path.isdir(OUT):
        os.makedirs(OUT)
    for name in ('favicon.svg', 'icon.svg'):
        with open(os.path.join(OUT, name), 'w') as f:
            f.write(SVG)
        print('wrote ' + name)
    for (name, size, aa, rounded, s) in TARGETS:
        print('rendering ' + name + ' ...')
        write_png(os.path.join(OUT, name), size, render(size, aa, rounded, s))
    print('')
    print('Verification:')
    missing = 0
    for name in ['favicon.svg', 'icon.svg'] + [t[0] for t in TARGETS]:
        p = os.path.join(OUT, name)
        if os.path.isfile(p) and os.path.getsize(p) > 0:
            print('  OK       ' + name + ' (' + str(os.path.getsize(p)) + ' bytes)')
        else:
            missing += 1
            print('  MISSING  ' + name)
    print('All icon files present.' if missing == 0 else str(missing) + ' file(s) missing.')


main()
