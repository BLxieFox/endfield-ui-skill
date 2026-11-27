#!/usr/bin/env python3
"""Audit an Endfield-inspired UI project for key implementation invariants."""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

TEXT_SUFFIXES = {".html", ".css", ".js", ".mjs", ".json"}
IGNORED_DIRS = {"node_modules", ".git", "dist", "build", ".next", "coverage"}


def read_project(root: Path) -> dict[str, str]:
    files: dict[str, str] = {}
    for path in root.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in TEXT_SUFFIXES:
            continue
        if any(part in IGNORED_DIRS for part in path.parts):
            continue
        try:
            files[str(path.relative_to(root))] = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
    return files


def audit(root: Path, strict: bool = False) -> int:
    files = read_project(root)
    errors: list[str] = []
    warnings: list[str] = []

    if not files:
        print(f"ERROR: no HTML, CSS, or JavaScript files found in {root}")
        return 1

    joined = "\n".join(files.values())
    css = "\n".join(text for name, text in files.items() if name.endswith(".css"))
    html = "\n".join(text for name, text in files.items() if name.endswith(".html"))

    required = [
        (
            "reduced motion support",
            "@media (prefers-reduced-motion",
            css,
        ),
        (
            "forward/downward transition",
            "wipeDown",
            joined,
        ),
        (
            "backward/upward transition",
            "wipeUp",
            joined,
        ),
        (
            "mobile layout breakpoint",
            "@media (max-width:",
            css,
        ),
    ]
    for label, needle, haystack in required:
        if needle not in haystack:
            errors.append(f"Missing {label}.")

    has_dot_typography = any(
        marker in joined.lower()
        for marker in ("dot-title", "dot-matrix", "background-clip: text", "filltext(")
    )
    if not has_dot_typography:
        errors.append("Missing a generated dot-matrix typography pattern.")

    if "position: fixed" not in css and "position:fixed" not in css:
        errors.append("Missing a fixed navigation/HUD element.")

    if "preventdefault" in joined.lower() and not re.search(
        r"innerwidth|matchmedia|pointer:\s*fine|max-width", joined, re.IGNORECASE
    ):
        warnings.append("Scroll prevention was found without an obvious desktop/mobile guard.")

    tiny_fonts = sorted(
        {
            int(value)
            for value in re.findall(r"font-size:\s*([4-7])px", css, re.IGNORECASE)
        }
    )
    if tiny_fonts:
        warnings.append(
            "Micro type below 8px was found; keep it decorative and never use it for field labels or essential copy."
        )

    remote_images = re.findall(r"<img[^>]+src=[\"']https?://", html, re.IGNORECASE)
    if remote_images:
        warnings.append(
            "Remote image elements were found; provide local replacements, explicit licensing, or a fallback."
        )

    if len(re.findall(r"backdrop-filter", css, re.IGNORECASE)) > 2:
        warnings.append("Multiple backdrop filters were found; check performance on lower-end devices.")

    print("Endfield UI audit")
    print(f"Project: {root}")
    print(f"Scanned: {len(files)} text files")
    print()

    for message in errors:
        print(f"ERROR: {message}")
    for message in warnings:
        print(f"WARN:  {message}")
    if not errors and not warnings:
        print("PASS: required style and motion invariants are present.")
    elif not errors:
        print("PASS: required checks passed; review warnings.")

    return 1 if errors or (strict and warnings) else 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Check a project for the Endfield UI skill's structural style and motion rules."
    )
    parser.add_argument("project", nargs="?", default=".", help="Project directory to audit")
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Treat warnings as failures.",
    )
    args = parser.parse_args()
    root = Path(args.project).expanduser().resolve()
    if not root.exists() or not root.is_dir():
        print(f"ERROR: project directory does not exist: {root}")
        return 1
    return audit(root, strict=args.strict)


if __name__ == "__main__":
    sys.exit(main())
