"use client";

import { FormEvent, useState } from "react";

type Product = {
  id: string; name: string; category: string; price: number;
  color: string; description: string; sizes: string[]; image: string; imageSource: string; photographer: string;
};
type ChatMessage = {
  id: number; role: "assistant" | "user"; text: string;
  products?: Product[]; mode?: "ai" | "agent" | "rules";
};

const suggestions = [
  "Running shoes under ₹9,000",
  "Black products in size 9",
  "Show me training essentials",
];

function parseShoppingQuery(input: string) {
  let query = input.trim();
  const budgetMatch = query.match(/(?:under|below|less than|within)\s*₹?\s*([\d,]+)/i);
  const sizeMatch = query.match(/\bsize\s*(\d{1,2}|s|m|l|xl|xxl)\b/i);
  const categoryMatch = query.match(/\b(running|sportstyle|training)\b/i);
  const maxPrice = budgetMatch ? Number(budgetMatch[1].replace(/,/g, "")) : undefined;
  const size = sizeMatch?.[1];
  const category = categoryMatch?.[1];
  query = query.replace(budgetMatch?.[0] ?? "", "").replace(sizeMatch?.[0] ?? "", "")
    .replace(categoryMatch?.[0] ?? "", "")
    .replace(/\b(shoes?|products?|items?|show|find|recommend|me|some|for|in|the|a|an|under|below)\b/gi, " ")
    .replace(/[₹,]/g, " ").replace(/\s+/g, " ").trim();
  return { query, category, size, maxPrice };
}

async function searchWithRules(prompt: string) {
  const filters = parseShoppingQuery(prompt);
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  if (filters.category) params.set("category", filters.category);
  if (filters.size) params.set("size", filters.size);
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));
  params.set("sort", "price-asc");
  const response = await fetch("/api/catalog?" + params.toString());
  if (!response.ok) throw new Error("Catalogue search failed");
  const result = await response.json() as { data: Product[]; meta: { total: number } };
  const products = result.data ?? [];
  let text = products.length
    ? `I found ${result.meta.total} matching demo ${result.meta.total === 1 ? "product" : "products"}. Here are the best matches from the catalogue:`
    : "I couldn't find a catalogue match for that combination. Try a different category, size or budget.";
  if (filters.maxPrice !== undefined) text += ` Budget filter: ₹${filters.maxPrice.toLocaleString("en-IN")}.`;
  if (filters.size) text += ` Size filter: ${filters.size}.`;
  return { text, products, mode: "rules" as const };
}

