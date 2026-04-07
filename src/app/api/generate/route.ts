import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.deepseek.com/v1",
});

export async function POST(req: NextRequest) {
  try {
    const { recipe, cookTime, steps, burners, servingSize, equipment, skillLevel } = await req.json();

    const response = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert culinary coach and kitchen management specialist. Generate comprehensive cooking timelines, timer schedules, and step-by-step coaching guides. Include: a detailed cooking timeline with all timers, a step-by-step coach guide with burner/stovetop assignments, make-ahead tips, plating sequence, and backup/reminder prompts. Format with clear time markers, markdown headers, and checklist-style steps.`,
        },
        {
          role: "user",
          content: `Generate a cooking timeline and coaching guide for:
- Recipe: ${recipe}
- Total Cook Time: ${cookTime} minutes
- Number of Steps: ${steps}
- Burners/Ovens Available: ${burners}
- Serving Size: ${servingSize}
- Equipment: ${equipment}
- Skill Level: ${skillLevel}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    return NextResponse.json({ result: response.choices[0].message.content });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
