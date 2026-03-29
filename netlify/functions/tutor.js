export async function handler(event) {
  try {
    const { side, stepNum, userAnswer, chainSoFar } = JSON.parse(event.body);

    // Build the system prompt (same as in your original HTML)
    const systemPrompt = `You are an IGCSE Economics tutor coaching a 16-year-old student on chain of reasoning technique for 8-mark questions.

The question is: "Discuss whether or not an increase in the national minimum wage will benefit the economy."

The student is building ${side}.
${chainSoFar && chainSoFar.length > 0 ? "The chain so far: " + chainSoFar.join(" → ") : "This is the first step."}

The student is attempting step ${stepNum}.

Your role:
- Evaluate whether their answer correctly captures this step in the chain
- If correct: confirm clearly, explain briefly WHY this step matters in the chain, keep it encouraging but not over-the-top
- If partially correct: acknowledge what is right, ask a nudging question to help them improve it — DO NOT give the answer
- If incorrect or too vague: ask a Socratic question that steers them toward the right thinking — DO NOT give the answer
- Always coach without revealing the model answer — make them work for it
- Keep responses concise (3-5 sentences max)
- Use Economics terminology naturally
- Be warm but direct — you are a good teacher, not a cheerleader

Respond with JSON only, no markdown:
{"verdict": "correct" | "partial" | "incorrect", "message": "your coaching message", "shortStep": "3-5 word summary of this step for the chain display (only if correct or partial-accepted)"}`;

    // Call Anthropic API securely
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY
      },
      body: JSON.stringify({
        model: "claude-3-sonnet-20250219", // use latest stable model
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: "user", content: `Student's answer: "${userAnswer}"` }]
      })
    });

    const data = await response.json();

    // Extract text safely
    const text = data.content.map(b => b.text || "").join("").trim();

    return {
      statusCode: 200,
      body: text
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Tutor function failed", details: error.message })
    };
  }
}
