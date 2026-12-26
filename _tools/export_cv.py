"""Export the two CVs from a locally served copy of the site."""
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlparse

import pymupdf
from playwright.sync_api import sync_playwright

SITE = Path(__file__).resolve().parents[1]


def render(browser, base, lang):
    page = browser.new_page(viewport={"width": 1320, "height": 860})
    page.goto(f"{base}/cv/?lang={lang}", wait_until="networkidle")
    page.emulate_media(media="print")
    page.evaluate("document.fonts.ready")
    assert page.locator("html").get_attribute("lang") == lang
    assert page.locator(".citation").count() > 0
    page.evaluate("""() => {
      const root = new URL(document.querySelector('link[rel=canonical]').href).origin;
      for (const a of document.links) {
        if (a.origin === location.origin) a.href = root + a.pathname + a.search + a.hash;
      }
    }""")
    raw = page.pdf(format="A4", print_background=True, prefer_css_page_size=True,
                   tagged=True, outline=True)
    page.close()
    with pymupdf.open(stream=raw, filetype="pdf") as pdf:
        title = "郭少翔 · 学术简历" if lang == "zh" else "Shaoxiang Guo · Curriculum vitae"
        pdf.set_metadata({"author":"Shaoxiang Guo", "title":title, "subject":"Zhejiang University"})
        for sheet in pdf:
            for link in sheet.get_links():
                target = urlparse(link.get("uri", ""))
                if target.scheme == "file" or target.hostname in {"localhost", "127.0.0.1"}:
                    raise ValueError("Local link found in CV")
        print(lang, len(pdf), "pages")
        return pdf.tobytes(garbage=4, deflate=True)


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--port", type=int, default=4000)
    parser.add_argument("--browser", help="Optional path to Chromium or Edge")
    parser.add_argument("--out", type=Path, default=SITE / "files")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.browser, headless=True)
        exports = {lang: render(browser, f"http://127.0.0.1:{args.port}", lang)
                   for lang in ["en", "zh"]}
        browser.close()
    args.out.mkdir(parents=True, exist_ok=True)
    for lang, data in exports.items():
        (args.out / f"Shaoxiang-Guo-CV-{lang.upper()}.pdf").write_bytes(data)
