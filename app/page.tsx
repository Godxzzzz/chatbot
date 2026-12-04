
"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: input.trim(),
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to get response"
      );
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    setMessages([]);
    setError("");
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="border-b border-slate-800 p-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-blue-400">
            AI Chatbot
          </h1>
          <p className="text-sm text-slate-400">
            Your intelligent AI assistant
          </p>
        </div>

        <button
          onClick={clearChat}
          className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-sm"
        >
          New Chat
        </button>
      </header>

      <section className="flex-1 w-full max-w-4xl mx-auto p-4 overflow-y-auto">
        {messages.length === 0 && (
          <div className="h-full min-h-[60vh] flex flex-col justify-center items-center text-center">
            <div className="text-6xl mb-5">🤖</div>

            <h2 className="text-3xl font-bold mb-3">
              Hello! How can I help?
            </h2>

            <p className="text-slate-400">
              Ask me anything. I'm ready to answer!
            </p>
          </div>
        )}

        <div className="space-y-6">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 ${
                  message.role === "user"
                    ? "bg-blue-600"
                    : "bg-slate-800"
                }`}
              >
                <p className="text-xs font-semibold mb-2 opacity-70">
                  {message.role === "user" ? "You" : "AI Assistant"}
                </p>

                <div className="prose prose-invert prose-sm max-w-none break-words">
                  <ReactMarkdown>
                    {message.content}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="bg-slate-800 rounded-xl p-4 w-fit text-slate-300">
              AI is thinking...
            </div>
          )}

          {error && (
            <div className="bg-red-900/40 border border-red-700 text-red-200 p-3 rounded-lg">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </section>

      <footer className="border-t border-slate-800 p-4">
        <form
          onSubmit={sendMessage}
          className="max-w-4xl mx-auto flex gap-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything..."
            disabled={loading}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-blue-500 disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 px-6 py-3 rounded-xl font-semibold"
          >
            Send
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-3">
          AI can make mistakes. Verify important information.
        </p>
      </footer>
    </main>
  );
}
