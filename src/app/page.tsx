"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ResultDashboard } from "@/components/demo/ResultDashboard";
import { ArrowLeft, ArrowRight, Video, Sparkles, CheckCircle2, ChevronRight, Play, Network, BookOpen, Download, GraduationCap, Languages } from "lucide-react";
import demoDataZh from "@/lib/demo/data.json";
import demoDataEn from "@/lib/demo/data-en.json";
import { useLanguage } from "@/lib/i18n/LanguageContext";

function GithubIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            stroke="none"
            className={className}
        >
            <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
        </svg>
    );
}

export default function LandingPage() {
    const { locale, setLocale, t } = useLanguage();
    const demoData = locale === "zh" ? demoDataZh : demoDataEn;

    const [step, setStep] = useState<"hero" | "analyzing" | "demo">("hero");
    const [progress, setProgress] = useState(0);
    const [statusIdx, setStatusIdx] = useState(0);
    const [hasSeenAnalysis, setHasSeenAnalysis] = useState(false);

    const STATUS_MESSAGES = [
        { text: t("analyzing.s1"), progress: 15 },
        { text: t("analyzing.s2"), progress: 35 },
        { text: t("analyzing.s3"), progress: 60 },
        { text: t("analyzing.s4"), progress: 85 },
        { text: t("analyzing.s5"), progress: 95 },
        { text: t("analyzing.s6"), progress: 100 },
    ];

    const resetToHome = () => {
        setStep("hero");
        setProgress(0);
        setStatusIdx(0);
    };

    const startAnalysis = () => {
        if (hasSeenAnalysis) {
            setStep("demo");
            return;
        }

        setStep("analyzing");
        let currentProgress = 0;
        const interval = setInterval(() => {
            currentProgress += Math.random() * 15;
            if (currentProgress >= 100) {
                currentProgress = 100;
                clearInterval(interval);
                setStatusIdx(STATUS_MESSAGES.length - 1);
                setHasSeenAnalysis(true);
                setTimeout(() => setStep("demo"), 800);
            }
            setProgress(currentProgress);

            // Update status message based on progress
            const idealIdx = STATUS_MESSAGES.findIndex(m => currentProgress <= m.progress);
            if (idealIdx !== -1) setStatusIdx(idealIdx);
        }, 800);
    };

    return (
        <div className="min-h-screen bg-[#FDFBF7] text-stone-900 selection:bg-orange-100 selection:text-orange-900 no-scrollbar">
            {/* Header / Navbar */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-[#FDFBF7]/80 backdrop-blur-md border-b border-stone-100">
                <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div
                        className="flex items-center gap-2.5 cursor-pointer group"
                        onClick={resetToHome}
                    >
                        <div className="w-9 h-9 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-200 group-hover:scale-105 transition-transform">
                            <Video className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">Video-Helper</span>
                    </div>
                    
                    <div className="flex items-center gap-4 md:gap-8">
                        {/* Language Switcher */}
                        <div className="flex items-center bg-stone-100 rounded-full p-1 border border-stone-200 shadow-inner">
                            <button
                                onClick={() => setLocale("en")}
                                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${locale === "en" ? "bg-white text-orange-600 shadow-sm" : "text-stone-400 hover:text-stone-600"}`}
                            >
                                EN
                            </button>
                            <button
                                onClick={() => setLocale("zh")}
                                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${locale === "zh" ? "bg-white text-orange-600 shadow-sm" : "text-stone-400 hover:text-stone-600"}`}
                            >
                                中
                            </button>
                        </div>

                        <div className="hidden md:flex items-center gap-8 border-l border-stone-200 pl-8">
                            <a
                                href="https://github.com/LDJ-creat/video-helper"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-semibold text-stone-500 hover:text-stone-900 transition-colors flex items-center gap-1.5"
                            >
                                <GithubIcon className="w-4 h-4" />
                                {t("nav.github")}
                            </a>
                            <a
                                href="https://github.com/LDJ-creat/video-helper/releases"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-5 py-2 bg-stone-900 text-white text-sm font-bold rounded-full hover:bg-stone-800 transition-all shadow-md shadow-stone-200"
                            >
                                {t("nav.download")}
                            </a>
                        </div>
                    </div>
                </nav>
            </header>

            <main className="pt-16 no-scrollbar">
                <AnimatePresence mode="wait">
                    {step === "hero" && (
                        <motion.section
                            key="hero"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="max-w-7xl mx-auto px-6 pt-24 pb-32 text-center"
                        >
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 }}
                                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-100 text-orange-700 text-sm font-bold mb-8"
                            >
                                <Sparkles className="w-4 h-4" /> {t("hero.badge")}
                            </motion.div>

                            <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]">
                                {t("hero.title1")} <br />
                                <span className="text-orange-600">{t("hero.title2")}</span>
                            </h1>

                            <p className="max-w-2xl mx-auto text-xl text-stone-500 mb-12 leading-relaxed">
                                {t("hero.description")}
                            </p>

                            {/* Simulated Input Area */}
                            <div className="max-w-3xl mx-auto p-2 bg-white rounded-2xl shadow-2xl shadow-orange-100 border border-stone-100 flex flex-col md:flex-row gap-2">
                                <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-stone-50 rounded-xl border border-stone-100">
                                    <Video className="w-6 h-6 text-orange-600 flex-shrink-0" />
                                    <input
                                        type="text"
                                        readOnly
                                        value="https://www.youtube.com/watch?v=ropkBySLGkQ"
                                        className="bg-transparent border-none focus:outline-none text-stone-600 flex-1 font-medium"
                                    />
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                </div>
                                <button
                                    onClick={startAnalysis}
                                    className="px-8 py-4 bg-orange-600 text-white font-bold rounded-xl hover:bg-orange-700 transition-all shadow-lg shadow-orange-200 flex items-center justify-center gap-2 group"
                                >
                                    {t("hero.startBtn")}
                                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>

                            <div className="mt-8 flex items-center justify-center gap-6 text-sm font-semibold text-stone-400">
                                <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-orange-500" /> {t("hero.demoCheck")}</span>
                            </div>
                        </motion.section>
                    )}

                    {step === "analyzing" && (
                        <motion.section
                            key="analyzing"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="max-w-7xl mx-auto px-6 py-48 text-center"
                        >
                            <div className="max-w-md mx-auto">
                                <div className="relative w-24 h-24 mb-12 mx-auto">
                                    <div className="absolute inset-0 rounded-full border-4 border-orange-100 animate-pulse" />
                                    <div className="absolute inset-0 rounded-full border-t-4 border-orange-600 animate-spin" />
                                    <div className="absolute inset-0 flex items-center justify-center text-orange-600">
                                        <Sparkles className="w-8 h-8" />
                                    </div>
                                </div>

                                <div className="h-[80px] flex items-center justify-center mb-4 overflow-hidden">
                                    <AnimatePresence mode="wait">
                                        <motion.h2
                                            key={statusIdx}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.3 }}
                                            className="text-3xl font-bold"
                                        >
                                            {STATUS_MESSAGES[statusIdx].text}
                                        </motion.h2>
                                    </AnimatePresence>
                                </div>

                                <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden mb-4 border border-stone-200">
                                    <motion.div
                                        className="h-full bg-orange-600"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progress}%` }}
                                        transition={{ duration: 0.5 }}
                                    />
                                </div>
                                <p className="text-lg font-bold text-orange-600">{Math.round(progress)}%</p>
                            </div>
                        </motion.section>
                    )}

                    {step === "demo" && (
                        <motion.section
                            key="demo"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="max-w-7xl mx-auto px-6 py-8"
                        >
                            <div className="mb-6 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={resetToHome}
                                        className="p-2 hover:bg-stone-100 rounded-full transition-colors text-stone-400 hover:text-stone-900"
                                        title={t("demo.backBtn")}
                                    >
                                        <ArrowLeft className="w-6 h-6" />
                                    </button>
                                    <div>
                                        <h2 className="text-2xl font-bold">{t("demo.title")}</h2>
                                        <p className="text-stone-500 text-sm">{t("demo.subtitle")}</p>
                                    </div>
                                </div>
                                <a href="https://github.com/LDJ-creat/video-helper/releases" className="flex items-center gap-2 px-4 py-2 border border-stone-200 rounded-lg text-sm font-semibold hover:bg-stone-50 transition-colors">
                                    <Download className="w-4 h-4" /> {t("demo.downloadApp")}
                                </a>
                            </div>

                            <div className="bg-white rounded-3xl shadow-2xl shadow-orange-100 border border-stone-200 overflow-hidden p-4 min-h-[700px]">
                                <ResultDashboard
                                    projectId="demo-project"
                                    data={demoData as any}
                                />
                            </div>
                        </motion.section>
                    )}
                </AnimatePresence>

                {/* Features Section (Static for aesthetics) */}
                {step === "hero" && (
                    <motion.section
                        className="bg-white border-t border-stone-100 py-24"
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                    >
                        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-left">
                            <div>
                                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-6 border border-orange-100">
                                    <Network className="w-6 h-6 text-orange-600" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{t("features.mindmaps.title")}</h3>
                                <p className="text-stone-500 leading-relaxed">{t("features.mindmaps.desc")}</p>
                            </div>
                            <div>
                                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-6 border border-orange-100">
                                    <BookOpen className="w-6 h-6 text-orange-600" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{t("features.notes.title")}</h3>
                                <p className="text-stone-500 leading-relaxed">{t("features.notes.desc")}</p>
                            </div>
                            <div>
                                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-6 border border-orange-100">
                                    <GraduationCap className="w-6 h-6 text-orange-600" />
                                </div>
                                <h3 className="text-xl font-bold mb-3">{t("features.interaction.title")}</h3>
                                <p className="text-stone-500 leading-relaxed">{t("features.interaction.desc")}</p>
                            </div>
                        </div>
                    </motion.section>
                )}
            </main>

            <footer className="bg-white border-t border-stone-100 py-12 mt-24">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2.5 opacity-50">
                        <Video className="w-5 h-5" />
                        <span className="text-lg font-bold tracking-tight">Video-Helper</span>
                    </div>
                    <p className="text-stone-400 text-sm italic">{t("footer.tagline")}</p>
                    <div className="flex gap-8 text-sm font-semibold text-stone-400">
                        <a
                            href="https://github.com/LDJ-creat/video-helper"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-stone-900 transition-colors"
                        >
                            {t("nav.github")}
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
