# Endfield UI Skill

[English](README.md) | [简体中文](README.zh-CN.md)

A Codex skill and original starter template for creating industrial sci-fi editorial websites with:

- warm paper and dark HUD section alternation
- acid-yellow signal accents
- generated dot-matrix typography
- fixed navigation rails and numbered sections
- direction-aware full-screen transitions
- responsive, reduced-motion-aware behavior
- guidance for a matching content dashboard

This is an unofficial style-reference project. It is not affiliated with Hypergryph or the Endfield team and does not include official logos, characters, screenshots, or website assets.

## Install

Copy this repository into your Codex skills folder:

```powershell
Copy-Item -Recurse . "$env:USERPROFILE\.codex\skills\endfield-ui"
```

Or place the folder in your configured `$CODEX_HOME/skills` directory.

Invoke it with:

```text
Use $endfield-ui to build a portfolio with paper/HUD sections, dot-matrix text, and directional page transitions.
```

## Included

```text
SKILL.md
agents/openai.yaml
references/
  visual-language.md
  motion-system.md
  implementation-playbook.md
  admin-ui.md
  chinese-localization.md
  quality-checklist.md
scripts/audit_ui.py
assets/
  endfield-ui-mark.svg
  starter-template/
```

The starter template is dependency-free and can be opened through any static file server:

```powershell
cd assets/starter-template
python -m http.server 8080
```

Then open `http://127.0.0.1:8080`.

## Audit

```powershell
python scripts/audit_ui.py assets/starter-template
```

Use `--strict` to treat warnings as failures.

## Design boundary

The skill encodes composition, type, motion, interaction, and implementation principles. It explicitly requires original content and generated graphics rather than copying a live game website.

## License

Code and documentation are released under the MIT License. Font files are distributed under their respective open-source licenses; see `THIRD_PARTY_NOTICES.md`.
