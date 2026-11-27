# Endfield UI Skill

[English](README.md) | [简体中文](README.zh-CN.md)

这是一个用于创建工业科幻编辑式网站的 Codex 技能与原创起始模板，主要视觉语言包括：

- 暖纸张与深色 HUD 面板交替
- 酸性黄色信号强调
- Canvas 生成点阵字体
- 固定导航栏与编号章节
- 根据滚动方向反转的全屏切页
- 响应式与减少动态效果支持
- 与前台风格一致的内容后台规范

本项目是非官方风格参考，与鹰角网络及终末地项目组无隶属关系，不包含官方 Logo、角色立绘、官网截图或网站素材。

## 安装

Windows PowerShell：

```powershell
git clone https://github.com/BLxieFox/endfield-ui-skill.git "$env:USERPROFILE\.codex\skills\endfield-ui"
```

也可以将整个文件夹放入已配置的 `$CODEX_HOME/skills` 目录。

调用示例：

```text
使用 $endfield-ui 创建一个带点阵文字、纸张/HUD 分屏和方向性切页的作品集。
```

## 包含内容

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

起始模板不依赖构建工具，可以通过任意静态服务器运行：

```powershell
cd assets/starter-template
python -m http.server 8080
```

浏览器访问 `http://127.0.0.1:8080`。

模板内置简体中文文案，也可以直接修改 `content.json` 中的数据。

## 质量检查

```powershell
python scripts/audit_ui.py assets/starter-template
```

使用 `--strict` 可以将警告视为失败。

## 设计边界

该技能只抽象构图、字体、动效、交互与实现原则。它明确要求使用原创内容与生成图形，不建议复制真实游戏网站。

## 许可证

代码和文档使用 MIT License。字体文件使用各自的开源许可证，详见 `THIRD_PARTY_NOTICES.md`。
