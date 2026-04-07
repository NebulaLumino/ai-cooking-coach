import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { dish, cookingLevel, equipment } = body;

    if (!dish) {
      return NextResponse.json({ error: "Dish description is required" }, { status: 400 });
    }

    const { OpenAI } = await import("openai");
    const client = new OpenAI({
      baseURL: "https://api.deepseek.com/v1",
      apiKey: process.env.OPENAI_API_KEY,
    });

    const prompt = `You are an expert cooking coach and culinary instructor. Provide a comprehensive, step-by-step cooking guide for the following dish:

**Dish:** ${dish}
**Cooking Experience Level:** ${cookingLevel || "intermediate"}
**Available Equipment:** ${equipment || "Standard kitchen equipment"}

Please provide:
1. A brief description and difficulty rating (1-5 chef hats)
2. Required ingredients with measurements
3. Step-by-step instructions with precise timings for each phase (prep, cook, rest)
4. Specific timer recommendations at each stage (e.g., "Sear 90 seconds per side")
5. Key technique tips for ${cookingLevel} level cooks (when to flip, how to test doneness, etc.)
6. Common mistakes to avoid
7. plating/final presentation instructions
8. What to do if something goes wrong (troubleshooting)

Format for easy following while cooking. Be precise with temperatures (°F/°C) and times.`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: "You are an expert cooking coach and culinary instructor with deep knowledge of techniques, timing, and kitchen management." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 2500,
    });

    const result = completion.choices[0]?.message?.content || "No guide generated.";

    return NextResponse.json({ result });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
