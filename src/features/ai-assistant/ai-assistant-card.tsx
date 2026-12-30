"use client";

import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bot, Send } from "lucide-react";
import { apiPost } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type ChatEntry = { role: "user" | "model"; text: string };

const SUGGESTIONS = [
  "Where do I put broken glass?",
  "How is the final fee calculated?",
  "What counts as e-waste?",
];

export function AiAssistantCard() {
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<ChatEntry[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const chatMutation = useMutation({
    mutationFn: async (text: string) =>
      (
        await apiPost<{ reply: string }>("/ai/chat", {
          message: text,
          history: history.slice(-10),
        })
      ).data.reply,
    onSuccess: (reply, text) => {
      setHistory((prev) => [...prev, { role: "user", text }, { role: "model", text: reply }]);
      setMessage("");
      requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }));
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || chatMutation.isPending) return;
    chatMutation.mutate(trimmed);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="size-5 text-brand-leaf" />
          AI waste assistant
        </CardTitle>
        <CardDescription>Ask how to sort an item or how CleanLoop works.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {history.length > 0 ? (
          <div className="flex max-h-72 flex-col gap-2 overflow-y-auto rounded-xl border bg-muted/40 p-3 text-sm">
            {history.map((entry, index) => (
              <div
                key={`${index}-${entry.role}`}
                className={
                  entry.role === "user"
                    ? "self-end rounded-xl bg-primary px-3 py-2 text-primary-foreground"
                    : "self-start rounded-xl bg-card px-3 py-2"
                }
              >
                {entry.text}
              </div>
            ))}
            {chatMutation.isPending ? (
              <div className="self-start rounded-xl bg-card px-3 py-2 text-muted-foreground">Thinking…</div>
            ) : null}
            <div ref={bottomRef} />
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <Button
                key={suggestion}
                variant="outline"
                size="sm"
                onClick={() => send(suggestion)}
                disabled={chatMutation.isPending}
              >
                {suggestion}
              </Button>
            ))}
          </div>
        )}
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            send(message);
          }}
        >
          <Input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Ask about waste, recycling, or your pickup…"
            aria-label="Message to the AI waste assistant"
            maxLength={1000}
          />
          <Button type="submit" size="icon" aria-label="Send message" disabled={chatMutation.isPending || !message.trim()}>
            <Send />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
