import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const { text, cursorPosition } = await request.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Text is required" },
        { status: 400 }
      );
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `You are a collaborative writing assistant reviewing a document. Analyze the following text and provide writing suggestions.

The user's cursor is at character position ${cursorPosition}.

Text:
---
${text}
---

Return a JSON object with exactly this structure (no markdown, no code fences, just raw JSON):
{
  "suggestions": [
    {
      "start": <start character index in the text>,
      "end": <end character index in the text>,
      "original": "<the exact original text being replaced>",
      "replacement": "<your suggested replacement>",
      "reason": "<brief reason for the suggestion>"
    }
  ],
  "cursorTarget": <character index where you'd focus attention>,
  "cursorReason": "<brief note about why you're looking there>"
}

Rules:
- Provide 1-3 suggestions maximum
- Focus on clarity, conciseness, and impact
- The start/end indices must exactly match the original text substring
- Verify: text.substring(start, end) === original
- Keep suggestions meaningful — don't nitpick
- cursorTarget should be a position in the text where you think attention is needed
- Return ONLY valid JSON, no other text`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "Unexpected response type" },
        { status: 500 }
      );
    }

    let parsed;
    try {
      // Strip any accidental markdown fences
      const cleaned = content.text
        .replace(/```json\s*/g, "")
        .replace(/```\s*/g, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch {
      console.error("Failed to parse Claude response:", content.text);
      return NextResponse.json(
        { suggestions: [], cursorTarget: cursorPosition, cursorReason: "" },
        { status: 200 }
      );
    }

    // Validate suggestions against actual text
    const validSuggestions = (parsed.suggestions || []).filter(
      (s: { start: number; end: number; original: string }) => {
        const actual = text.substring(s.start, s.end);
        return actual === s.original;
      }
    );

    return NextResponse.json({
      suggestions: validSuggestions,
      cursorTarget: parsed.cursorTarget ?? cursorPosition,
      cursorReason: parsed.cursorReason ?? "",
    });
  } catch (error) {
    console.error("Suggest API error:", error);
    return NextResponse.json(
      { error: "Failed to get suggestions" },
      { status: 500 }
    );
  }
}
