import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatInterface } from './components/ChatInterface';
import { ViewState, UserState, Course, NFTCertificate } from './types';
import { Play, Award, Clock, Zap, Wallet, CheckCircle2, Share2, ExternalLink, TrendingUp, ShieldCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

// Mock Data
const INITIAL_COURSES: Course[] = [
  {
    id: 'c1',
    title: 'Introduction to DeFi',
    description: 'Understand the basics of Decentralized Finance, liquidity pools, and AMMs.',
    category: 'Blockchain',
    difficulty: 'Beginner',
    color: 'from-pink-500 to-rose-500',
    icon: 'landmark',
    progress: 0
  },
  {
    id: 'c2',
    title: 'React & Tailwind Mastery',
    description: 'Build modern, responsive web applications with the latest frontend stack.',
    category: 'Development',
    difficulty: 'Intermediate',
    color: 'from-cyan-400 to-blue-500',
    icon: 'code',
    progress: 45
  },
  {
    id: 'c3',
    title: 'Smart Contract Security',
    description: 'Learn to audit Solidity contracts and prevent re-entrancy attacks.',
    category: 'Security',
    difficulty: 'Advanced',
    color: 'from-emerald-400 to-green-600',
    icon: 'shield',
    progress: 10
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.LANDING);
  const [user, setUser] = useState<UserState>({
    isConnected: false,
    walletAddress: null,
    certificates: [],
    courses: INITIAL_COURSES,
    xp: 120
  });
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const connectWallet = async () => {
    // Mock Wallet Connection
    setTimeout(() => {
      setUser(prev => ({
        ...prev,
        isConnected: true,
        walletAddress: '0x71C...9A23'
      }));
      setView(ViewState.DASHBOARD);
    }, 800);
  };

  const disconnectWallet = () => {
    setUser(prev => ({ ...prev, isConnected: false, walletAddress: null }));
    setView(ViewState.LANDING);
  };

  const handleStartCourse = (course: Course) => {
    setActiveCourse(course);
    setView(ViewState.CLASSROOM);
  };

  const handleModuleComplete = (score: number) => {
    if (!activeCourse) return;
    
    // 1. Generate Certificate
    const newCert: NFTCertificate = {
      id: Date.now().toString(),
      courseName: activeCourse.title,
      dateEarned: new Date().toLocaleDateString(),
      score: score,
      txHash: '0x' + Math.random().toString(16).substr(2, 40),
      imageUrl: `https://picsum.photos/seed/${activeCourse.id}/400/300`,
      tokenId: Math.floor(Math.random() * 10000).toString()
    };

    // 2. Update User State (Minting simulation)
    setUser(prev => ({
      ...prev,
      certificates: [newCert, ...prev.certificates],
      xp: prev.xp + 50,
      courses: prev.courses.map(c => c.id === activeCourse.id ? { ...c, progress: 100 } : c)
    }));

    // 3. UI Feedback
    setShowConfetti(true);
    setTimeout(() => {
      setShowConfetti(false);
      setView(ViewState.PROFILE); // Go to profile to see NFT
      setActiveCourse(null);
    }, 3000);
  };

  // -- Views --

  const LandingView = () => (
    <div className="min-h-screen bg-[#0b1120] text-white flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none"></div>
      
      <div className="z-10 text-center max-w-3xl px-6">
        <div className="mb-6 inline-block p-3 rounded-2xl bg-slate-800/50 border border-slate-700 backdrop-blur-sm">
          <ShieldCheck className="w-12 h-12 text-cyan-400 mx-auto" />
        </div>
        <h1 className="text-6xl font-bold tracking-tight mb-6 bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent">
          Learn with AI. <br/> Verify on Chain.
        </h1>
        <p className="text-xl text-slate-400 mb-10 leading-relaxed">
          TutorChain combines an adaptive Gemini AI tutor with Arbitrum-based NFT certification. 
          Master any subject and own your credentials forever.
        </p>
        
        <button 
          onClick={connectWallet}
          className="group relative px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold rounded-full transition-all hover:scale-105 hover:shadow-[0_0_40px_-10px_rgba(34,211,238,0.5)]"
        >
          <span className="flex items-center gap-3">
            <Wallet className="w-5 h-5" />
            Connect Wallet to Start
          </span>
        </button>

        <div className="mt-16 grid grid-cols-3 gap-8 text-left">
          {[
            { title: 'AI Personalization', desc: 'Adaptive quizzes tailored to your pace.' },
            { title: 'Soulbound NFTs', desc: 'Permanent, verifiable proof of skills.' },
            { title: 'Web3 Native', desc: 'Login with MetaMask. Own your data.' }
          ].map((feat, i) => (
             <div key={i} className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
               <h3 className="font-semibold text-cyan-100 mb-1">{feat.title}</h3>
               <p className="text-sm text-slate-500">{feat.desc}</p>
             </div>
          ))}
        </div>
      </div>
    </div>
  );

  const DashboardView = () => (
    <div className="p-8 max-w-7xl mx-auto animate-in fade-in duration-500">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Welcome back, Student</h2>
          <p className="text-slate-400">Your learning journey is secured on the Arbitrum network.</p>
        </div>
        <div className="flex gap-4">
            <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-white font-mono">{user.xp} XP</span>
            </div>
            <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-400" />
                <span className="text-white font-mono">{user.certificates.length} Certs</span>
            </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activity Chart */}
        <div className="lg:col-span-2 bg-slate-800/50 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            Learning Activity
          </h3>
          <div className="h-64 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={[
                 {name: 'Mon', xp: 40}, {name: 'Tue', xp: 70}, {name: 'Wed', xp: 20},
                 {name: 'Thu', xp: 90}, {name: 'Fri', xp: 50}, {name: 'Sat', xp: 80}, {name: 'Sun', xp: 30}
               ]}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                 <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                 <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                    cursor={{fill: '#334155', opacity: 0.4}} 
                 />
                 <Bar dataKey="xp" fill="#22d3ee" radius={[4, 4, 0, 0]} />
               </BarChart>
             </ResponsiveContainer>
          </div>
        </div>

        {/* Continue Learning */}
        <div className="bg-gradient-to-b from-slate-800 to-slate-900 border border-slate-800 p-6 rounded-2xl">
            <h3 className="text-lg font-semibold text-white mb-4">Continue Learning</h3>
            <div className="space-y-4">
                {user.courses.filter(c => c.progress > 0 && c.progress < 100).map(course => (
                    <div key={course.id} className="p-4 bg-slate-800 rounded-xl border border-slate-700 hover:border-cyan-500/50 transition-colors group cursor-pointer" onClick={() => handleStartCourse(course)}>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium text-cyan-300">{course.category}</span>
                            <Play className="w-4 h-4 text-slate-500 group-hover:text-cyan-400" />
                        </div>
                        <h4 className="font-bold text-white mb-3">{course.title}</h4>
                        <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                            <div className="h-full bg-cyan-400" style={{ width: `${course.progress}%` }}></div>
                        </div>
                    </div>
                ))}
                {user.courses.every(c => c.progress === 0 || c.progress === 100) && (
                    <div className="text-center py-8 text-slate-500">
                        <p>No active courses.</p>
                        <button onClick={() => setView(ViewState.COURSE_CATALOG)} className="text-cyan-400 text-sm mt-2 hover:underline">Browse Catalog</button>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );

  const CatalogView = () => (
    <div className="p-8 max-w-7xl mx-auto animate-in slide-in-from-right-4 duration-500">
      <h2 className="text-3xl font-bold text-white mb-2">Course Catalog</h2>
      <p className="text-slate-400 mb-8">Select a track to begin your personalized AI tutoring session.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {user.courses.map((course) => (
          <div key={course.id} className="group bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 hover:border-cyan-500/50 transition-all hover:-translate-y-1">
            <div className={`h-2 bg-gradient-to-r ${course.color}`}></div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium bg-slate-700 text-slate-300`}>
                  {course.difficulty}
                </span>
                {course.progress === 100 && <CheckCircle2 className="w-5 h-5 text-green-400" />}
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{course.title}</h3>
              <p className="text-slate-400 text-sm mb-6 leading-relaxed line-clamp-2">
                {course.description}
              </p>
              <button 
                onClick={() => handleStartCourse(course)}
                className="w-full py-3 bg-slate-700 hover:bg-cyan-600 hover:text-white text-slate-200 rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
              >
                {course.progress === 0 ? 'Start Course' : course.progress === 100 ? 'Review' : 'Continue'}
                <Play className="w-4 h-4 fill-current" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ProfileView = () => (
    <div className="p-8 max-w-7xl mx-auto animate-in fade-in zoom-in-95 duration-500">
      <h2 className="text-3xl font-bold text-white mb-8">Your Credentials</h2>
      
      {user.certificates.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-3xl">
          <Award className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl text-slate-400 mb-2">No Certificates Yet</h3>
          <p className="text-slate-600 mb-6">Complete a module to mint your first NFT.</p>
          <button onClick={() => setView(ViewState.COURSE_CATALOG)} className="px-6 py-2 bg-cyan-600 text-white rounded-lg">Start Learning</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {user.certificates.map((cert) => (
            <div key={cert.id} className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden relative group">
              {/* Holographic Effect Overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10"></div>
              
              <div className="aspect-[4/3] relative overflow-hidden">
                 <img src={cert.imageUrl} alt="Certificate" className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 transition-all duration-500" />
                 <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-slate-900 to-transparent">
                    <span className="text-xs font-mono text-cyan-400 bg-cyan-900/80 px-2 py-1 rounded">Token ID #{cert.tokenId}</span>
                 </div>
              </div>

              <div className="p-6 relative z-20 bg-slate-900">
                <h3 className="text-lg font-bold text-white mb-1">{cert.courseName}</h3>
                <div className="flex justify-between items-center text-sm text-slate-500 mb-4">
                  <span>{cert.dateEarned}</span>
                  <span className="text-green-400 font-mono">Score: {cert.score}%</span>
                </div>
                
                <div className="pt-4 border-t border-slate-800 flex gap-2">
                   <button className="flex-1 py-2 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center justify-center gap-2 transition-colors">
                      <Share2 className="w-3 h-3" /> Share
                   </button>
                   <a href={`https://arbiscan.io/tx/${cert.txHash}`} target="_blank" rel="noreferrer" className="flex-1 py-2 text-xs font-medium text-cyan-400 bg-cyan-900/20 hover:bg-cyan-900/40 rounded-lg flex items-center justify-center gap-2 transition-colors border border-cyan-900/50">
                      <ExternalLink className="w-3 h-3" /> Verify
                   </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (!user.isConnected) {
    return <LandingView />;
  }

  return (
    <div className="flex min-h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-cyan-500/30">
      <Sidebar 
        currentView={view} 
        changeView={(v) => {
          setView(v);
          if(v !== ViewState.CLASSROOM) setActiveCourse(null);
        }} 
        disconnect={disconnectWallet} 
      />

      <main className="flex-1 ml-64 h-screen overflow-y-auto relative">
         {/* Confetti Overlay */}
         {showConfetti && (
             <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                 <div className="text-center animate-bounce">
                    <h1 className="text-6xl mb-4">🎓</h1>
                    <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-500">
                        Certificate Minted!
                    </h2>
                 </div>
             </div>
         )}

        {view === ViewState.DASHBOARD && <DashboardView />}
        {view === ViewState.COURSE_CATALOG && <CatalogView />}
        {view === ViewState.PROFILE && <ProfileView />}
        {view === ViewState.CLASSROOM && activeCourse && (
          <div className="h-screen p-6 flex flex-col">
             <div className="mb-4 flex items-center gap-2 text-sm text-slate-400">
                <button onClick={() => setView(ViewState.COURSE_CATALOG)} className="hover:text-white transition-colors">Courses</button>
                <span>/</span>
                <span className="text-cyan-400">{activeCourse.title}</span>
             </div>
             <div className="flex-1 min-h-0">
                <ChatInterface course={activeCourse} onCompleteModule={handleModuleComplete} />
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;