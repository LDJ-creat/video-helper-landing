/* eslint-disable react-hooks/immutability */
"use client";

import { forwardRef, useCallback, useId, useImperativeHandle, useRef, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatTime } from "@/lib/utils/timeUtils";

export type FloatingPlayerRef = {
    seekToSeconds: (timeSeconds: number) => void;
    play: () => void;
    pause: () => void;
};

type FloatingPlayerProps = {
    videoElement: HTMLVideoElement | null;
    isVisible: boolean;
    onExpand: () => void;
    onClose: () => void;
};

export const FloatingPlayer = forwardRef<FloatingPlayerRef, FloatingPlayerProps>(
    ({ videoElement, isVisible, onExpand, onClose }, ref) => {
        const containerRef = useRef<HTMLDivElement>(null);
        const [isMounted, setIsMounted] = useState(false);

        const debugId = useId();
        const log = useCallback((...args: unknown[]) => {
            // Intentionally always-on for debugging per request.
            // If you want to silence this later, gate it with an env flag.
            console.log("[FloatingPlayer]", debugId, ...args);
        }, [debugId]);

        // State for UI sync
        const [isPlaying, setIsPlaying] = useState(false);
        const [playbackRate, setPlaybackRate] = useState(1);
        const [showSpeedMenu, setShowSpeedMenu] = useState(false);
        const [currentTime, setCurrentTime] = useState(0);
        const [duration, setDuration] = useState(0);

        // Layout state
        const [position, setPosition] = useState(() => {
            const defaultWidth = 720;
            if (typeof window === 'undefined') return { x: 40, y: 100 };

            const x = Math.max(20, (window.innerWidth / 2) - defaultWidth - 20);
            const videoHeight = defaultWidth * (9 / 16);
            const y = Math.max(80, (window.innerHeight - videoHeight) / 2 - 40);

            return { x, y };
        });
        const [size, setSize] = useState({ width: 720 });
        const [isDragging, setIsDragging] = useState(false);
        const [isResizing, setIsResizing] = useState(false);

        const dragStartPos = useRef({ x: 0, y: 0 });
        const resizeStartPos = useRef({ x: 0, width: 0 });

        const handleMouseDown = (e: React.MouseEvent) => {
            if ((e.target as HTMLElement).closest('.drag-handle')) {
                setIsDragging(true);
                dragStartPos.current = {
                    x: e.clientX - position.x,
                    y: e.clientY - position.y
                };
            }
        };

        const handleResizeMouseDown = (e: React.MouseEvent) => {
            e.stopPropagation();
            e.preventDefault();
            setIsResizing(true);
            resizeStartPos.current = {
                x: e.clientX,
                width: size.width
            };
        };

        useEffect(() => {
            const handleGlobalMouseMove = (e: MouseEvent) => {
                if (isDragging) {
                    setPosition({
                        x: e.clientX - dragStartPos.current.x,
                        y: e.clientY - dragStartPos.current.y
                    });
                } else if (isResizing) {
                    const deltaX = e.clientX - resizeStartPos.current.x;
                    const newWidth = Math.max(280, Math.min(1200, resizeStartPos.current.width + deltaX));
                    setSize({ width: newWidth });
                }
            };

            const handleGlobalMouseUp = () => {
                if (isDragging) setIsDragging(false);
                if (isResizing) setIsResizing(false);
            };

            if (isDragging || isResizing) {
                document.addEventListener('mousemove', handleGlobalMouseMove);
                document.addEventListener('mouseup', handleGlobalMouseUp);
                return () => {
                    document.removeEventListener('mousemove', handleGlobalMouseMove);
                    document.removeEventListener('mouseup', handleGlobalMouseUp);
                };
            }
        }, [isDragging, isResizing]);

        useEffect(() => {
            setIsMounted(true);
        }, []);

        const mirrorVideoRef = useRef<HTMLVideoElement>(null);
        const lastMirrorWasPlayingRef = useRef(false);
        const userControlledPlaybackRef = useRef(false);

        useImperativeHandle(ref, () => ({
            seekToSeconds: (timeSeconds: number) => {
                const mirrorVideo = mirrorVideoRef.current;
                if (!mirrorVideo) return;
                const safeTime = Number.isFinite(timeSeconds) ? Math.max(0, timeSeconds) : 0;

                log("ref.seekToSeconds", {
                    safeTime,
                    mirrorPaused: mirrorVideo.paused,
                    mirrorReadyState: mirrorVideo.readyState,
                    mainPaused: videoElement?.paused,
                    mainMuted: videoElement?.muted,
                });

                mirrorVideo.currentTime = safeTime;
                setCurrentTime(safeTime);
                if (videoElement) videoElement.currentTime = safeTime;
            },
            play: () => {
                const mirrorVideo = mirrorVideoRef.current;
                if (!mirrorVideo) return;
                userControlledPlaybackRef.current = true;

                log("ref.play (before)", {
                    mirrorPaused: mirrorVideo.paused,
                    mirrorMuted: mirrorVideo.muted,
                    mainPaused: videoElement?.paused,
                    mainMuted: videoElement?.muted,
                });

                mirrorVideo.play().catch(() => { });
            },
            pause: () => {
                const mirrorVideo = mirrorVideoRef.current;
                if (!mirrorVideo) return;
                userControlledPlaybackRef.current = true;

                log("ref.pause (before)", {
                    mirrorPaused: mirrorVideo.paused,
                    mirrorMuted: mirrorVideo.muted,
                    mainPaused: videoElement?.paused,
                    mainMuted: videoElement?.muted,
                });

                mirrorVideo.pause();
            },
        }), [videoElement, log]);

        useEffect(() => {
            if (!videoElement) return;
            const video = videoElement;

            const preventMainPlay = () => {
                // Defensive: if any code calls video.play() while floating is visible,
                // immediately pause it to avoid double decoding or any audio glitches.
                log("main video tried to play -> forced pause", {
                    mainPaused: video.paused,
                    mainMuted: video.muted,
                    mainTime: video.currentTime,
                });
                video.pause();
            };

            if (isVisible) {
                userControlledPlaybackRef.current = false;
                const wasPlaying = !video.paused;
                const wasMuted = video.muted;
                video.dataset.wasPlayingBeforeFloat = String(wasPlaying);
                video.dataset.wasMutedBeforeFloat = String(wasMuted);

                log("visible=true (enter)", {
                    wasPlaying,
                    wasMuted,
                    mainPausedBefore: video.paused,
                    mainMutedBefore: video.muted,
                    mainTime: video.currentTime,
                    mainSrc: video.currentSrc || video.src,
                });

                // Strong guarantee: even if main video plays, it must not output audio.
                video.muted = true;
                video.pause();
                video.addEventListener("play", preventMainPlay);

                log("visible=true (after mute/pause)", {
                    mainPausedAfter: video.paused,
                    mainMutedAfter: video.muted,
                });

                // Seed mirror-state refs from the pre-float state.
                lastMirrorWasPlayingRef.current = wasPlaying;
            } else {
                log("visible=false (exit)", {
                    mainPausedBefore: video.paused,
                    mainMutedBefore: video.muted,
                    mainTime: video.currentTime,
                });

                // Restore main video state when floating player closed/scrolled up
                const wasPlaying = video.dataset.wasPlayingBeforeFloat === "true";
                const wasMuted = video.dataset.wasMutedBeforeFloat === "true";

                // Sync current time back to main video
                const mirrorVideo = mirrorVideoRef.current;
                if (mirrorVideo) {
                    video.currentTime = mirrorVideo.currentTime;
                }

                // Restore audio first so a resumed main video has correct mute state.
                video.muted = wasMuted;

                // Decide whether to resume main playback.
                // - If user explicitly played/paused in the floating player, respect mirror state.
                // - Otherwise, fall back to the pre-float state.
                const shouldResume = userControlledPlaybackRef.current
                    ? lastMirrorWasPlayingRef.current
                    : wasPlaying;

                if (shouldResume && video.paused) {
                    log("restoring main video play()", {
                        shouldResume,
                        byUserControl: userControlledPlaybackRef.current,
                        lastMirrorWasPlaying: lastMirrorWasPlayingRef.current,
                        wasPlaying,
                        wasMuted,
                    });
                    video.play().catch(() => { });
                }

                log("visible=false (after restore)", {
                    mainPausedAfter: video.paused,
                    mainMutedAfter: video.muted,
                    mainTimeAfter: video.currentTime,
                });
            }

            return () => {
                video.removeEventListener("play", preventMainPlay);
            };
        }, [isVisible, videoElement, log]);

        // Initialize/sync mirror video when floating becomes visible.
        // IMPORTANT: Keep side effects out of the <video> ref callback to avoid re-running
        // on every render (currentTime updates re-render frequently).
        useEffect(() => {
            if (!isVisible || !videoElement) return;

            const mirrorVideo = mirrorVideoRef.current;
            if (!mirrorVideo) {
                log("mirror init skipped: mirrorVideoRef is null");
                return;
            }

            const wasMuted = videoElement.dataset.wasMutedBeforeFloat === "true";
            const wasPlaying = videoElement.dataset.wasPlayingBeforeFloat === "true";

            log("mirror init apply", {
                mainSrc: videoElement.currentSrc || videoElement.src,
                mainTime: videoElement.currentTime,
                mainPaused: videoElement.paused,
                mainMuted: videoElement.muted,
                wasMuted,
                wasPlaying,
            });

            // Sync the mirror video with the original
            try {
                mirrorVideo.currentTime = videoElement.currentTime;
            } catch {
                // ignore
            }
            mirrorVideo.playbackRate = videoElement.playbackRate;
            mirrorVideo.volume = videoElement.volume;
            mirrorVideo.muted = wasMuted;

            // Only auto-play once when entering floating mode.
            if (wasPlaying && !userControlledPlaybackRef.current) {
                log("mirror init -> auto-play", { wasPlaying, userControlled: userControlledPlaybackRef.current });
                mirrorVideo.play().catch(() => { });
            }
        }, [isVisible, videoElement, log]);

        // Sync UI state from mirror video
        useEffect(() => {
            if (!isVisible || !videoElement) return;

            // Note: isPlaying reflects the MIRROR video state when floating
            const mirrorVideo = mirrorVideoRef.current;
            if (!mirrorVideo) return;

            setIsPlaying(!mirrorVideo.paused);
            setPlaybackRate(mirrorVideo.playbackRate);
            setCurrentTime(mirrorVideo.currentTime);
            setDuration(mirrorVideo.duration || 0);

            log("mirror sync init", {
                mirrorPaused: mirrorVideo.paused,
                mirrorMuted: mirrorVideo.muted,
                mirrorTime: mirrorVideo.currentTime,
                mirrorDuration: mirrorVideo.duration,
                mirrorSrc: mirrorVideo.currentSrc || mirrorVideo.src,
                mainPaused: videoElement.paused,
                mainMuted: videoElement.muted,
            });

            lastMirrorWasPlayingRef.current = !mirrorVideo.paused;

            const handlePlay = () => {
                lastMirrorWasPlayingRef.current = true;
                setIsPlaying(true);
                log("mirror event: play", {
                    mirrorPaused: mirrorVideo.paused,
                    mirrorMuted: mirrorVideo.muted,
                    mainPaused: videoElement?.paused,
                    mainMuted: videoElement?.muted,
                });
            };
            const handlePause = () => {
                lastMirrorWasPlayingRef.current = false;
                setIsPlaying(false);
                log("mirror event: pause", {
                    mirrorPaused: mirrorVideo.paused,
                    mirrorMuted: mirrorVideo.muted,
                    mainPaused: videoElement?.paused,
                    mainMuted: videoElement?.muted,
                });
            };
            const handleRateChange = () => setPlaybackRate(mirrorVideo.playbackRate);
            const handleTimeUpdate = () => {
                setCurrentTime(mirrorVideo.currentTime);
                if (mirrorVideo.duration) setDuration(mirrorVideo.duration);
                // Sync time BACK to main video so it stays updated
                if (videoElement) videoElement.currentTime = mirrorVideo.currentTime;
            };
            const handleLoadedMetadata = () => {
                if (mirrorVideo.duration) setDuration(mirrorVideo.duration);
            };

            mirrorVideo.addEventListener("play", handlePlay);
            mirrorVideo.addEventListener("pause", handlePause);
            mirrorVideo.addEventListener("ratechange", handleRateChange);
            mirrorVideo.addEventListener("timeupdate", handleTimeUpdate);
            mirrorVideo.addEventListener("loadedmetadata", handleLoadedMetadata);

            const handleMirrorError = () => {
                const mediaError = mirrorVideo.error;
                log("mirror event: error", {
                    code: mediaError?.code,
                    message: (mediaError as unknown as { message?: string } | null)?.message,
                    networkState: mirrorVideo.networkState,
                    readyState: mirrorVideo.readyState,
                });
            };
            const handleMirrorWaiting = () => log("mirror event: waiting", { readyState: mirrorVideo.readyState });
            const handleMirrorStalled = () => log("mirror event: stalled", { readyState: mirrorVideo.readyState });
            const handleMirrorPlaying = () => log("mirror event: playing", { readyState: mirrorVideo.readyState });

            mirrorVideo.addEventListener("error", handleMirrorError);
            mirrorVideo.addEventListener("waiting", handleMirrorWaiting);
            mirrorVideo.addEventListener("stalled", handleMirrorStalled);
            mirrorVideo.addEventListener("playing", handleMirrorPlaying);

            return () => {
                mirrorVideo.removeEventListener("play", handlePlay);
                mirrorVideo.removeEventListener("pause", handlePause);
                mirrorVideo.removeEventListener("ratechange", handleRateChange);
                mirrorVideo.removeEventListener("timeupdate", handleTimeUpdate);
                mirrorVideo.removeEventListener("loadedmetadata", handleLoadedMetadata);

                mirrorVideo.removeEventListener("error", handleMirrorError);
                mirrorVideo.removeEventListener("waiting", handleMirrorWaiting);
                mirrorVideo.removeEventListener("stalled", handleMirrorStalled);
                mirrorVideo.removeEventListener("playing", handleMirrorPlaying);
            };
        }, [isVisible, videoElement, log]);

        const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
            e.stopPropagation();
            const mirrorVideo = mirrorVideoRef.current;
            if (!mirrorVideo) return;
            const time = parseFloat(e.target.value);
            mirrorVideo.currentTime = time;
            setCurrentTime(time);

            // Sync to main video
            if (videoElement) videoElement.currentTime = time;
        };

        const handlePlayPause = (e: React.MouseEvent) => {
            e.stopPropagation();
            const mirrorVideo = mirrorVideoRef.current;
            if (!mirrorVideo) {
                log("click play/pause ignored: mirrorVideoRef is null");
                return;
            }
            userControlledPlaybackRef.current = true;

            log("click play/pause", {
                mirrorPausedBefore: mirrorVideo.paused,
                mirrorMuted: mirrorVideo.muted,
                mirrorReadyState: mirrorVideo.readyState,
                mirrorNetworkState: mirrorVideo.networkState,
                mainPaused: videoElement?.paused,
                mainMuted: videoElement?.muted,
            });

            if (mirrorVideo.paused) {
                mirrorVideo.play().catch(() => { });
            } else {
                mirrorVideo.pause();
            }

            // Note: paused/play state may update async; event listeners above will log final state.
        };

        const handleSpeedChange = (rate: number, e: React.MouseEvent) => {
            e.stopPropagation();
            const mirrorVideo = mirrorVideoRef.current;
            if (!mirrorVideo) return;
            mirrorVideo.playbackRate = rate;
            if (videoElement) videoElement.playbackRate = rate;
            setShowSpeedMenu(false);
        }

        if (!isMounted || !isVisible || !videoElement) {
            return null;
        }

        const floatingContent = (
            <div
                ref={containerRef}
                className="fixed z-9999 shadow-2xl shadow-stone-900/50 rounded-lg overflow-hidden border border-stone-700 bg-black select-none font-sans"
                style={{
                    top: `${position.y}px`,
                    left: `${position.x}px`,
                    width: `${size.width}px`,
                    cursor: isDragging ? 'grabbing' : 'default'
                }}
                onMouseDown={handleMouseDown}
            >
                <div className="drag-handle bg-stone-800 h-6 w-full flex items-center justify-center cursor-grab hover:bg-stone-700 transition-colors group">
                    <div className="w-8 h-1 bg-stone-600 rounded-full group-hover:bg-stone-500" />
                </div>

                <div
                    className="floating-video-container w-full aspect-video bg-black cursor-pointer relative group overflow-hidden"
                    onClick={handlePlayPause}
                >
                    <video
                        src={videoElement.src}
                        className="w-full h-full object-contain"
                        ref={mirrorVideoRef}
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-black/10">
                        {isPlaying ? (
                            <div className="bg-black/40 p-2 rounded-full backdrop-blur-sm"><svg className="w-8 h-8 text-white/90" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg></div>
                        ) : (
                            <div className="bg-black/40 p-2 rounded-full backdrop-blur-sm"><svg className="w-8 h-8 text-white/90" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></div>
                        )}
                    </div>
                </div>

                <div className="bg-stone-900 border-t border-stone-800 px-3 pt-2 pb-1 flex items-center gap-2" onMouseDown={(e) => e.stopPropagation()}>
                    <span className="text-[10px] font-mono text-stone-400 min-w-8 text-right">{formatTime(currentTime)}</span>
                    <input
                        type="range"
                        min="0"
                        max={duration || 0}
                        step="0.1"
                        value={currentTime}
                        onChange={handleSeek}
                        className="flex-1 h-1 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-orange-600 hover:accent-orange-500 hover:h-1.5 transition-all"
                    />
                    <span className="text-[10px] font-mono text-stone-400 min-w-8">{formatTime(duration)}</span>
                </div>

                <div className="bg-stone-900 pl-3 pr-8 pb-2 pt-1 flex items-center justify-between relative">
                    <div className="flex items-center gap-3">
                        <button onClick={handlePlayPause} className="text-white hover:text-orange-500 transition-colors">
                            {isPlaying ? (
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg>
                            ) : (
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                            )}
                        </button>
                        <div className="relative">
                            <button
                                onClick={(e) => { e.stopPropagation(); setShowSpeedMenu(!showSpeedMenu); }}
                                className="text-xs font-medium text-stone-300 hover:text-white bg-stone-800 hover:bg-stone-700 px-1.5 py-0.5 rounded"
                            >
                                {playbackRate}x
                            </button>
                            {showSpeedMenu && (
                                <div className="absolute bottom-full left-0 mb-2 bg-stone-800 rounded shadow-lg border border-stone-700 py-1 flex flex-col min-w-16 z-50">
                                    {[0.5, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                                        <button
                                            key={rate}
                                            onClick={(e) => handleSpeedChange(rate, e)}
                                            className={`px-3 py-1 text-xs text-left hover:bg-stone-700 ${playbackRate === rate ? 'text-orange-500 font-bold' : 'text-stone-300'}`}
                                        >
                                            {rate}x
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={onExpand} className="text-stone-300 hover:text-white transition-colors" title="Expand">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
                        </button>
                        <button onClick={onClose} className="text-stone-400 hover:text-red-400 transition-colors" title="Close"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
                    </div>
                </div>
                <div
                    className="absolute bottom-0 right-0 w-8 h-8 cursor-se-resize flex items-center justify-center bg-stone-800/80 text-stone-400 hover:text-white hover:bg-orange-500/90 rounded-tl-xl backdrop-blur-sm transition-all z-50 shadow-sm border-t border-l border-stone-700/60"
                    onMouseDown={handleResizeMouseDown}
                >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15l-6 6M21 8l-13 13M21 1l-20 20" /></svg>
                </div>
            </div>
        );

        return createPortal(floatingContent, document.body);
    });

FloatingPlayer.displayName = "FloatingPlayer";
