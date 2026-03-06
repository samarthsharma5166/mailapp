"use client";

import React, { useCallback, useState } from 'react';
import Papa from 'papaparse';
import { UploadCloud, FileType, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface CsvContact {
    contact: {
        first_name: string;
        last_name: string;
        title: string;
        seniority: string;
        department: string;
    };
    email: {
        primary: string;
        status: string;
        confidence: number;
        secondary: string;
        tertiary: string;
    };
    phone: {
        work: string;
        mobile: string;
        corporate: string;
    };
    company: {
        name: string;
        industry: string;
        employees: number;
        revenue: number;
        funding: number;
        website: string;
        location: {
            city: string;
            state: string;
            country: string;
        };
    };
    crm_activity: {
        email_sent: boolean;
        email_open: boolean;
        replied: boolean;
        demoed: boolean;
    };
}

interface CsvUploaderProps {
    onUploadSuccess: (data: CsvContact[]) => void;
}

export function CsvUploader({ onUploadSuccess }: CsvUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const processCsv = (file: File) => {
        setError(null);
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    // Helper to find the first matching key (case-insensitive and ignoring extra spaces/punctuation if possible)
                    const findValue = (row: any, possibleKeys: string[]) => {
                        for (const key of possibleKeys) {
                            if (row[key] !== undefined) return row[key];
                            // Also try exact match ignoring case
                            const foundKey = Object.keys(row).find(k => k.toLowerCase().trim() === key.toLowerCase().trim());
                            if (foundKey) return row[foundKey];
                        }
                        return '';
                    };

                    // Map CSV to nested JSON using flexible column headers
                    const formattedData: CsvContact[] = results.data.map((row: any) => ({
                        contact: {
                            first_name: findValue(row, ['First Name', 'contact.first_name', 'first_name', 'FirstName']),
                            last_name: findValue(row, ['Last Name', 'contact.last_name', 'last_name', 'LastName']),
                            title: findValue(row, ['Title', 'Job Title', 'contact.title']),
                            seniority: findValue(row, ['Seniority', 'contact.seniority']),
                            department: findValue(row, ['Department', 'contact.department'])
                        },
                        email: {
                            primary: findValue(row, ['Email', 'email.primary', 'Primary Email', 'Email Address']),
                            status: findValue(row, ['Email Status', 'email.status', 'Status']),
                            confidence: parseFloat(findValue(row, ['email.confidence', 'Confidence'])) || 0,
                            secondary: findValue(row, ['email.secondary', 'Secondary Email']),
                            tertiary: findValue(row, ['email.tertiary'])
                        },
                        phone: {
                            work: findValue(row, ['phone.work', 'Work Phone', 'Phone']),
                            mobile: findValue(row, ['phone.mobile', 'Mobile Phone']),
                            corporate: findValue(row, ['phone.corporate', 'Corporate Phone'])
                        },
                        company: {
                            name: findValue(row, ['Company Name for Emails', 'Company Name', 'Company', 'company.name']),
                            industry: findValue(row, ['Industry', 'company.industry']),
                            employees: parseInt(findValue(row, ['Employees', 'company.employees']), 10) || 0,
                            revenue: parseFloat(findValue(row, ['Revenue', 'company.revenue'])) || 0,
                            funding: parseFloat(findValue(row, ['Funding', 'company.funding'])) || 0,
                            website: findValue(row, ['Website', 'company.website']),
                            location: {
                                city: findValue(row, ['City', 'company.location.city']),
                                state: findValue(row, ['State', 'company.location.state']),
                                country: findValue(row, ['Country', 'company.location.country'])
                            }
                        },
                        crm_activity: {
                            email_sent: findValue(row, ['crm_activity.email_sent']) === 'true',
                            email_open: findValue(row, ['crm_activity.email_open']) === 'true',
                            replied: findValue(row, ['crm_activity.replied']) === 'true',
                            demoed: findValue(row, ['crm_activity.demoed']) === 'true'
                        }
                    }));

                    onUploadSuccess(formattedData);
                } catch (err: any) {
                    setError(`Failed to map CSV columns. Please ensure they follow the required naming format (e.g., contact.first_name). Error: ${err.message}`);
                }
            },
            error: (error) => {
                setError(`Failed to parse CSV: ${error.message}`);
            }
        });
    };

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const file = e.dataTransfer.files[0];
            if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
                processCsv(file);
            } else {
                setError("Please upload a valid CSV file.");
            }
        }
    }, []);

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            processCsv(e.target.files[0]);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto mt-8">
            <div
                className={cn(
                    "relative group rounded-3xl border-2 border-dashed transition-all duration-300 ease-out overflow-hidden",
                    isDragging
                        ? "border-indigo-400 bg-indigo-500/10 scale-[1.02]"
                        : "border-white/20 bg-black/40 hover:border-white/30 hover:bg-white/5",
                    "backdrop-blur-xl p-12 text-center flex flex-col items-center justify-center gap-4"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                <div className="p-4 rounded-full bg-white/5 shadow-[0_0_30px_rgba(255,255,255,0.05)] border border-white/10 group-hover:scale-110 transition-transform duration-300">
                    <UploadCloud className="w-8 h-8 text-indigo-400" />
                </div>

                <div>
                    <h3 className="text-xl font-medium text-white mb-2">Drag & drop your CSV here</h3>
                    <p className="text-white/60 text-sm max-w-sm mx-auto">
                        Upload your lead list to instantly generate highly personalized cold email sequences using AI.
                    </p>
                </div>

                <div className="flex items-center gap-4 mt-4 w-full justify-center">
                    <div className="h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent flex-1" />
                    <span className="text-white/40 text-sm font-semibold uppercase tracking-wider">OR</span>
                    <div className="h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent flex-1" />
                </div>

                <div className="mt-4 relative">
                    <input
                        type="file"
                        accept=".csv"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleFileInput}
                    />
                    <Button variant="glass" className="pointer-events-none bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border-indigo-500/30">
                        Browse Files
                    </Button>
                </div>
            </div>

            {error && (
                <div className="mt-6 p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive-foreground flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2">
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <p className="text-sm font-medium text-red-200">{error}</p>
                </div>
            )}
        </div>
    );
}
