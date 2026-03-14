# Multiplayer

A real-time co-editing experience where AI writes alongside you as a visible collaborator, not a hidden tool.

![Demo](screenshot.png)

## Concept

What if AI felt less like a tool you invoke and more like a co-author sitting next to you? Multiplayer makes Claude a visible presence in your editor -- a ghost cursor tracks where it's reading, inline suggestions appear as you pause typing, and a presence bar shows you're editing together. Toggle AI off to feel the difference: the shift from writing alone to writing with someone.

## Features

- **Ghost cursor** -- a violet cursor labeled "Claude" glides through your text, showing where the AI is focusing its attention, with brief tooltips explaining why
- **Inline suggestions** -- track-changes-style edits appear directly in the document with accept/reject controls on hover
- **Presence bar** -- shows who's in the document (You + Claude) with a live "analyzing..." indicator when AI is thinking
- **Show/Hide AI toggle** -- instantly switch between solo and multiplayer editing to feel the contrast

## Getting Started

```bash
git clone <repo-url>
cd primitive-multiplayer
npm install
```

Create a `.env.local` file:

```
ANTHROPIC_API_KEY=your-api-key-here
```

Run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How It Works

1. You type in the editor. A sample essay is preloaded to get started.
2. After a 1.5-second pause, the app sends your text and cursor position to the Claude API.
3. Claude analyzes the writing and returns targeted suggestions with character-level positions, plus a cursor target indicating where it's focusing.
4. The ghost cursor animates to the target position with a smooth easing transition.
5. Suggestions appear inline over the original text -- hover to see the proposed change and accept or reject it.
6. Toggle "Hide AI" to clear all AI presence and edit solo. Toggle it back to resume collaboration.

## Stack

- **Next.js** -- app router with API routes
- **Tailwind CSS** -- styling and animations
- **Claude API** -- writing analysis and suggestions via `claude-sonnet-4-20250514`

## Part of

This is one of 7 demos for **New Interaction Primitives for GenAI** -- a collection exploring how AI can show up in interfaces beyond the chatbot pattern.
