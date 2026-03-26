"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Plus, MessageSquare, Loader2, Bot, User } from "lucide-react";
import MarkdownRenderer from "@/components/shared/MarkdownRenderer";
import demoDataZh from "@/lib/demo/data.json";
import demoDataEn from "@/lib/demo/data-en.json";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function AIChat() {
    const { locale, t } = useLanguage();
    const demoData = locale === "zh" ? demoDataZh : demoDataEn;
    const [messages, setMessages] = useState(demoData.chat.initialMessages);
    const [input, setInput] = useState("");
    const [isStreaming, setIsStreaming] = useState(false);
    const [streamedContent, setStreamedContent] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // Scroll to bottom
    useEffect(() => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
        }
    }, [messages, streamedContent]);

    const handleSend = async () => {
        if (!input.trim() || isStreaming) return;

        const userMsg = { id: Date.now().toString(), role: "user", content: input.trim() };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsStreaming(true);
        setStreamedContent("");

        // Simulate "thinking"
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Find mock response
        const userText = userMsg.content.toLowerCase();
        const found = demoData.chat.mockResponses.find(r => 
            r.keywords.some(kw => userText.includes(kw.toLowerCase()))
        );
        const responseText = found ? found.response : demoData.chat.defaultResponse;

        // Simulate "streaming"
        let current = "";
        const chunks = responseText.split("");
        for (const char of chunks) {
            current += char;
            setStreamedContent(current);
            await new Promise(resolve => setTimeout(resolve, 20));
        }

        setIsStreaming(false);
        setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: "assistant", content: responseText }]);
        setStreamedContent("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex h-full bg-stone-50 overflow-hidden relative">
            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col bg-white min-w-0">
                {/* Chat Header */}
                <div className="h-14 2xl:h-20 border-b border-stone-200 flex items-center px-4 2xl:px-8 justify-between bg-white shrink-0">
                    <div className="flex items-center gap-2 2xl:gap-4">
                        <MessageSquare className="w-5 h-5 2xl:w-7 2xl:h-7 text-stone-600" />
                        <span className="font-medium text-stone-700 2xl:text-xl">{t("chat.header")}</span>
                    </div>
                </div>

                {/* Messages */}
                <div
                    ref={scrollContainerRef}
                    className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar"
                >
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex gap-3 2xl:gap-5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            {msg.role === "assistant" && (
                                <div className="w-8 h-8 2xl:w-12 2xl:h-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0 mt-1">
                                    <Bot className="text-orange-600 w-4 h-4 2xl:w-6 2xl:h-6" />
                                </div>
                            )}
                            <div className={`max-w-[85%] rounded-2xl 2xl:rounded-3xl px-5 py-3 2xl:px-8 2xl:py-5 text-sm 2xl:text-lg leading-relaxed shadow-sm ${msg.role === "user"
                                ? "bg-stone-900 text-white rounded-br-none"
                                : "bg-white border border-stone-200 text-stone-800 rounded-bl-none"
                                }`}>
                                {msg.role === "user" ? (
                                    <div className="whitespace-pre-wrap">{msg.content}</div>
                                ) : (
                                    <MarkdownRenderer content={msg.content} />
                                )}
                            </div>
                            {msg.role === "user" && (
                                <div className="w-8 h-8 2xl:w-12 2xl:h-12 rounded-full bg-stone-200 flex items-center justify-center shrink-0 mt-1">
                                    <User className="text-stone-500 w-4 h-4 2xl:w-6 2xl:h-6" />
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Streaming Content Bubble */}
                    {(streamedContent || (isStreaming && !streamedContent)) && (
                        <div className="flex gap-3 2xl:gap-5 justify-start">
                            <div className="w-8 h-8 2xl:w-12 2xl:h-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0 mt-1">
                                <Bot className="text-orange-600 w-4 h-4 2xl:w-6 2xl:h-6" />
                            </div>
                            <div className="max-w-[85%] rounded-2xl 2xl:rounded-3xl rounded-bl-none px-5 py-3 2xl:px-8 2xl:py-5 text-sm 2xl:text-lg leading-relaxed bg-white border border-stone-200 text-stone-800 shadow-sm">
                                <MarkdownRenderer content={streamedContent} isStreaming={isStreaming} />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 2xl:p-6 border-t border-stone-200 bg-stone-50 shrink-0">
                    <div className="relative max-w-4xl 2xl:max-w-6xl mx-auto">
                        <textarea
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={t("chat.placeholder")}
                            className="w-full pl-4 pr-12 py-3 2xl:pl-6 2xl:pr-16 2xl:py-5 rounded-xl 2xl:rounded-2xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none shadow-sm text-sm 2xl:text-xl"
                            rows={1}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!input.trim() || isStreaming}
                            className="absolute right-2 bottom-2 2xl:right-3 2xl:bottom-3 p-2 2xl:p-3 bg-stone-900 text-white rounded-lg 2xl:rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-stone-800 transition-all"
                        >
                            {isStreaming ? <Loader2 className="animate-spin w-4 h-4 2xl:w-6 2xl:h-6" /> : <Send className="w-4 h-4 2xl:w-6 2xl:h-6" />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
