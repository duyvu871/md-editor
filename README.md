# NoteMark (MD Editor)

A desktop Markdown note app built with Electron + React. Features multiple editing modes, live preview, split view with scroll sync, PDF exports, local/Git timeline, and per-note persistence via SQLite (Prisma).

![Preview](./resources/screen.jpg)

## Features

- Editing modes: TipTap (rich), CodeMirror (markdown), and Preview (ReactMarkdown)
- Split view with ratio-based scroll sync between code and preview
- Open external links safely in the system browser
- Per-note persistence with SQLite (Prisma), path-based note identity
- Export to PDF with progress and export details
- Local History and Git History Timeline modal
- Settings (gear icon at the bottom of the sidebar):
	- Markdown preview text size (Small/Normal/Large/Extra Large)
	- Code editor font size (px)

## Getting Started

### Requirements

- Node.js 18+

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

### Typecheck (optional)

```bash
npm run typecheck
```

### Build

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

## Prisma Notes

- The app uses Prisma + SQLite for notes, exports, and timeline.
- Ensure the Prisma client is generated before building:

```bash
npm run prisma:generate
```

- Packaging is configured to unpack Prisma engines from ASAR so runtime queries work.
- You usually do not need to ship the `prisma/` folder unless running migrations at runtime.

## Usage Tips

- Sidebar bottom gear opens Settings; changes are saved only when you click Save.
- Per-note menu provides details, export to PDF, and delete/remove actions.
- In Preview, use the Copy button in the code block header to copy the block.
