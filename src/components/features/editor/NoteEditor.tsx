"use client";

import { useEditor, EditorContent, JSONContent, ReactNodeViewRenderer, NodeViewWrapper, NodeViewContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Heading } from '@tiptap/extension-heading';
import { Paragraph } from '@tiptap/extension-paragraph';
import { Underline } from '@tiptap/extension-underline';
import { Highlight as TiptapHighlight } from '@tiptap/extension-highlight';
import { Link } from '@tiptap/extension-link';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { Typography } from '@tiptap/extension-typography';
import { Placeholder } from '@tiptap/extension-placeholder';
import { TextAlign } from '@tiptap/extension-text-align';
import { Extension } from '@tiptap/react';
import { useEffect, useRef, useState, useCallback, useImperativeHandle, forwardRef } from "react";
import { ContentBlock, Highlight, Keyframe } from "@/lib/contracts/resultTypes";
import { TextSelection } from "@tiptap/pm/state";

// Mock translations
const t_mock = (key: string) => {
    const messages: Record<string, string> = {
        "jumpToVideo": "Jump to Video",
        "addImage": "Add Keyframe",
        "keyframe": "Keyframe Image",
        "removeImage": "Remove Image",
        "zoomedAlt": "Zoomed Keyframe",
        "editorTitle": "Interactive Summary",
        "words": "words",
        "saving": "Saving...",
        "saved": "Saved",
        "saveFailed": "Save Failed",
        "loading": "Loading editor..."
    };
    return messages[key] || key;
};

const AUTOSAVE_DELAY_MS = 2000;

// BlockAttributes Extension
const BlockAttributes = Extension.create({
    name: 'blockAttributes',
    addGlobalAttributes() {
        return [
            {
                types: ['heading'],
                attributes: {
                    blockId: { default: null, keepOnSplit: false, renderHTML: attrs => ({ 'data-block-id': attrs.blockId }) },
                    startMs: { default: null, renderHTML: attrs => ({ 'data-start-ms': attrs.startMs }) },
                    endMs: { default: null, renderHTML: attrs => ({ 'data-end-ms': attrs.endMs }) },
                },
            },
            {
                types: ['paragraph'],
                attributes: {
                    highlightId: { default: null, keepOnSplit: false, renderHTML: attrs => ({ 'data-highlight-id': attrs.highlightId }) },
                    timeMs: { default: null, renderHTML: attrs => ({ 'data-time-ms': attrs.timeMs }) },
                    keyframes: {
                        default: [],
                        parseHTML: element => {
                            const attr = element.getAttribute('data-keyframes');
                            return attr ? JSON.parse(attr) : [];
                        },
                        renderHTML: attrs => ({ 'data-keyframes': JSON.stringify(attrs.keyframes) })
                    },
                },
            },
        ];
    },
});

export interface NoteEditorProps {
    projectId: string;
    resultId?: string;
    contentBlocks: ContentBlock[];
    onSaveSuccess?: () => void;
    onSaveError?: (error: Error) => void;
    onBlockNavigation?: (timeMs: number) => void;
}

export interface NoteEditorRef {
    scrollToBlock: (blockId: string) => void;
    scrollToHighlight: (highlightId: string) => void;
}

const EnterInParagraph = Extension.create({
    name: 'enterInParagraph',
    addKeyboardShortcuts() {
        return {
            Enter: ({ editor }) => {
                const { selection } = editor.state;
                if (selection.$from.parent.type.name === 'paragraph') {
                    return editor.commands.setHardBreak();
                }
                return false;
            },
        };
    },
});

const NavigationExtension = Extension.create({
    name: 'navigation',
    addStorage() { return { onNavigate: null as ((ms: number) => void) | null }; },
    addCommands() {
        return {
            navigateToTime: (timeMs: number) => ({ editor }: any) => {
                const navStorage = editor.storage?.navigation;
                if (navStorage?.onNavigate) {
                    navStorage.onNavigate(timeMs);
                    return true;
                }
                return false;
            }
        } as any;
    },
});

/* ── React Node Views ── */

