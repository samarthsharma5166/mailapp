"use client";

import React, { useState } from 'react';
import { Sparkles, Mail, Zap } from 'lucide-react';
import { CsvUploader, CsvContact } from './CsvUploader';
import { Dashboard } from './Dashboard';

export function AppHome() {
    const [contacts, setContacts] = useState<CsvContact[]>([]);

    const handleUploadSuccess = (data: CsvContact[]) => {
        setContacts(data);
    };

    return (
        <div className="relative z-10 flex flex-col items-center justify-start pt-20 pb-10 px-8 min-h-screen">

            {/* Header Section */}
            <div className="text-center space-y-4 mb-12 max-w-3xl animate-in fade-in slide-in-from-top-8 duration-700">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-indigo-500/30 text-indigo-300 text-sm font-medium mb-4">
                    <Sparkles className="w-4 h-4" />
                    Powered by Google Gemini 2.5
                </div>

                <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                    Smarter <span className="text-gradient">Cold Outreach.</span>
                </h1>

                <p className="text-lg md:text-xl text-white/50 font-medium">
                    Upload your lead list, generate hyper-personalized sequences instantly, and close more deals.
                </p>
            </div>

            {contacts.length === 0 ? (
                <CsvUploader onUploadSuccess={handleUploadSuccess} />
            ) : (
                <Dashboard contacts={contacts} />
            )}

        </div>
    );
}
