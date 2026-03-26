"use client";

import { useState } from "react";
import { Loader2, CheckCircle2, XCircle, BrainCircuit, RefreshCw, History, ChevronRight, Calendar, BookOpen, PlusCircle } from "lucide-react";
import demoDataZh from "@/lib/demo/data.json";
import demoDataEn from "@/lib/demo/data-en.json";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function ExercisesCanvas() {
    const { locale, t } = useLanguage();
    const demoData = locale === "zh" ? demoDataZh : demoDataEn;

    // State
    const [quiz, setQuiz] = useState<any>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [answers, setAnswers] = useState<Record<string, { userAnswer: string; isCorrect: boolean }>>({});
    const [quizFinished, setQuizFinished] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    // Handlers
    const handleGenerate = async () => {
        setIsGenerating(true);
        setQuiz(null);
        setQuizFinished(false);
        setAnswers({});
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setShowFeedback(false);
        
        // Simulate generation
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        setQuiz({
            sessionId: "demo-" + Date.now(),
            items: demoData.exercises.questions
        });
        setIsGenerating(false);
    };

    const handleOptionSelect = (option: string) => {
        if (showFeedback) return;
        setSelectedOption(option);
    };

    const handleSubmitAnswer = () => {
        if (!quiz || !selectedOption) return;

        const currentQ = quiz.items[currentQuestionIndex];
        const isCorrect = selectedOption === currentQ.correctAnswer;

        setAnswers(prev => ({
            ...prev,
            [currentQ.questionHash]: { userAnswer: selectedOption, isCorrect }
        }));

        setShowFeedback(true);
    };

    const handleNext = () => {
        if (!quiz) return;

        if (currentQuestionIndex < quiz.items.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setSelectedOption(null);
            setShowFeedback(false);
        } else {
            setQuizFinished(true);
        }
    };

    const startNewQuiz = () => {
        setQuiz(null);
        setQuizFinished(false);
        setAnswers({});
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setShowFeedback(false);
    };

    // -- Renders --

    const renderSidebar = () => (
        <div className={`
            fixed inset-y-0 left-0 z-20 bg-stone-50 border-r border-stone-200 transform transition-all duration-300 ease-in-out
            ${isSidebarOpen ? "translate-x-0 w-80 lg:w-64" : "-translate-x-full lg:translate-x-0 lg:w-0 lg:border-none lg:overflow-hidden"}
            lg:relative lg:flex lg:flex-col lg:shrink-0
        `}>
            <div className={`flex flex-col h-full w-80 lg:w-64 ${!isSidebarOpen && "lg:invisible"}`}>
                <div className="p-4 border-b border-stone-200 flex items-center justify-between">
                    <h3 className="font-semibold text-stone-700 flex items-center gap-2">
                        <History size={18} />
                        {t("exercises.history")}
                    </h3>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    <button
                        type="button"
                        onClick={startNewQuiz}
                        className="w-full text-left p-3 rounded-lg border border-dashed border-stone-300 hover:border-orange-500 hover:bg-orange-50 text-stone-600 hover:text-orange-600 transition-all flex items-center gap-2 mb-4 group"
                    >
                        <div className="bg-stone-100 group-hover:bg-orange-100 p-1.5 rounded-md">
                            <BrainCircuit size={16} />
                        </div>
                        <span>{t("exercises.startNew")}</span>
                    </button>

                    {demoData.exercises.sessions.map((session: any) => (
                        <div
                            key={session.id}
                            className="w-full text-left p-3 rounded-lg border bg-white border-stone-100 opacity-60 pointer-events-none"
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className="text-sm font-medium text-stone-500">
                                    {new Date(session.updatedAtMs).toLocaleDateString()}
                                </span>
                                <span className="text-xs px-1.5 py-0.5 rounded bg-green-100 text-green-700">
                                    {session.score}{t("exercises.score")}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderSummary = () => {
        if (!quiz) return null;
        const correctCount = Object.values(answers).filter(a => a.isCorrect).length;
        const total = quiz.items.length;
        const score = Math.round((correctCount / total) * 100);

        return (
            <div className="flex flex-col items-center justify-center p-8 h-full bg-stone-50">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 text-center max-w-sm w-full">
                    <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 size={40} className="text-orange-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-stone-900 mb-2">{t("exercises.finished")}</h3>
                    <div className="text-5xl font-black text-stone-900 mb-2">{score}<span className="text-2xl text-stone-400 font-normal">{t("exercises.score")}</span></div>
                    <p className="text-stone-500 mb-8">
                        {t("exercises.correctCount", { correct: correctCount, total: total })}
                    </p>

                    <button
                        type="button"
                        onClick={handleGenerate}
                        className="w-full py-3 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 transition-all flex items-center justify-center gap-2"
                    >
                        <RefreshCw size={18} />
                        {t("exercises.tryAgain")}
                    </button>
                </div>
            </div>
        );
    };

    const renderStartScreen = () => (
        <div className="flex flex-col items-center justify-center p-8 h-full text-center bg-stone-50">
            <div className="w-16 h-16 2xl:w-24 2xl:h-24 bg-white rounded-2xl 2xl:rounded-3xl shadow-sm border border-stone-100 flex items-center justify-center mb-6 2xl:mb-8 text-orange-600">
                <BrainCircuit className="w-8 h-8 2xl:w-12 2xl:h-12" />
            </div>
            <h3 className="text-xl 2xl:text-3xl font-bold text-stone-900 mb-2 2xl:mb-4">{t("exercises.canvasTitle")}</h3>
            <p className="text-stone-500 max-w-sm 2xl:max-w-2xl 2xl:text-xl mb-8 2xl:mb-12 leading-relaxed">
                {t("exercises.canvasDesc")}
            </p>

            <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full max-w-xs py-3 2xl:py-5 bg-stone-900 text-white rounded-xl 2xl:rounded-2xl font-medium text-base 2xl:text-xl hover:bg-stone-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-stone-900/10"
            >
                {isGenerating ? <Loader2 className="animate-spin w-4 h-4 2xl:w-6 2xl:h-6" /> : <RefreshCw className="w-4 h-4 2xl:w-6 2xl:h-6" />}
                {t("exercises.generateBtn")}
            </button>
        </div>
    );

    // Main Content Logic
    let mainContent;
    if (isGenerating) {
        mainContent = (
            <div className="flex flex-col items-center justify-center h-full bg-stone-50">
                <Loader2 size={32} className="animate-spin text-orange-500 mb-4" />
                <p className="text-stone-500 animate-pulse font-medium">{t("exercises.generating")}</p>
            </div>
        );
    } else if (quizFinished) {
        mainContent = renderSummary();
    } else if (quiz) {
        const currentQ = quiz.items[currentQuestionIndex];
        const isLastQuestion = currentQuestionIndex === quiz.items.length - 1;
        mainContent = (
            <div className="h-full flex flex-col bg-stone-50 overflow-hidden">
                <div className="bg-white border-b border-stone-200 px-6 py-4 2xl:px-10 2xl:py-6 flex justify-between items-center shadow-sm z-10">
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={startNewQuiz}
                            className="text-stone-400 hover:text-orange-600 transition-colors flex items-center gap-1 2xl:gap-2 text-xs 2xl:text-lg font-medium"
                        >
                            <PlusCircle className="w-4 h-4 2xl:w-6 2xl:h-6" />
                            <span>{t("exercises.restart")}</span>
                        </button>
                        <div className="w-px h-4 2xl:h-6 bg-stone-200" />
                        <span className="text-sm 2xl:text-lg font-bold text-stone-400 uppercase tracking-wider">
                            Q<span className="text-stone-900">{currentQuestionIndex + 1}</span> / {quiz.items.length}
                        </span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-12 2xl:p-16 no-scrollbar">
                    <div className="max-w-3xl 2xl:max-w-5xl mx-auto space-y-8 2xl:space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h2 className="text-xl 2xl:text-2xl font-semibold text-stone-900 leading-relaxed">
                            {currentQ.question}
                        </h2>

                        <div className="space-y-4 2xl:space-y-6">
                            {currentQ.options.map((option: any, idx: number) => {
                                const isSelected = selectedOption === option;
                                const isCorrectAnswer = option === currentQ.correctAnswer;
                                const isUserWrong = showFeedback && isSelected && !isCorrectAnswer;

                                let borderClass = "border-stone-200 hover:border-stone-300 hover:bg-stone-50";
                                let bgClass = "bg-white";
                                let icon = null;

                                if (isSelected) {
                                    borderClass = "border-orange-500 ring-2 ring-orange-500/20";
                                    bgClass = "bg-orange-50/50";
                                }

                                if (showFeedback) {
                                    if (isCorrectAnswer) {
                                        borderClass = "border-green-500 bg-green-50/50 ring-2 ring-green-500/20";
                                        icon = <CheckCircle2 className="text-green-600" size={20} />;
                                    } else if (isUserWrong) {
                                        borderClass = "border-red-500 bg-red-50/50 ring-2 ring-red-500/20";
                                        icon = <XCircle className="text-red-600" size={20} />;
                                    } else {
                                        borderClass = "border-stone-200 opacity-60";
                                    }
                                }

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleOptionSelect(option)}
                                        disabled={showFeedback}
                                        className={`w-full text-left p-5 2xl:p-8 rounded-2xl 2xl:rounded-3xl border-2 transition-all flex justify-between items-center group ${borderClass} ${bgClass}`}
                                    >
                                        <div className="flex items-center gap-3 2xl:gap-5">
                                            <span className={`
                                                w-6 h-6 2xl:w-10 2xl:h-10 rounded-full border-2 flex items-center justify-center text-xs 2xl:text-lg font-bold transition-colors
                                                ${isSelected ? "border-orange-500 text-orange-600" : "border-stone-300 text-stone-400 group-hover:border-stone-400"}
                                                ${showFeedback && isCorrectAnswer ? "border-green-500 text-green-600 bg-green-100" : ""}
                                                ${showFeedback && isUserWrong ? "border-red-500 text-red-600 bg-red-100" : ""}
                                            `}>
                                                {String.fromCharCode(65 + idx)}
                                            </span>
                                            <span className="text-stone-800 text-sm 2xl:text-lg font-medium">{option}</span>
                                        </div>
                                        {icon && <div className="[&>svg]:w-5 [&>svg]:h-5 2xl:[&>svg]:w-8 2xl:[&>svg]:h-8">{icon}</div>}
                                    </button>
                                );
                            })}
                        </div>

                        {showFeedback && (
                            <div className="p-6 2xl:p-10 bg-blue-50/80 border border-blue-100 rounded-2xl 2xl:rounded-3xl text-blue-900 text-xs 2xl:text-lg leading-relaxed animate-in fade-in slide-in-from-bottom-2 duration-300 flex gap-4 2xl:gap-6">
                                <BookOpen className="shrink-0 text-blue-600 w-6 h-6 2xl:w-10 2xl:h-10" />
                                <div>
                                    <span className="font-bold block mb-1 2xl:mb-2 text-blue-700">{t("exercises.explanation")}</span>
                                    {currentQ.explanation}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-6 2xl:p-8 border-t border-stone-200 bg-white flex justify-end items-center z-10">
                    {!showFeedback ? (
                        <button
                            type="button"
                            onClick={handleSubmitAnswer}
                            disabled={!selectedOption}
                            className="px-8 py-3 2xl:px-12 2xl:py-5 bg-stone-900 text-white rounded-xl 2xl:rounded-2xl font-medium 2xl:text-xl hover:bg-stone-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-stone-900/10"
                        >
                            {t("exercises.submit")}
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleNext}
                            className="px-8 py-3 2xl:px-12 2xl:py-5 bg-orange-600 text-white rounded-xl 2xl:rounded-2xl font-medium 2xl:text-xl hover:bg-orange-700 transition-all flex items-center gap-2 2xl:gap-3 shadow-lg shadow-orange-600/20"
                        >
                            {isLastQuestion ? t("exercises.done") : t("exercises.next")}
                            <ChevronRight className="w-4 h-4 2xl:w-6 2xl:h-6" />
                        </button>
                    )}
                </div>
            </div>
        );
    } else {
        mainContent = renderStartScreen();
    }

    return (
        <div className="flex h-full bg-stone-50 overflow-hidden relative">
            {renderSidebar()}
            <div className="flex-1 w-full relative flex flex-col overflow-hidden">
                <div className="flex-1 overflow-hidden h-full">
                    {mainContent}
                </div>
            </div>
        </div>
    );
}
