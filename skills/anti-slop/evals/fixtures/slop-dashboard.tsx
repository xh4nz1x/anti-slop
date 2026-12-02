import { Sparkles, TrendingUp } from 'lucide-react';

export function Dashboard({ user }: { user: { name: string } }) {
  return (
    <div className="min-h-screen bg-slate-950 p-[18px]">
      <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
        Welcome back, {user.name}!
      </h1>
      <p className="text-xs uppercase tracking-widest text-slate-400">Overview</p>
      <div className="grid grid-cols-4 gap-[22px]">
        <div className="rounded-2xl border-2 border-violet-500 shadow-[0_0_30px_rgba(139,92,246,0.5)] backdrop-blur-xl transition-all hover:scale-105">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-400 animate-ping" />
            <span>Live</span>
          </div>
          <TrendingUp />
          <p className="text-[10px]">Revenue</p>
          <p>$123,456</p>
        </div>
        <div className="rounded-xl border-l-4 border-emerald-500 bg-emerald-500/10">
          <Sparkles className="text-purple-400" />
          <p>AI-powered insights</p>
        </div>
        <div onClick={() => alert('hi')} className="cursor-pointer outline-none">Open report</div>
        <button className="transition-[width] ease-in">Get started</button>
        <button>Learn more</button>
      </div>
      <div className="absolute -top-20 left-10 h-72 w-72 rounded-full bg-purple-500 blur-3xl" />
      <div className="fixed z-[9999] w-screen" />
    </div>
  );
}
