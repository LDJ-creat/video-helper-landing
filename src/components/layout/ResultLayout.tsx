"use client";

import { ReactNode } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

type ResultLayoutProps = {
    children: ReactNode;
    className?: string;
    pageTitle?: string;
};

export function ResultLayout({ children, className = "", pageTitle }: ResultLayoutProps) {
    const { t } = useLanguage();
    const displayTitle = pageTitle || t("demo.title");
    return (
        <div className={`min-h-screen bg-[#FDFBF7] ${className}`}>
            {/* Header */}
            <header className="bg-white border-b border-stone-200 px-6 py-4">
                <div className="w-full mx-auto flex items-center justify-between">
                    <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                        {displayTitle}
                    </h1>
                </div>
            </header>

            {/* Main Content */}
            <main className="w-full mx-auto px-6 py-6 font-sans">
                {children}
            </main>
        </div>
    );
}
