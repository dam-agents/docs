# File Manager

Browse, edit, and upload files in your agent's persistent workspace.

## Overview

The File Manager gives you direct access to your agent's filesystem:

- `/home/agent` — the root of the tree (configuration, memory, skills)
- `/home/agent/work` — your main working directory (repos, project files), a folder inside it

Two names are reserved by the platform and won't appear: `.triggers` and `.initialized`. Per-import
staging folders (`.import-staging-…`) are hidden too. Ordinary repo noise like `.git` and
`node_modules` is browsable as usual.

## Capabilities

| Action | Description |
|--------|-------------|
| Browse | Navigate the directory tree |
| View | Read file contents with syntax highlighting, or as a rendered preview (images, PDF, SVG, Markdown, HTML) |
| Edit | Modify files directly in the browser |
| Upload | Add files from your local machine to the workspace |
| Download | Save workspace files to your local machine |
| Move | Drag a file or folder onto a folder in the tree to move it there |
| Publish | Turn a file into a shareable [artifact](artifacts.md) with **Create artifact** |

## Editor Features

The built-in editor supports:

- Syntax highlighting when viewing a file (Python, TypeScript, Go, YAML, JSON, Bash, SQL, etc.); the
  editor itself highlights JavaScript/TypeScript, JSON, Markdown and YAML
- Line numbers
- Direct in-browser editing with save

SVG, Markdown and HTML files open rendered; **Source** flips to the underlying text and **Preview** flips
back. An SVG that begins with an XML declaration — `<?xml version="1.0"?>`, which many drawing tools
write at the top of one — renders like any other.

## Publishing a file as an artifact

A file worth sending to someone doesn't have to be downloaded and re-uploaded. **Create artifact** in the
viewer publishes it to your [artifact library](artifacts.md), where it gets a version history and a share
link.

Come back to the same file later and the button reads **Sync to artifact**: publishing again adds a **new
version** to the artifact you already made rather than creating a second one, so the share link you handed
out keeps working and points at the latest. DAM recognizes the file by its path in the workspace.

A **binary** file can't be published this way, and neither can one too large to preview — the button is
disabled and says so.

## Limits

| Limit | Value |
|-------|-------|
| Max previewable file size | 50 MB |
| Max download size | No limit: the file streams from the agent's disk |
| Max upload file size | 5 GiB per file, and no more than the agent's free disk |
| Max import bundle size | 5 GiB (your operator can lower this — and should, if your agent's disk is smaller) |
| Supported formats | Text files with syntax highlighting; images, PDF, SVG, Markdown and HTML render as previews; other binary files open as a hex dump of the first kilobyte |

## Key Notes

- Each row has an action menu (the hover **⋯** button or right-click) with context-appropriate actions — for a file: **Edit**, **Download**, **Rename**, **Delete file**; for a folder: **New file…**, **New folder…**, **Upload files here…**, **Rename**, **Delete folder**
- **Move by drag and drop** — drag a file or folder onto a destination folder in the tree to move it there (a folder can't be moved into itself or its own subtree)
- **Uploading files** lands them in the folder you upload *into* — use a folder's **Upload files here…** action, or drag them onto it. If a file of that name already exists, you're asked before it's overwritten.
- **Uploading a whole folder** is a bulk import instead: it merges into `/home/agent/work` — files at the same path are overwritten, and everything else already there is kept. If a file in the upload would land where a folder already exists, the whole import is refused and nothing changes. Nothing is filtered on the way up — the folder goes as it sits, `node_modules` and `.venv` included — so prune it first, or use `dam import`, which skips `node_modules`, `.venv`, `__pycache__` and `.DS_Store` for you. Either way `.git` is kept.
- Files modified in chat sessions appear immediately in the File Manager (and vice versa)
- The workspace is shared across all sessions for an agent
- `AGENTS.md` at the top of the tree holds the platform's instructions and opens read-only; put your own instructions in `work/AGENTS.md`
- Files you attach to a chat message are saved under your home directory, grouped by session, and handed to the agent as a path it can read — they don't land in your working directory

!!! note "What survives hibernation"
    Everything under `/home/agent` — your work, `$HOME`, installed language packages — comes back
    after a sleep. Software installed *outside* your home directory (system packages, `/usr/local`)
    survives a sleep too, but a platform update that replaces the system image starts it over, and
    `/tmp` is emptied at every start. Keep what you need for good under your home directory.
