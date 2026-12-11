#!/usr/bin/env python3
"""APK yuklash havolasi uchun QR kod yaratadi.

O'rnatish:  python3 -m pip install 'qrcode[pil]'
Ishlatish:  python3 tools/generate_qr.py --url 'https://.../Savodhon-flutter.apk' \
               --out images/savodhon-flutter-qr.png
"""

import argparse
from pathlib import Path

try:
    import qrcode
    from PIL import Image
    from qrcode.constants import ERROR_CORRECT_H
except ImportError:
    raise SystemExit("Avval: python3 -m pip install 'qrcode[pil]'")

APK_URL = ("https://github.com/xolerc/Savodhon/releases/download/v4.1/"
           "Savodhon-flutter.apk")


def main():
    p = argparse.ArgumentParser(description="APK havolasi uchun QR kod")
    p.add_argument("--url", default=APK_URL, help="QR kodlanadigan havola")
    p.add_argument("--out", default="images/savodhon-flutter-qr.png")
    p.add_argument("--size", type=int, default=640, help="rasm tomoni (px)")
    args = p.parse_args()

    qr = qrcode.QRCode(
        version=None,
        error_correction=ERROR_CORRECT_H,
        box_size=10,
        border=4,
    )
    qr.add_data(args.url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0b1020", back_color="#ffffff").get_image()

    modules = qr.modules_count + 2 * qr.border
    box = max(1, args.size // modules)
    img = img.resize((modules * box, modules * box), Image.Resampling.NEAREST)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out)
    print(f"QR yaratildi: {out} ({img.size[0]}x{img.size[1]}) -> {args.url}")


if __name__ == "__main__":
    main()
