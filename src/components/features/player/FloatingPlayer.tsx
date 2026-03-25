/* eslint-disable react-hooks/immutability */
"use client";

import { useRef, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { formatTime } from "@/lib/utils/timeUtils";

type FloatingPlayerProps = {
    videoElement: HTMLVideoElement | null;
    isVisible: boolean;
    onExpand: () => void;
    onClose: () => void;
};

export function FloatingPlayer({ videoElement, isVisible, onExpand, onClose }: FloatingPlayerProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isMounted, setIsMounted] = useState(false);

    // State for UI sync
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [showSpeedMenu, setShowSpeedMenu] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    // Layout state
    const [position, setPosition] = useState({ x: 40, y: 100 });
    const [size, setSize] = useState({ width: 720 });
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);

    const dragStartPos = useRef({ x: 0, y: 0 });
    const resizeStartPos = useRef({ x: 0, width: 0 });

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const defaultWidth = 720;
            const x = Math.max(20, (window.innerWidth / 2) - defaultWidth - 20);
            const videoHeight = defaultWidth * (9 / 16);
            const y = Math.max(80, (window.innerHeight - videoHeight) / 2 - 40);
            setPosition({ x, y });
        }
    }, []);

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

    useEffect(() => {
        if (!videoElement) return;
        const video = videoElement;

        if (isVisible) {
            const wasPlaying = !video.paused;
            const wasMuted = video.muted;
            video.dataset.wasPlayingBeforeFloat = String(wasPlaying);
            video.dataset.wasMutedBeforeFloat = String(wasMuted);
            
            // Pause the main video when floating
            video.pause();
            video.muted = true;
        } else {
            const wasPlaying = video.dataset.wasPlayingBeforeFloat === 'true';
            const wasMuted = video.dataset.wasMutedBeforeFloat === 'true';
            video.muted = wasMuted;
            if (wasPlaying && video.paused) {
                video.play().catch(() => { });
            }
        }
    }, [isVisible, videoElement]);

    const mirrorVideoRef = useRef<HTMLVideoElement>(null);

    // Sync state to internal state for UI
    useEffect(() => {
        if (!isVisible || !videoElement) return;

        setIsPlaying(false); // Initially paused when floating starts (main video is paused)
        setPlaybackRate(videoElement.playbackRate);
        setCurrentTime(videoElement.currentTime);
        setDuration(videoElement.duration || 0);

        const video = mirrorVideoRef.current;
        if (!video) return;

        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleRateChange = () => setPlaybackRate(video.playbackRate);
        const handleTimeUpdate = () => {
            setCurrentTime(video.currentTime);
            if (video.duration) setDuration(video.duration);
        };

        video.addEventListener("play", handlePlay);
        video.addEventListener("pause", handlePause);
        video.addEventListener("ratechange", handleRateChange);
        video.addEventListener("timeupdate", handleTimeUpdate);

        return () => {
            video.removeEventListener("play", handlePlay);
            video.removeEventListener("pause", handlePause);
            video.removeEventListener("ratechange", handleRateChange);
            video.removeEventListener("timeupdate", handleTimeUpdate);
        };
    }, [isVisible, videoElement]);

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.stopPropagation();
        const video = mirrorVideoRef.current;
        if (!video) return;
        const time = parseFloat(e.target.value);
        video.currentTime = time;
        setCurrentTime(time);
        
        // Also sync main video
        if (videoElement) videoElement.currentTime = time;
    };

    const handlePlayPause = (e: React.MouseEvent) => {
        e.stopPropagation();
        const video = mirrorVideoRef.current;
        if (!video) return;
        if (video.paused) {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    };

    const handleSpeedChange = (rate: number, e: React.MouseEvent) => {
        e.stopPropagation();
        const video = mirrorVideoRef.current;
        if (!video) return;
        video.playbackRate = rate;
        if (videoElement) videoElement.playbackRate = rate;
        setShowSpeedMenu(false);
    }

    if (!isMounted || !isVisible || !videoElement) {
        return null;
    }

    const floatingContent = (
        <div
            ref={containerRef}
            className="fixed z-[9999] shadow-2xl shadow-stone-900/50 rounded-lg overflow-hidden border border-stone-700 bg-black select-none font-sans"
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
                    ref={(el) => {
                        (mirrorVideoRef as any).current = el;
                        if (el && videoElement) {
                            // Initial sync when ref is set
                            el.currentTime = videoElement.currentTime;
                            el.playbackRate = videoElement.playbackRate;
                            el.volume = videoElement.volume;
                            const originalMutedState = videoElement.dataset.wasMutedBeforeFloat === 'true';
                            el.muted = originalMutedState;

                            // Sync back to main video periodically
                            const syncInterval = setInterval(() => {
                                if (Math.abs(el.currentTime - videoElement.currentTime) > 0.3) {
                                    videoElement.currentTime = el.currentTime;
                                }
                            }, 500);
                            return () => clearInterval(syncInterval);
                        }
                    }}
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
                <span className="text-[10px] font-mono text-stone-400 min-w-[32px] text-right">{formatTime(currentTime)}</span>
                <input
                    type="range"
                    min="0"
                    max={duration || 0}
                    step="0.1"
                    value={currentTime}
                    onChange={handleSeek}
                    className="flex-1 h-1 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-orange-600 hover:accent-orange-500 hover:h-1.5 transition-all"
                />
                <span className="text-[10px] font-mono text-stone-400 min-w-[32px]">{formatTime(duration)}</span>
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
                            <div className="absolute bottom-full left-0 mb-2 bg-stone-800 rounded shadow-lg border border-stone-700 py-1 flex flex-col min-w-[4rem] z-50">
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
}
