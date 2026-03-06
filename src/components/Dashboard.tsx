"use client";

import React, { useState } from 'react';
import { Mail, Sparkles, Send, Loader2, CheckCircle, Edit3, User, Briefcase } from 'lucide-react';
import { CsvContact } from './CsvUploader';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DashboardProps {
    contacts: CsvContact[];
}

export function Dashboard({ contacts: initialContacts }: DashboardProps) {
    const [contacts, setContacts] = useState<CsvContact[]>(initialContacts);
    const [selectedIndex, setSelectedIndex] = useState<number>(0);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSending, setIsSending] = useState(false);

    // Store generated emails locally for the session
    const [generatedEmails, setGeneratedEmails] = useState<Record<number, { subject: string; body: string }>>({});

    const activeContact = contacts[selectedIndex];
    const activeEmail = generatedEmails[selectedIndex];

    const handleGenerate = async () => {
        if (!activeContact) return;

        try {
            setIsGenerating(true);
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contact: activeContact.contact,
                    company: activeContact.company
                })
            });

            const json = await res.json();
            if (json.success) {
                setGeneratedEmails(prev => ({
                    ...prev,
                    [selectedIndex]: json.data
                }));
            } else {
                alert(json.error || "Failed to generate email.");
            }
        } catch (error) {
            console.error(error);
            alert("Network error generating email.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSend = async () => {
        if (!activeContact || !activeEmail) return;
        const recipientEmail = activeContact.email.primary || activeContact.email.secondary;
        if (!recipientEmail) {
            alert("No email address found for this contact.");
            return;
        }

        try {
            setIsSending(true);
            const res = await fetch('/api/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: recipientEmail,
                    subject: activeEmail.subject,
                    htmlBody: activeEmail.body
                })
            });

            const json = await res.json();
            if (json.success) {
                // Optimistically update the UI to show it was sent
                setContacts(prev => {
                    const newContacts = [...prev];
                    newContacts[selectedIndex] = {
                        ...newContacts[selectedIndex],
                        crm_activity: {
                            ...newContacts[selectedIndex].crm_activity,
                            email_sent: true
                        }
                    };
                    return newContacts;
                });
            } else {
                alert(json.error || "Failed to send email.");
            }
        } catch (error) {
            console.error(error);
            alert("Network error sending email.");
        } finally {
            setIsSending(false);
        }
    };

    const updateActiveEmail = (field: 'subject' | 'body', value: string) => {
        setGeneratedEmails(prev => ({
            ...prev,
            [selectedIndex]: {
                ...prev[selectedIndex],
                [field]: value
            }
        }));
    };

    return (
        <div className="w-full max-w-7xl mx-auto mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 h-[800px]">

            {/* Sidebar List */}
            <div className="lg:col-span-4 flex flex-col glass rounded-3xl overflow-hidden shadow-2xl">
                <div className="p-6 border-b border-white/10 bg-white/[0.02]">
                    <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                        <User className="w-5 h-5 text-indigo-400" />
                        Contact List <span className="text-xs ml-auto bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-full">{contacts.length}</span>
                    </h2>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                    {contacts.map((c, i) => (
                        <button
                            key={i}
                            onClick={() => setSelectedIndex(i)}
                            className={cn(
                                "w-full text-left p-4 rounded-2xl transition-all duration-200 border",
                                selectedIndex === i
                                    ? "bg-indigo-500/20 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.15)]"
                                    : "bg-black/20 border-white/5 hover:bg-white/5 hover:border-white/10"
                            )}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="font-medium text-white truncate max-w-[200px]">
                                        {c.contact.first_name} {c.contact.last_name}
                                    </h3>
                                    <p className="text-sm text-white/50 truncate max-w-[200px] mt-0.5 flex items-center gap-1">
                                        <Briefcase className="w-3 h-3" /> {c.contact.title} @{c.company.name}
                                    </p>
                                </div>
                                {c.crm_activity.email_sent && (
                                    <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Action Area */}
            <div className="lg:col-span-8 flex flex-col glass rounded-3xl overflow-hidden shadow-2xl">
                {activeContact ? (
                    <div className="flex-1 flex flex-col h-full bg-black/20">
                        {/* Header / Active Contact Summary */}
                        <div className="p-8 border-b border-white/10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none" />

                            <div className="flex items-center justify-between relative z-10">
                                <div>
                                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                                        {activeContact.contact.first_name} {activeContact.contact.last_name}
                                    </h2>
                                    <div className="flex items-center gap-4 mt-3 text-sm text-white/60">
                                        <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {activeContact.contact.title}</span>
                                        <span className="w-1 h-1 rounded-full bg-white/20" />
                                        <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {activeContact.email.primary || "No email"}</span>
                                    </div>
                                </div>

                                <Button
                                    onClick={handleGenerate}
                                    disabled={isGenerating}
                                    className="bg-indigo-500 hover:bg-indigo-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] transition-all rounded-xl"
                                >
                                    {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                                    {activeEmail ? "Regenerate Strategy" : "Generate Strategy"}
                                </Button>
                            </div>
                        </div>

                        {/* Email Composer / Viewer */}
                        <div className="flex-1 p-8 overflow-y-auto">
                            {activeEmail ? (
                                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold uppercase tracking-wider text-indigo-300 ml-1">Subject Line</label>
                                        <div className="relative group">
                                            <input
                                                value={activeEmail.subject}
                                                onChange={(e) => updateActiveEmail('subject', e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-white/20"
                                            />
                                            <Edit3 className="w-4 h-4 text-white/20 absolute right-4 top-1/2 -translate-y-1/2 group-focus-within:text-indigo-400 transition-colors" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold uppercase tracking-wider text-indigo-300 ml-1">Email Body</label>
                                        <div className="relative group h-[300px]">
                                            <textarea
                                                value={activeEmail.body}
                                                onChange={(e) => updateActiveEmail('body', e.target.value)}
                                                className="w-full h-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all resize-none custom-scrollbar leading-relaxed"
                                            />
                                            <Edit3 className="w-4 h-4 text-white/20 absolute right-4 top-4 group-focus-within:text-indigo-400 transition-colors" />
                                        </div>
                                    </div>

                                    <div className="flex justify-end pt-4 border-t border-white/5">
                                        <Button
                                            onClick={handleSend}
                                            disabled={isSending || activeContact.crm_activity.email_sent}
                                            className={cn(
                                                "rounded-xl px-8 transition-all duration-300 h-12 text-sm font-medium",
                                                activeContact.crm_activity.email_sent
                                                    ? "bg-green-500/20 text-green-300 border border-green-500/30"
                                                    : "bg-white text-black hover:bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                                            )}
                                        >
                                            {isSending ? (
                                                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending...</>
                                            ) : activeContact.crm_activity.email_sent ? (
                                                <><CheckCircle className="w-4 h-4 mr-2" /> Email Sent</>
                                            ) : (
                                                <><Send className="w-4 h-4 mr-2" /> Send Campaign</>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                                    <div className="w-24 h-24 mb-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center relative">
                                        <div className="absolute inset-0 rounded-full border border-indigo-500/30 animate-[spin_4s_linear_infinite]" />
                                        <Sparkles className="w-8 h-8 text-indigo-300" />
                                    </div>
                                    <h3 className="text-xl font-medium text-white mb-2">Awaiting AI Generation</h3>
                                    <p className="max-w-md text-white/60">
                                        Click "Generate Strategy" above to use Google Gemini to craft a hyper-personalized email tailored to this prospect's industry and seniority.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : null}
            </div>

        </div>
    );
}
