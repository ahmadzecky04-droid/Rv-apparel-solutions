#!/usr/bin/env python3
"""Dependency-free quality checks for the R&V static website."""
from html.parser import HTMLParser
from pathlib import Path
import re
import json
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
PAGES = [
    "index.html",
    "privacy.html",
    "panduan-brief-produksi-denim.html",
]
REQUIRED = {
    "index.html": [
        "R&V Apparel Solutions",
        'id="transparansi"',
        'id="faq"',
        'id="rfq"',
        "https://docs.google.com/forms/d/e/1FAIpQLSdsyHodgWAiEUAOvjLkg7LbJ9suEEnVo3Vw2l2MuENN2wisWA/viewform",
        "Buka formulir RFQ &amp; kirim brief",
        "Google Forms",
        "Google Sheets internal",
        "Bandung Raya",
        "panduan-brief-produksi-denim.html",
        "privacy.html",
        "PIC operasional: Ahmad Zecky",
        "raghibelhaudhi@gmail.com",
        "mailto:raghibelhaudhi@gmail.com",
        "Email R&amp;V ↗",
    ],
    "privacy.html": [
        "Kebijakan Privasi",
        "Formulir RFQ publik R&amp;V menggunakan Google Forms.",
        "Google Sheets internal R&amp;V",
        "notifikasi permintaan baru melalui Gmail",
        "@rvapparelsolutions",
        "raghibelhaudhi@gmail.com",
    ],
    "panduan-brief-produksi-denim.html": [
        "Panduan Brief Produksi",
        "melakukan pembayaran",
        "workshop mitra",
        "Siapkan brief produksi Anda",
    ],
}

class PageInspector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.duplicates = set()
        self.anchor_refs = []
        self.local_pages = []
        self.title_seen = False
        self.in_title = False
        self.title_text = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        element_id = attrs.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicates.add(element_id)
            self.ids.add(element_id)
        href = attrs.get("href", "")
        if href.startswith("#") and len(href) > 1:
            self.anchor_refs.append(href[1:])
        elif href and not re.match(r"^(https?:|mailto:|tel:|data:|javascript:)", href):
            path = href.split("#", 1)[0].split("?", 1)[0]
            if path.endswith(".html"):
                self.local_pages.append(path.lstrip("./"))
        if tag.lower() == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag.lower() == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title_text.append(data)

def fail(message):
    print("FAIL:", message)
    return False

def main():
    ok = True
    inspectors = {}
    contents = {}
    for name in PAGES:
        path = ROOT / name
        if not path.is_file():
            ok = fail(f"missing page: {name}") and ok
            continue
        content = path.read_text(encoding="utf-8")
        contents[name] = content
        for needle in REQUIRED[name]:
            if needle not in content:
                ok = fail(f"{name} is missing required content: {needle}") and ok
        inspector = PageInspector()
        inspector.feed(content)
        inspector.close()
        inspectors[name] = inspector
        if not "".join(inspector.title_text).strip():
            ok = fail(f"{name} has no page title") and ok
        if inspector.duplicates:
            ok = fail(f"{name} has duplicate IDs: {sorted(inspector.duplicates)}") and ok
        missing_anchors = sorted(set(inspector.anchor_refs) - inspector.ids)
        if missing_anchors:
            ok = fail(f"{name} has broken in-page anchors: {missing_anchors}") and ok
        for local_page in inspector.local_pages:
            if not (ROOT / local_page).is_file():
                ok = fail(f"{name} links to missing local page: {local_page}") and ok

    backend_code = (ROOT / "rfq-apps-script" / "Code.gs").read_text(encoding="utf-8")
    backend_form = (ROOT / "rfq-apps-script" / "Index.html").read_text(encoding="utf-8")
    manifest_path = ROOT / "rfq-apps-script" / "appsscript.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    backend_checks = [
        ("backend captures delivery city", 'location: clean_(form.location, 120)' in backend_code and "safeCell_(payload.location)" in backend_code),
        ("backend has owner-only setup status", "function getRfqSystemStatus()" in backend_code),
        ("RFQ backend is a single-file install", "const RFQ_HTML = String.raw`" in backend_code and "HtmlService.createHtmlOutput(RFQ_HTML)" in backend_code and 'name="location"' in backend_code),
        ("RFQ setup guide explains Google Forms migration", "PUBLIC FORM URL" in (ROOT / "rfq-apps-script" / "README.md").read_text(encoding="utf-8")),
        ("Google Forms RFQ builder exists", "function createRvfBuyerForm()" in (ROOT / "rfq-apps-script" / "RvfBuyerForm.gs").read_text(encoding="utf-8")),
        ("Google Forms submit trigger writes to RFQ inbox", "function handleRvfBuyerFormSubmit(event)" in (ROOT / "rfq-apps-script" / "RvfBuyerForm.gs").read_text(encoding="utf-8") and "'Google Forms RFQ'" in (ROOT / "rfq-apps-script" / "RvfBuyerForm.gs").read_text(encoding="utf-8") and "'Buka tab RFQ Inbox (khusus pengelola): ' + SpreadsheetApp.openById(spreadsheetId).getUrl()" in (ROOT / "rfq-apps-script" / "RvfBuyerForm.gs").read_text(encoding="utf-8")),
        ("Google Forms trigger scope is present", "https://www.googleapis.com/auth/script.scriptapp" in manifest.get("oauthScopes", [])),
        ("Google Forms scope is present", "https://www.googleapis.com/auth/forms" in manifest.get("oauthScopes", [])),
        ("hosted RFQ form captures delivery city", 'name="location"' in backend_form),
        ("manifest executes as deployer", manifest.get("webapp", {}).get("executeAs") == "USER_DEPLOYING"),
        ("manifest allows anonymous public buyer access", manifest.get("webapp", {}).get("access") == "ANYONE_ANONYMOUS"),
        ("Google Forms guide requires public no-login test", "Incognito" in (ROOT / "rfq-apps-script" / "README.md").read_text(encoding="utf-8") and "login Google" in (ROOT / "rfq-apps-script" / "README.md").read_text(encoding="utf-8")),
    ]
    for label, passed in backend_checks:
        if not passed:
            ok = fail(label) and ok

    sitemap_path = ROOT / "sitemap.xml"
    try:
        tree = ET.parse(sitemap_path)
        locations = {
            node.text.strip()
            for node in tree.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")
            if node.text
        }
        base = "https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/"
        for page in ["", "privacy.html", "panduan-brief-produksi-denim.html"]:
            if base + page not in locations:
                ok = fail(f"sitemap.xml is missing {page or 'homepage'}") and ok
    except Exception as exc:
        ok = fail(f"sitemap.xml is invalid: {exc}") and ok

    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    if "Sitemap: https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/sitemap.xml" not in robots:
        ok = fail("robots.txt does not reference the XML sitemap") and ok

    if ok:
        print("PASS: website pages, RFQ disclosures, internal links, privacy notice and sitemap are consistent.")
        return 0
    return 1

if __name__ == "__main__":
    sys.exit(main())
