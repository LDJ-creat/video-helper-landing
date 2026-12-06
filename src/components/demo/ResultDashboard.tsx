"use client";

import { useState, useRef, useCallback, useId } from "react";
import { VideoPlayer, VideoPlayerRef } from "../features/player/VideoPlayer";
import { MindmapEditor } from "../features/editor/MindmapEditor";
import { NoteEditor, NoteEditorRef } from "../features/editor/NoteEditor";
import { FloatingPlayer, type FloatingPlayerRef } from "../features/player/FloatingPlayer";
import { AIChat } from "../features/editor/AIChat";
import { ExercisesCanvas } from "../features/editor/ExercisesCanvas";
import { ContentBlock, Mindmap } from "@/lib/contracts/resultTypes";
import { MessageSquare, BrainCircuit, Layout } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface ResultDashboardProps {
    data: {
        mindmap: Mindmap;
        content_blocks: ContentBlock[];
    };
    projectId: string;
}

export function ResultDashboard({ data, projectId }: ResultDashboardProps) {
    const { locale, t } = useLanguage();
    const [activeTab, setActiveTab] = useState<"mindmap" | "chat" | "exercises">("mindmap");
    const [isFloatingVisible, setIsFloatingVisible] = useState(false);
    const [isDismissed, setIsDismissed] = useState(false);

    const videoPlayerRef = useRef<VideoPlayerRef>(null);
    const floatingPlayerRef = useRef<FloatingPlayerRef>(null);
    const noteEditorRef = useRef<NoteEditorRef>(null);
    const playerContainerRef = useRef<HTMLDivElement>(null);
    const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);

    const debugId = useId();
    const log = useCallback((...args: unknown[]) => {
        console.log("[ResultDashboard]", debugId, ...args);
    }, [debugId]);

    const videoPlayerCallbackRef = useCallback((instance: VideoPlayerRef | null) => {
        videoPlayerRef.current = instance;
        const element = instance?.getVideoElement() ?? null;
        setVideoElement(element);

        log("VideoPlayer ref", {
            hasInstance: !!instance,
            hasVideoElement: !!element,
            src: element?.currentSrc || element?.src,
        });
    }, [log]);

    // Intersection Observer for Floating Player
    const playerContainerCallbackRef = useCallback((element: HTMLDivElement | null) => {
        if (!element) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                log("IO", {
                    isIntersecting: entry.isIntersecting,
                    top: Math.round(entry.boundingClientRect.top),
                    bottom: Math.round(entry.boundingClientRect.bottom),
                    ratio: entry.intersectionRatio,
                    dismissed: isDismissed,
                });

                if (!entry.isIntersecting && entry.boundingClientRect.top < 0 && !isDismissed) {
                    log("set floating visible = true");
                    setIsFloatingVisible(true);
                } else if (entry.isIntersecting) {
                    log("set floating visible = false");
                    setIsFloatingVisible(false);
                }
            },
            { threshold: 0 }
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [isDismissed, log]);

    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

    // Data Mapping
    const processedContentBlocks = data.content_blocks.map(block => ({
        ...block,
        highlights: block.highlights.map(h => ({
            ...h,
            keyframes: (h.keyframes || []).map(kf => ({
                ...kf,
                contentUrl: `${basePath}/demo/kf_${kf.assetId.substring(0, 8)}.jpg` // Match our renamed files
            }))
        }))
    }));

    const scrollNoteEditor = (blockId: string, highlightId?: string, retry = 1) => {
        if (!noteEditorRef.current && retry > 0) {
            log("NoteEditor ref not ready, retrying", { blockId, highlightId, retry });
            setTimeout(() => scrollNoteEditor(blockId, highlightId, retry - 1), 150);
            return;
        }

        if (!noteEditorRef.current) {
            log("NoteEditor ref missing after retry", { blockId, highlightId });
            return;
        }

        log("[ResultDashboard] scrollNoteEditor", { blockId, highlightId });
        if (highlightId) {
            noteEditorRef.current.scrollToHighlight(highlightId);
        } else {
            noteEditorRef.current.scrollToBlock(blockId);
        }
    };

    const handleMindmapNavigation = (targetBlockId: string, targetHighlightId?: string) => {
        log("Mindmap navigation", { targetBlockId, targetHighlightId });

        // 保证在移动端或窄屏时也能看见目标内容（如需要可解开）
        // setActiveTab("mindmap");

        if (!targetBlockId && !targetHighlightId) return;

        scrollNoteEditor(targetBlockId, targetHighlightId);
    };

    const handleSeek = (timeMs: number) => {
        // When the floating player is visible, drive playback via the floating mirror.
        // Otherwise, drive the main VideoPlayer.
        if (isFloatingVisible) {
            const timeSeconds = timeMs / 1000;

            log("navigate -> floating", { timeMs, timeSeconds });
            floatingPlayerRef.current?.seekToSeconds(timeSeconds);
            floatingPlayerRef.current?.play();
            return;
        }

        log("navigate -> main", { timeMs });

        videoPlayerRef.current?.seekTo(timeMs);
        videoPlayerRef.current?.play();
    };

    const handleExpand = () => {
        playerContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        setIsFloatingVisible(false);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-screen pb-20 font-sans animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Left Pane: Tabs (Mindmap | Chat | Exercises) */}
            <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col shadow-sm">

                {/* Tab Header */}
                <div className="flex border-b border-stone-200 bg-stone-50/50">
                    <button
                        onClick={() => setActiveTab("mindmap")}
                        className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === "mindmap"
                            ? "border-orange-500 text-orange-700 bg-white"
                            : "border-transparent text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                            }`}
                    >
                        <BrainCircuit className="w-4 h-4" /> {t("dashboard.mindmap")}
                    </button>
                    <button
                        onClick={() => setActiveTab("chat")}
                        className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === "chat"
                            ? "border-orange-500 text-orange-700 bg-white"
                            : "border-transparent text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                            }`}
                    >
                        <MessageSquare className="w-4 h-4" /> {t("dashboard.chat")}
                    </button>
                    <button
                        onClick={() => setActiveTab("exercises")}
                        className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === "exercises"
                            ? "border-orange-500 text-orange-700 bg-white"
                            : "border-transparent text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                            }`}
                    >
                        <Layout className="w-4 h-4" /> {t("dashboard.exercises")}
                    </button>
                </div>

                {/* Tab Content */}
                <div className="flex-1 relative overflow-hidden">
                    {activeTab === "mindmap" && (
                        <MindmapEditor
                            key={`mindmap-${locale}`}
                            projectId={projectId}
                            resultId="demo"
                            initialMindmap={data.mindmap}
                            onNodeNavigation={handleMindmapNavigation}
                        />
                    )}
                    {activeTab === "chat" && <AIChat />}
                    {activeTab === "exercises" && <ExercisesCanvas />}
                </div>
            </div>

            {/* Right Pane: Video + Note - Independent Scroll */}
            <div className="flex flex-col space-y-6 lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] overflow-y-auto pb-10 no-scrollbar">
                {/* Video Player Container */}
                <div
                    ref={playerContainerCallbackRef}
                    className={`shrink-0 bg-black rounded-xl overflow-hidden shadow-lg border border-stone-800 transition-opacity duration-300 ${isFloatingVisible ? 'opacity-20 pointer-events-none grayscale' : 'opacity-100'}`}
                >
                    <div ref={playerContainerRef}>
                        <VideoPlayer
                            ref={videoPlayerCallbackRef}
                            src={`${basePath}/demo/source.mp4`}
                        />
                    </div>
                </div>

                {/* Note Editor */}
                <div className="bg-white rounded-xl border border-stone-200 shadow-sm flex-none flex flex-col min-h-125">
                    <NoteEditor
                        key={`note-${locale}`}
                        ref={noteEditorRef}
                        projectId={projectId}
                        resultId="demo"
                        contentBlocks={processedContentBlocks}
                        onBlockNavigation={handleSeek}
                    />
                </div>
            </div>

            {/* Floating Player */}
            <FloatingPlayer
                ref={floatingPlayerRef}
                videoElement={videoElement}
                isVisible={isFloatingVisible}
                onExpand={handleExpand}
                onClose={() => {
                    setIsDismissed(true);
                    setIsFloatingVisible(false);
                }}
            />
        </div>
    );
}
