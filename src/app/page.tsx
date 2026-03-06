import { Metadata } from 'next';
import { AppHome } from '@/components/AppHome';

export const metadata: Metadata = {
  title: 'AI Cold Email Agent',
  description: 'Hyper-personalized outreach powered by Gemini AI',
};

export default function Page() {
  return (
    <main className="min-h-screen w-full overflow-hidden relative selection:bg-indigo-500/30">
      {/* Background decorations */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none animate-blob" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-500/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none animate-blob" style={{ animationDelay: '2s' }} />

      {/* Interactive App State */}
      <AppHome />
    </main>
  );
}