export default function ShoppingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [approvalByProduct, setApprovalByProduct] = useState<Record<string, { id?: string; status: string; error?: string }>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 1, role: "assistant",
    text: "I can help you explore the PUMA Intelligence demo catalogue. Tell me what you need, your budget or preferred size, and I’ll find matching pieces.",
  }]);

  async function sendMessage(value = input) {
    const prompt = value.trim();
    if (!prompt || loading) return;
    setMessages((current) => [...current, { id: Date.now(), role: "user", text: prompt }]);
    setInput("");
    setLoading(true);
    try {
      let result: { text: string; products: Product[]; mode: "ai" | "agent" | "rules" };
      try {
        const response = await fetch("/api/assistant/stream", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        });
        if (response.ok && response.body) {
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let payload: { reply: string; data: Product[]; mode?: string } | null = null;
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const events = buffer.split("\n\n");
            buffer = events.pop() ?? "";
            for (const eventBlock of events) {
              const eventName = eventBlock.match(/^event: (.+)$/m)?.[1];
              const dataLine = eventBlock.match(/^data: (.+)$/m)?.[1];
              if (eventName === "result" && dataLine) payload = JSON.parse(dataLine);
              if (eventName === "error" && dataLine) throw new Error("AI assistant unavailable");
            }
          }
          if (!payload) throw new Error("No assistant response received");
          result = { text: payload.reply, products: payload.data ?? [], mode: payload.mode === "agent" ? "agent" : "ai" };
        } else {
          result = await searchWithRules(prompt);
        }
      } catch {
        result = await searchWithRules(prompt);
      }
      setMessages((current) => [...current, {
        id: Date.now() + 1, role: "assistant", text: result.text,
        products: result.products, mode: result.mode,
      }]);
    } catch {
      setMessages((current) => [...current, {
        id: Date.now() + 1, role: "assistant",
        text: "I couldn't reach the catalogue right now. Please try again in a moment.",
        mode: "rules",
      }]);
    } finally {
      setLoading(false);
    }
  }

  async function requestCartApproval(product: Product) {
    setApprovalByProduct(current => ({ ...current, [product.id]: { status: "CREATING" } }));
    try {
      const response = await fetch("/api/assistant/approvals", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType: "ADD_TO_CART", payload: {
          slug: product.name.toLowerCase().replaceAll(" ", "-"), size: product.sizes[0], quantity: 1,
        } }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Sign in to request a cart action.");
      setApprovalByProduct(current => ({ ...current, [product.id]: { id: payload.id, status: payload.status } }));
    } catch (error) {
      setApprovalByProduct(current => ({ ...current, [product.id]: { status: "ERROR", error: error instanceof Error ? error.message : "Approval request failed." } }));
    }
  }

  async function decideCartApproval(product: Product, approved: boolean) {
    const approval = approvalByProduct[product.id];
    if (!approval?.id) return;
    setApprovalByProduct(current => ({ ...current, [product.id]: { ...approval, status: "PROCESSING" } }));
    try {
      const response = await fetch(`/api/assistant/approvals/${approval.id}/decision`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not process approval.");
      setApprovalByProduct(current => ({ ...current, [product.id]: { ...approval, status: payload.status } }));
    } catch (error) {
      setApprovalByProduct(current => ({ ...current, [product.id]: { ...approval, status: "ERROR", error: error instanceof Error ? error.message : "Approval failed." } }));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  return (
    <div className="assistant-widget">
      {isOpen && (
        <section className="assistant-panel" role="dialog" aria-modal="false" aria-label="PUMA shopping assistant">
          <header className="assistant-header">
            <div className="assistant-avatar">PI</div>
            <div className="assistant-heading">
              <strong>SHOPPING INTELLIGENCE</strong>
              <span><i /> AI QUERY UNDERSTANDING · DEMO MODE</span>
            </div>
            <button type="button" className="assistant-close" onClick={() => setIsOpen(false)} aria-label="Close shopping assistant">×</button>
          </header>
          <div className="assistant-context">
            <span>YOUR PERSONAL PRODUCT FINDER</span>
            <span>02 / INTELLIGENT SEARCH</span>
          </div>
          <div className="assistant-messages" aria-live="polite" aria-relevant="additions">
            {messages.map((message) => (
              <article className={message.role === "user" ? "assistant-message user-message" : "assistant-message"} key={message.id}>
                {message.mode && <span className="assistant-mode-label">{message.mode === "agent" ? "GEMINI FUNCTION CALLING" : message.mode === "ai" ? "GEMINI AI" : "RULE-BASED FALLBACK"}</span>}
                <p>{message.text}</p>
                {message.products && message.products.length > 0 && (
                  <div className="assistant-product-list">
                    {message.products.map((product) => (
                      <div className="assistant-product" key={product.id}>
                        <img className="assistant-product-image" src={product.image} alt={`Stock photograph illustrating ${product.name}`} loading="lazy" />
                        <div className="assistant-product-top">
                          <span>{product.category.toUpperCase()}</span>
                          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                        </div>
                        <h4>{product.name}</h4>
                        <p>{product.color} · Sizes {product.sizes.join(", ")}</p><p className="assistant-photo-credit">Photo: {product.photographer}</p>
                        <div className="assistant-product-links"><a href="#collection" onClick={() => setIsOpen(false)}>VIEW IN COLLECTION ↗</a><a href={product.imageSource} target="_blank" rel="noopener noreferrer">PHOTO SOURCE ↗</a></div>
                        <div className="assistant-approval">
                          {(!approvalByProduct[product.id] || ["ERROR", "REJECTED", "EXPIRED"].includes(approvalByProduct[product.id].status)) && <button type="button" onClick={() => void requestCartApproval(product)}>REQUEST ADD · SIZE {product.sizes[0]}</button>}
                          {approvalByProduct[product.id]?.status === "PENDING" && <><span>CONFIRM ADD TO YOUR SERVER CART · SIZE {product.sizes[0]}</span><button type="button" onClick={() => void decideCartApproval(product, true)}>APPROVE ADD</button><button type="button" onClick={() => void decideCartApproval(product, false)}>REJECT</button></>}
                          {approvalByProduct[product.id]?.status === "APPROVED" && <span className="approval-success">APPROVED · ADDED TO SERVER CART</span>}
                          {["CREATING", "PROCESSING"].includes(approvalByProduct[product.id]?.status ?? "") && <span>PROCESSING…</span>}
                          {approvalByProduct[product.id]?.status === "REJECTED" && <span>REQUEST REJECTED</span>}
                          {approvalByProduct[product.id]?.error && <span className="approval-error">{approvalByProduct[product.id].error}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
            {loading && <div className="assistant-typing"><i /><i /><i /> Understanding your request</div>}
          </div>
          {messages.length === 1 && (
            <div className="assistant-suggestions">
              <span>TRY ASKING</span>
              {suggestions.map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => void sendMessage(suggestion)}>{suggestion} ↗</button>
              ))}
            </div>
          )}
          <form className="assistant-composer" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="assistant-prompt">Describe what you are looking for</label>
            <input id="assistant-prompt" value={input} onChange={(event) => setInput(event.target.value)}
              placeholder="Describe what you're looking for..." maxLength={160} disabled={loading} />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Send message">↑</button>
          </form>
          <p className="assistant-disclaimer">GEMINI-POWERED QUERY UNDERSTANDING WHEN CONFIGURED · RULE-BASED FALLBACK · SYNTHETIC DATA</p>
        </section>
      )}
      <button type="button" className={isOpen ? "assistant-launcher active" : "assistant-launcher"}
        onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen}
        aria-label={isOpen ? "Close shopping assistant" : "Open AI shopping assistant"}>
        <span className="assistant-launcher-mark">✳</span>
        <span>{isOpen ? "CLOSE" : "ASK PUMA AI"}</span>
      </button>
    </div>
  );
}
