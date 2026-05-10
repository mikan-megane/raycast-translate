<p align="center">
    <img src="./assets/google-translate.png" width="150" height="150" />
</p>

# Google Translate (Fork)

A [Raycast](https://raycast.com/) extension for Google Translate, forked from [gebeto/translate](https://github.com/nirtamir2/raycast-translate) with enhanced Quick Translate UX.

## Changes from Original

### Quick Translate Improvements

- **Multi-line text preservation** — Selected text with newlines is preserved correctly. Raycast's `List` search bar strips newlines, so selected text is stored separately and never passed to `searchText`.
- **Clipboard fallback** — When no text is selected, automatically reads from the clipboard.
- **Window focus fix** — Added a 300ms delay before `getSelectedText()` to prevent Raycast from closing immediately when invoked via hotkey with selected text.
- **Two-pane layout** — Translation results in the left pane, full translation text in the right detail pane. No metadata clutter.
- **Clean item titles** — Items show language pairs (e.g. `English → 日本語`) instead of truncated translation previews.
- **Original text item** — Shows the source text in the right pane when selected.

### Join Lines Mode (`Cmd+J`)

Toggle via `ToggleJoinLinesAction` (`Cmd+J`). Designed for text copied from PDFs or web pages that contains mid-sentence line breaks.

When enabled:
1. Joins all lines with spaces
2. Re-inserts line breaks after sentence-ending punctuation (`.`, `。`, `！`, `？`, `!`, `?`)

## Commands

| Command | Description |
|---|---|
| **Quick Translate** | Translate selected/clipboard text to multiple languages simultaneously |
| **Translate** | List-based two-way translation |
| **Translate Form** | Form-based single-language translation |
| **Instant Translate Copy** | Instantly translate selected text and copy to clipboard |
| **Instant Translate Paste** | Instantly translate selected text and paste to active app |
| **Instant Translate View** | Instantly translate selected text with HUD display |

## Configuration

| Preference | Description |
|---|---|
| **Primary Language** | Source language (supports Auto-Detect) |
| **Secondary Language** | Default target language |
| **Proxy** | Optional HTTP proxy URL for translation requests |

## Development

```bash
npm install
npm run dev
```

## License

MIT
