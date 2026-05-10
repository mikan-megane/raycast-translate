# CLAUDE.md

## Project Overview

Raycast extension: Google Translate fork (`translate`)
- Original: [gebeto/translate](https://github.com/nirtamir2/raycast-translate)
- Forked and customized by mikan-megane
- Stack: React, TypeScript, Raycast API
- Translation engine: Google Translate via `@iamtraction-translate` (vendored)

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start Raycast dev mode |
| `npm run fix-lint` | Auto-fix lint issues |
| `npm run lint` | Check lint |
| `npx tsc --noEmit` | Type check (requires `npm install` first) |

## Architecture

### Key Files

- `src/quick-translate.tsx` — Quick Translate command (main focus of this fork)
- `src/QuickTranslate/QuickTranslateListItem.tsx` — Per-language translation result item
- `src/QuickTranslate/LanguageDropdown.tsx` — Source language dropdown (List.Dropdown)
- `src/QuickTranslate/TargetLanguageList.tsx` — Target language management screen
- `src/translate.tsx` — Translate command (List-based, double-way translation)
- `src/translate-form.tsx` — Translate Form command (Form-based, single language)
- `src/instant-translate.tsx` — Base logic for no-view instant translate commands
- `src/simple-translate.ts` — Translation API wrapper (Google Translate)
- `src/hooks.ts` — Shared React hooks (useTextState, useDebouncedValue, etc.)
- `src/actions.tsx` — Shared action components (Copy, Paste, etc.)
- `src/languages.ts` — Language definitions
- `vendor/@iamtraction-translate/` — Vendored translation library

### Data Flow (Quick Translate)

```
getSelectedText() || Clipboard.readText() → useTextState() → text state
                                                                ↓
userInput || text → translationSource → useDebouncedValue() → rawDebouncedText
                                                                ↓
                                              processJoinLines() (if joinLines enabled)
                                                                ↓
                                              debouncedText
                                                                ↓
                                              simpleTranslate(debouncedText, languageSet)
                                                                ↓
                                              QuickTranslateListItem (per target language)
                                                                ↓
                                              List.Item.Detail (markdown, right pane)
```

## Design Decisions & History

### Multi-line Text Preservation

**Problem**: Raycast's `List` search bar is single-line only. When multi-line text from `getSelectedText()` was passed to `searchText`, newlines were stripped by the search bar via `onSearchTextChange`, overwriting the state.

**Attempted solutions**:
1. ❌ **Ref-based preservation** — Stored original text in a ref, tried to detect when search bar stripped newlines vs user edits. Caused Raycast to crash (setting multi-line text to `searchText` caused a rendering error).
2. ❌ **Form-based rewrite** — Switched from `List` to `Form` with `Form.TextArea`. Multi-line worked, but the UI was a single-column form layout, not matching the desired two-pane look.
3. ✅ **Separate userInput state** — Keep `text` (from getSelectedText, preserves newlines) separate from `userInput` (search bar text). Use `userInput || text` as translation source. Multi-line text is never passed to `searchText`, avoiding crashes.

**Final approach** (`quick-translate.tsx`):
```tsx
const [text, setText] = useTextState();     // From getSelectedText(), preserves newlines
const [userInput, setUserInput] = useState("");  // Search bar only
const translationSource = userInput || text;      // Prefer user input, fallback to selected text
```

### Raycast Window Closing on getSelectedText()

**Problem**: When invoked via hotkey with selected text, Raycast window would briefly appear then close. User had to manually reopen Raycast to see results.

**Cause**: `getSelectedText()` in `useTextState` hook fired immediately in `useEffect`, before Raycast's window was fully established.

**Fix**: Added 300ms delay before calling `getSelectedText()` in `hooks.ts`:
```tsx
React.useEffect(() => {
  if (preferences.autoInput) {
    const timer = setTimeout(() => {
      getSelectedText()...
    }, 300);
    return () => clearTimeout(timer);
  }
}, []);
```

### Clipboard Fallback

**Problem**: When no text is selected, the extension had nothing to translate.

**Fix** (`hooks.ts`): `useTextState` falls back to `Clipboard.readText()` when `getSelectedText()` returns empty or fails.

### Join Lines Mode

**Problem**: Text copied from PDFs or web pages often has mid-sentence line breaks, producing nonsensical translations.

**Fix**: Toggle via `ToggleJoinLinesAction` (`Cmd+J`). `processJoinLines()` in `quick-translate.tsx`:
1. Joins all lines with spaces
2. Re-inserts line breaks after sentence-ending punctuation (`.`, `。`, `！`, `？`, `!`, `?`)

The `joinLines` state is passed through to `QuickTranslateListItem` so the action is available on both translation result items and the Original item.

### Right Pane Layout

**Problem**: Translation detail area was too small, crowded with metadata (Source/Target Language tags, pronunciation).

**Fix**: Removed `metadata` and pronunciation from `List.Item.Detail`. Only translation text remains in the right pane, rendered as markdown with proper line breaks (`  \n` for markdown hard breaks).

### Left Pane Layout

**Changes**:
- Items ordered: translation results first, original text last (so translations are immediately visible)
- Item titles: language pairs only (e.g. `English → 日本語`) instead of translation preview
- Original text item at bottom with title "Original", shows full text in right pane when selected

### Markdown Line Breaks

Standard markdown ignores single `\n`. For proper line breaks in `List.Item.Detail`:
```tsx
const markdown = text.replace(/\n/g, "  \n");  // Two trailing spaces = hard break
```

## Raycast API Notes

- `List` search bar: single-line only, cannot handle `\n`. Never pass multi-line text to `searchText`.
- `Form.TextArea`: supports multi-line input, but Form is single-column layout.
- `List.Item.Detail`: renders markdown. Use `  \n` (two spaces + newline) for line breaks.
- `getSelectedText()`: can cause Raycast to lose focus on some platforms. Add delay before calling.
- `mode: "view"` commands show a Raycast window. `mode: "no-view"` commands run in background.
- `List.Dropdown` (searchBarAccessory) only works with `List`, not `Form`.
- `isShowingDetail={true}` enables the right pane in List.
