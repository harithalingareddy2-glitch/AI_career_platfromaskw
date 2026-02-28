import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Target, User, Sparkles, BookOpen, ChevronRight } from 'lucide-react';

const Home = () => {
    const [name, setName] = useState('');
    const [goal, setGoal] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, user } = useAuth();
    const navigate = useNavigate();

    // Redirect if already logged in
    React.useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    const handleStart = async (e) => {
        e.preventDefault();
        if (!name || !goal) return;
        setLoading(true);
        const success = await login(name, goal);
        setLoading(false);
        if (success) {
            navigate('/dashboard');
        }
    };

    const goals = [
        { id: 'GATE', label: 'GATE CSE', icon: <BookOpen size={22} />, desc: 'Master core CS concepts' },
        { id: 'Placements', label: 'Software Placements', icon: <User size={22} />, desc: 'Nail coding interviews' },
        { id: 'Govt Exams', label: 'Govt Exams (UPSC)', icon: <Target size={22} />, desc: 'Structured prep for success' },
    ];

    return (
        <div className="flex flex-col lg:flex-row min-h-[80vh] items-center justify-between gap-12 lg:gap-24">

            {/* Left Column: Hero Text */}
            <div className="flex-1 text-center lg:text-left space-y-8 mt-8 lg:mt-0">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-sm font-semibold tracking-wide uppercase">
                    <Sparkles size={16} className="text-indigo-400" /> PathFinder AI
                </div>

                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.15]">
                    Accelerate Your <br className="hidden sm:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                        Learning Curve
                    </span>
                </h1>

                <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
                    Experience an AI-powered educational journey that intelligently adapts to your performance. Reach your goals faster with personalized roadmaps and targeted quizzes.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 text-slate-300 text-sm">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Adaptive Quizzes
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-500"></div> Personal Roadmaps
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div> Real-time Analytics
                    </div>
                </div>
            </div>

            {/* Right Column: Interactive Form */}
            <div className="w-full max-w-md">
                <div className="bg-[#151928]/80 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 sm:p-10 shadow-[0_20px_60px_-15px_rgba(99,102,241,0.2)] relative overflow-hidden">
                    {/* Inner subtle glow */}
                    <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent pointer-events-none"></div>

                    <div className="relative z-10 text-center mb-8">
                        <h2 className="text-2xl font-bold mb-2 text-white">Let's Get Started</h2>
                        <p className="text-slate-400 text-sm">Define your goal & unlock your path</p>
                    </div>

                    <form onSubmit={handleStart} className="relative z-10 space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2 ml-1">Your Name</label>
                            <input
                                type="text"
                                name="username"
                                autoComplete="off"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-[#0d1017] border border-slate-700/60 text-white rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder:text-slate-600 text-lg shadow-inner"
                                placeholder="E.g., Alex"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-300 mb-2 ml-1">Primary Goal</label>
                            <div className="grid grid-cols-1 gap-3">
                                {goals.map((g) => (
                                    <div
                                        key={g.id}
                                        onClick={() => setGoal(g.id)}
                                        className={`
                                            cursor-pointer flex items-center p-4 rounded-2xl border transition-all duration-300 transform hover:-translate-y-0.5
                                            ${goal === g.id
                                                ? 'bg-indigo-600/10 border-indigo-400/50 shadow-[0_0_20px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500/20'
                                                : 'bg-[#0d1017] border-slate-700/60 hover:bg-slate-800/80 hover:border-slate-500'}
                                        `}
                                    >
                                        <div className={`mr-4 p-2 rounded-xl ${goal === g.id ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-400'}`}>
                                            {g.icon}
                                        </div>
                                        <div>
                                            <div className={`font-semibold ${goal === g.id ? 'text-white' : 'text-slate-200'}`}>{g.label}</div>
                                            <div className="text-xs text-slate-500 mt-0.5">{g.desc}</div>
                                        </div>
                                        {goal === g.id && (
                                            <div className="ml-auto flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400">
                                                <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 shadow-[0_0_8px_currentColor]"></div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={!name || !goal || loading}
                            className="w-full mt-4 group bg-white text-indigo-950 font-bold py-4 px-6 rounded-2xl flex items-center justify-center transition-all duration-300 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:scale-[1.02]"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-indigo-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Preparing...
                                </span>
                            ) : (
                                <>
                                    Begin Your Journey
                                    <ChevronRight className="ml-2 group-hover:translate-x-1.5 transition-transform" size={20} />
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Home;
