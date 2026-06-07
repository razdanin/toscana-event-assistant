import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { SYSTEM_PROMPT } from "@/lib/systemPrompt";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { messages } = await request.json();

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 2000,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("Empty response from OpenAI");
    }

    const parsed = JSON.parse(content);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        message: "אירעה שגיאה בחיבור לסוכן. אנא נסה שוב.",
        currentStep: "basic_details",
        question: "אירעה שגיאה. אנא רענן את הדף ונסה שוב.",
        inputType: "text",
        options: [],
        eventData: {},
        alerts: ["שגיאת חיבור לשרת"],
        canContinue: false,
        canGenerateSummary: false,
        canGenerateContract: false,
        canGenerateWord: false,
      },
      { status: 500 }
    );
  }
}
