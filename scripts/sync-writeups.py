#!/usr/bin/env python3
"""Sync CTF writeups from GitHub into Hugo content.

Reads every README.md in the CTF-Writeups repo (except the root one), converts
GitHub blob image URLs to raw URLs, adds Hugo front matter, and writes one page
per challenge under content/writeups/. Run with: python3 scripts/sync-writeups.py
"""
import json
import re
import shutil
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

REPO = "r1sh1-techy/CTF-Writeups"
BRANCH = "main"
OUT = Path(__file__).resolve().parent.parent / "content" / "writeups"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "hugo-writeup-sync"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8")


def slug(text):
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.strip()).strip("-").lower()
    return s or "writeup"


def main():
    tree = json.loads(get(f"https://api.github.com/repos/{REPO}/git/trees/{BRANCH}?recursive=1"))
    readmes = [x["path"] for x in tree["tree"] if x["path"].endswith("README.md") and "/" in x["path"]]

    # Keep the landing page, remove previously synced challenge pages.
    for child in OUT.iterdir():
        if child.is_dir():
            shutil.rmtree(child)
        elif child.name != "_index.md":
            child.unlink()

    for path in sorted(readmes):
        parts = path.split("/")
        event = parts[0]
        challenge = parts[-2]
        raw_url = f"https://raw.githubusercontent.com/{REPO}/{BRANCH}/" + urllib.parse.quote(path)
        body = get(raw_url)

        # First H1 becomes the title; remove it from the body.
        m = re.search(r"^#\s+(.+?)\s*#*\s*$", body, re.M)
        title = m.group(1).strip() if m else challenge
        if m:
            body = body[: m.start()] + body[m.end() :]

        # GitHub blob URLs point to HTML pages; convert to raw image URLs.
        body = re.sub(
            r"https://github\.com/([^/]+/[^/]+)/blob/",
            r"https://raw.githubusercontent.com/\1/",
            body,
        )

        # Last commit date for this file (fall back to today).
        try:
            commits = json.loads(get(
                f"https://api.github.com/repos/{REPO}/commits?path=" + urllib.parse.quote(path) + "&per_page=1"
            ))
            date = commits[0]["commit"]["committer"]["date"] if commits else datetime.now(timezone.utc).isoformat()
        except Exception:
            date = datetime.now(timezone.utc).isoformat()

        first_quote = re.search(r"^>\s*(.+)$", body, re.M)
        description = first_quote.group(1).strip() if first_quote else f"CTF writeup: {title}"

        front = f"""---
title: "{title.replace(chr(34), chr(92)+chr(34))}"
date: "{date}"
description: "{description.replace(chr(34), chr(92)+chr(34))}"
tags: ["ctf", "writeup", "{slug(event)}"]
categories: ["{slug(event)}"]
source: "https://github.com/{REPO}/blob/{BRANCH}/{urllib.parse.quote(path)}"
---
"""
        source_url = f"https://github.com/{REPO}/blob/{BRANCH}/{urllib.parse.quote(path)}"
        body += f"\n\n---\n\n[View this writeup on GitHub]({source_url})\n"

        dest = OUT / slug(event) / slug(challenge)
        dest.mkdir(parents=True, exist_ok=True)
        (dest / "index.md").write_text(front + body.strip() + "\n", encoding="utf-8")
        print(f"synced {path} -> {dest / 'index.md'}")


if __name__ == "__main__":
    import urllib.parse  # noqa: E402

    main()
