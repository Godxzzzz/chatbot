
export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!Array.isArray(messages)) {
      return Response.json(
        { error: "Invalid messages format" },
        { status: 400 }
      );
    }

    const chatMessages = messages
      .filter(
        (msg) =>
          ["user", "assistant"].includes(msg.role) &&
          typeof msg.content === "string"
      )
      .map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

    if (chatMessages.length === 0) {
      return Response.json(
        { error: "Please enter a message" },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful, friendly, general-purpose AI assistant. Answer questions clearly and accurately on different topics. Use Markdown formatting when appropriate.",
            },
            ...chatMessages,
          ],
          temperature: 0.7,
          max_completion_tokens: 2048,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "AI service error" },
        { status: response.status }
      );
    }

    const reply = data.choices?.[0]?.message?.content;

    return Response.json({ reply });
  } catch (error) {
    console.error("Chat API Error:", error);

    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