const HeadingBlock = ({ node, editor, HTMLAttributes }: any) => {
    const hasTime = node.attrs.startMs !== null && node.attrs.startMs !== undefined;
    const blockId = node?.attrs?.blockId as string | null | undefined;

    return (
        <NodeViewWrapper
            {...HTMLAttributes}
            data-block-id={blockId ?? undefined}
            className={`flex items-baseline gap-3 group px-4 transition-colors rounded-lg hover:bg-stone-50/80 mt-8 scroll-mt-24 ${HTMLAttributes?.class ?? ''}`.trim()}
        >
            <div
                contentEditable={false}
                className={`flex-shrink-0 w-8 flex justify-center items-center h-7 ${hasTime ? 'cursor-pointer' : 'pointer-events-none'}`}
            >
                {hasTime && (
                    <div className="p-1 rounded-full text-stone-300 hover:text-orange-500 hover:bg-orange-50 transition-all opacity-0 group-hover:opacity-100" 
                        title={t_mock("jumpToVideo")} onClick={() => editor.commands.navigateToTime(node.attrs.startMs)}>
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                    </div>
                )}
            </div>
            <NodeViewContent className="flex-1 font-bold text-stone-900 text-xl xl:text-2xl" />
        </NodeViewWrapper>
    );
};

const ParagraphBlock = ({ node, updateAttributes, editor, getPos, HTMLAttributes }: any) => {
    const highlightIndex = (() => {
        if (!editor || typeof getPos !== 'function') return null;
        try {
            const pos = getPos();
            const doc = editor.state.doc;
            let idx = 0;
            let found = false;
            let offset = 0;
            doc.content.forEach((n: any) => {
                if (found) return;
                if (n.type.name === 'heading') {
                    idx = 0;
                } else if (n.type.name === 'paragraph') {
                    idx += 1;
                    if (offset === pos) found = true;
                }
                offset += n.nodeSize;
            });
            return found ? idx : null;
        } catch { return null; }
    })();
    const hasTime = node.attrs.timeMs !== null && node.attrs.timeMs !== undefined;
    const keyframes = (node.attrs.keyframes || []) as Keyframe[];
    const highlightId = node?.attrs?.highlightId as string | null | undefined;
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);

    return (
        <>
            <NodeViewWrapper
                {...HTMLAttributes}
                data-highlight-id={highlightId ?? undefined}
                className={`flex items-start gap-3 xl:gap-4 group px-4 transition-colors rounded-lg hover:bg-stone-50/50 mb-6 relative scroll-mt-24 ${HTMLAttributes?.class ?? ''}`.trim()}
            >
                <div
                    contentEditable={false}
                    className={`flex-shrink-0 mt-1 w-8 flex flex-col items-center gap-1.5`}
                >
                    <div
                        className={`flex justify-center items-center h-6 w-full ${hasTime ? 'cursor-pointer' : ''}`}
                        onClick={hasTime ? () => editor.commands.navigateToTime(node.attrs.timeMs) : undefined}
                    >
                        {hasTime && (
                            <div className="p-1 rounded-full text-stone-400 hover:text-orange-600 hover:bg-orange-50 transition-all opacity-0 group-hover:opacity-100" title={t_mock("jumpToVideo")}>
                                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex-1 min-w-0">
                    {keyframes.length > 0 && (
                        <div contentEditable={false} className="mb-4 flex flex-col gap-4 select-none">
                            {keyframes.map((kf: Keyframe, idx: number) => (
                                <div key={kf.assetId || idx} className="relative group/image w-full max-w-2xl">
                                    <img
                                        src={kf.contentUrl}
                                        alt={t_mock("keyframe")}
                                        className="rounded-lg border border-stone-200 shadow-sm w-full h-auto object-cover bg-stone-50 cursor-zoom-in hover:opacity-95 transition-opacity"
                                        draggable={false}
                                        onClick={() => setZoomedImage(kf.contentUrl)}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                    <div className="flex items-baseline gap-2 xl:gap-2.5">
                        {highlightIndex !== null && (
                            <span contentEditable={false} className="flex-shrink-0 text-sm xl:text-base font-semibold text-stone-400 select-none leading-relaxed mt-0.5 xl:mt-1">{highlightIndex}.</span>
                        )}
                        <NodeViewContent className="flex-1 text-stone-800 text-lg xl:text-xl leading-relaxed outline-none" />
                    </div>
                </div>
            </NodeViewWrapper>

            {zoomedImage && (
                <div
                    className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 backdrop-blur-md p-8 animate-in fade-in duration-200"
                    onClick={() => setZoomedImage(null)}
                >
                    <img
                        src={zoomedImage}
                        alt={t_mock("zoomedAlt")}
                        className="max-w-full max-h-full object-contain rounded-lg shadow-2xl cursor-zoom-out"
                        onClick={(e) => { e.stopPropagation(); setZoomedImage(null); }}
                    />
                </div>
            )}
        </>
    );
};

const CustomHeading = Heading.extend({
    addNodeView() { return ReactNodeViewRenderer(HeadingBlock); },
}).configure({ levels: [1, 2, 3] });

const CustomParagraph = Paragraph.extend({
    addNodeView() { return ReactNodeViewRenderer(ParagraphBlock); },
});

function blocksToTiptap(blocks: ContentBlock[]): JSONContent {
    const content: JSONContent[] = [];
    (blocks || []).forEach((block: ContentBlock) => {
        content.push({
            type: 'heading',
            attrs: { level: 2, blockId: block.blockId, startMs: block.startMs, endMs: block.endMs },
            content: [{ type: 'text', text: block.title }]
        });
        block.highlights.forEach((h: Highlight) => {
            content.push({
                type: 'paragraph',
                attrs: { highlightId: h.highlightId, timeMs: h.startMs, keyframes: h.keyframes || [] },
                content: [{ type: 'text', text: h.text }]
            });
        });
    });
    return { type: 'doc', content };
}

export const NoteEditor = forwardRef<NoteEditorRef, NoteEditorProps>(({
    projectId,
    contentBlocks,
    onSaveSuccess,
    onSaveError,
    onBlockNavigation,
}, ref) => {
    const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
    const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
    const hasPendingChangesRef = useRef(false);

    const animateScrollTop = useCallback((container: HTMLElement, targetTop: number, durationMs = 420) => {
        const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const maxTop = container.scrollHeight - container.clientHeight;
        const clampedTarget = Math.max(0, Math.min(targetTop, Math.max(0, maxTop)));
        if (reducedMotion || durationMs <= 0 || Math.abs(clampedTarget - container.scrollTop) < 2) {
            container.scrollTop = clampedTarget;
            return;
        }
        container.scrollTo({ top: clampedTarget, behavior: 'smooth' });
    }, []);

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({ heading: false, paragraph: false }),
            CustomHeading,
            CustomParagraph,
            BlockAttributes,
            NavigationExtension,
            EnterInParagraph,
            Underline, TiptapHighlight, Link, TaskList, TaskItem, Typography, Placeholder, TextAlign
        ],
        content: blocksToTiptap(contentBlocks),
        onUpdate: () => {
            hasPendingChangesRef.current = true;
            if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
            saveTimerRef.current = setTimeout(() => {
                setSaveStatus("saving");
                setTimeout(() => {
                    setSaveStatus("saved");
                    hasPendingChangesRef.current = false;
                    onSaveSuccess?.();
                    setTimeout(() => setSaveStatus("idle"), 3000);
                }, 500);
            }, AUTOSAVE_DELAY_MS);
        },
        editorProps: {
            attributes: { class: "prose prose-stone prose-lg max-w-none focus:outline-none min-h-[300px] px-2 py-3 xl:px-4 xl:py-5" },
        },
    });

    useEffect(() => {
        if (editor && onBlockNavigation) {
            (editor.storage as any).navigation.onNavigate = onBlockNavigation;
        }
    }, [editor, onBlockNavigation]);

    useImperativeHandle(ref, () => ({
        scrollToBlock: (blockId: string) => {
            const element = document.querySelector(`[data-block-id="${blockId}"]`) as HTMLElement;
            if (element) {
                const container = element.closest('.overflow-y-auto') as HTMLElement || document.scrollingElement;
                if (container) {
                    const topPos = element.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
                    const finalTop = topPos - 24;
                    animateScrollTop(container, finalTop);
                }
            }
        },
        scrollToHighlight: (highlightId: string) => {
            const element = document.querySelector(`[data-highlight-id="${highlightId}"]`) as HTMLElement;
            if (element) {
                const container = element.closest('.overflow-y-auto') as HTMLElement || document.scrollingElement;
                if (container) {
                    const topPos = element.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
                    const finalTop = topPos - (container.clientHeight / 2) + (element.clientHeight / 2);
                    animateScrollTop(container, finalTop);
                }
            }
        },
    }));

    if (!editor) return <div className="p-8 text-stone-400 font-sans">{t_mock("loading")}</div>;

    return (
        <div className="flex flex-col bg-white overflow-hidden rounded-xl border border-stone-200 shadow-sm font-sans h-full">
            <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3 xl:px-6 xl:py-4 bg-white sticky top-0 z-10">
                <div className="text-base xl:text-lg font-bold text-stone-800">
                    {t_mock("editorTitle")}
                </div>
                <div className="flex items-center gap-2 text-sm">
                    {saveStatus === "saving" && <span className="text-stone-400">{t_mock("saving")}</span>}
                    {saveStatus === "saved" && <span className="text-orange-600 flex items-center gap-1">✓ {t_mock("saved")}</span>}
                </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-white no-scrollbar">
                <EditorContent editor={editor} />
            </div>
        </div>
    );
});

NoteEditor.displayName = "NoteEditor";
