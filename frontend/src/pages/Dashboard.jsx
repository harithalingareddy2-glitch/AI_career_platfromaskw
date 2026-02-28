import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { API_URL } from '../config';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler,
    Legend,
} from 'chart.js';
import { Award, Zap, AlertTriangle, PlayCircle, Activity, Target, UploadCloud, FileText, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler,
    Legend
);

const Dashboard = () => {
    const { user } = useAuth();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [resumeAnalysis, setResumeAnalysis] = useState(null);
    const fileInputRef = useRef(null);

    if (!user) return null;

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.type !== 'application/pdf') {
            alert("Please upload a PDF file.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("user_id", user._id || localStorage.getItem('userId'));

        setIsAnalyzing(true);
        try {
            const response = await axios.post(`${API_URL}/upload-resume`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setResumeAnalysis(response.data.analysis);
        } catch (error) {
            console.error("Resume analysis failed:", error);
            const errorMsg = error.response?.data?.detail || "Failed to analyze resume. Please try again.";
            alert(errorMsg);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const getLevelColor = (lvl) => {
        switch (lvl) {
            case 'Advanced': return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
            case 'Intermediate': return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
            default: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
        }
    };

    const getLevelProgress = (lvl) => {
        switch (lvl) {
            case 'Advanced': return '100%';
            case 'Intermediate': return '66%';
            default: return '33%';
        }
    };

    const chartData = {
        labels: user.quiz_scores?.length > 0 ? user.quiz_scores.map((_, i) => `Quiz ${i + 1}`) : ['Start Learning!'],
        datasets: [
            {
                fill: true,
                label: 'Score (%)',
                data: user.quiz_scores?.length > 0 ? user.quiz_scores : [0],
                borderColor: '#818cf8',
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                    gradient.addColorStop(0, 'rgba(129, 140, 248, 0.4)');
                    gradient.addColorStop(1, 'rgba(129, 140, 248, 0.0)');
                    return gradient;
                },
                borderWidth: 3,
                tension: 0.4,
                pointBackgroundColor: '#fff',
                pointBorderColor: '#818cf8',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                titleColor: '#fff',
                bodyColor: '#cbd5e1',
                padding: 12,
                borderColor: 'rgba(129, 140, 248, 0.3)',
                borderWidth: 1,
                displayColors: false,
                callbacks: {
                    label: (context) => `${context.parsed.y}%`
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
                grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                ticks: { color: '#64748b', font: { size: 12 } }
            },
            x: {
                grid: { display: false, drawBorder: false },
                ticks: { color: '#64748b', font: { size: 12 } }
            }
        },
        interaction: {
            intersect: false,
            mode: 'index',
        },
    };

    const avgScore = user.quiz_scores?.length > 0
        ? Math.round(user.quiz_scores.reduce((a, b) => a + b, 0) / user.quiz_scores.length)
        : 0;

    return (
        <div className="space-y-8 pb-12 animate-in fade-in duration-500">
            {/* Header section */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-[#151928]/40 border border-white/5 rounded-[2rem] p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none"></div>

                <div className="relative z-10">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2 tracking-tight">
                        Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">{user.name}</span>
                    </h1>
                    <p className="text-slate-400 text-lg flex items-center gap-2 mt-2">
                        <Target size={18} className="text-indigo-400" /> Tracking progress for <strong>{user.goal}</strong>
                    </p>
                </div>

                <Link
                    to="/learn"
                    className="relative z-10 inline-flex items-center justify-center gap-2 bg-white text-indigo-950 hover:bg-indigo-50 px-8 py-3.5 rounded-xl font-bold transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] hover:-translate-y-0.5"
                >
                    <PlayCircle size={20} className="text-indigo-600" />
                    Resume Journey
                </Link>
            </header>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                {/* Level Card */}
                <div className="bg-[#151928]/60 backdrop-blur-xl border border-white/5 rounded-3xl p-7 relative overflow-hidden group hover:border-indigo-500/30 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full -mr-10 -mt-10 group-hover:bg-indigo-500/20 transition-all"></div>
                    <div className="flex items-start justify-between relative z-10">
                        <div>
                            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">Current Level</p>
                            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-xl border text-sm font-bold shadow-inner ${getLevelColor(user.level)}`}>
                                <Award size={16} />
                                {user.level}
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 w-full bg-[#0d1017] rounded-full h-2 overflow-hidden shadow-inner relative z-10">
                        <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: getLevelProgress(user.level) }}></div>
                    </div>
                </div>

                {/* Quizzes Card */}
                <div className="bg-[#151928]/60 backdrop-blur-xl border border-white/5 rounded-3xl p-7 relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full -mr-10 -mt-10 group-hover:bg-emerald-500/20 transition-all"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <Activity size={18} className="text-emerald-400" />
                            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Sessions</p>
                        </div>
                        <h3 className="text-4xl font-extrabold text-white">{user.quiz_scores?.length || 0}</h3>
                        <p className="text-sm mt-2 text-slate-500 font-medium">Adaptive quizzes completed</p>
                    </div>
                </div>

                {/* Avg Score Card */}
                <div className="bg-[#151928]/60 backdrop-blur-xl border border-white/5 rounded-3xl p-7 relative overflow-hidden group hover:border-blue-500/30 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full -mr-10 -mt-10 group-hover:bg-blue-500/20 transition-all"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                            <Target size={18} className="text-blue-400" />
                            <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Average Score</p>
                        </div>
                        <h3 className="text-4xl font-extrabold text-white">{avgScore}<span className="text-2xl text-slate-500">%</span></h3>
                        <p className="text-sm mt-2 text-slate-500 font-medium">Across all topics</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Performance Chart */}
                <div className="lg:col-span-2 bg-[#151928]/60 backdrop-blur-xl border border-white/5 rounded-3xl p-7 relative overflow-hidden">
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-indigo-500/5 to-transparent pointer-events-none"></div>
                    <div className="flex items-center justify-between mb-8 relative z-10">
                        <div>
                            <h2 className="text-xl font-bold text-white mb-1">Performance Trajectory</h2>
                            <p className="text-sm text-slate-400">Your quiz scores over time</p>
                        </div>
                    </div>
                    <div className="h-72 w-full relative z-10">
                        <Line data={chartData} options={chartOptions} />
                    </div>
                </div>

                {/* Strengths & Weaknesses Sidebar */}
                <div className="space-y-6 flex flex-col">
                    <div className="bg-[#151928]/60 backdrop-blur-xl border border-white/5 rounded-3xl p-7 flex-1 shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 blur-2xl rounded-full pointer-events-none"></div>
                        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                            <Zap size={20} className="text-yellow-400" /> Strong Topics
                        </h2>
                        {user.strong_topics?.length > 0 ? (
                            <div className="flex flex-wrap gap-2.5">
                                {user.strong_topics.map((t, idx) => (
                                    <span key={idx} className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm font-medium px-4 py-2 rounded-xl shadow-sm">
                                        {t}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center p-6 bg-[#0d1017]/80 rounded-2xl border border-white/5">
                                <p className="text-sm text-slate-400">Complete quizzes to identify your strengths.</p>
                            </div>
                        )}
                    </div>

                    <div className="bg-[#151928]/60 backdrop-blur-xl border border-white/5 rounded-3xl p-7 flex-1 shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 blur-2xl rounded-full pointer-events-none"></div>
                        <h2 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                            <AlertTriangle size={20} className="text-rose-400" /> Focus Areas
                        </h2>
                        {user.weak_topics?.length > 0 ? (
                            <div className="flex flex-wrap gap-2.5">
                                {user.weak_topics.map((t, idx) => (
                                    <span key={idx} className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm font-medium px-4 py-2 rounded-xl shadow-sm">
                                        {t}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center p-6 bg-[#0d1017]/80 rounded-2xl border border-white/5 flex flex-col justify-center h-[calc(100%-3rem)]">
                                <p className="text-sm text-slate-400">No weak areas identified yet. You're doing great!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* AI Resume Analyzer */}
            <div className="bg-[#151928]/60 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 relative overflow-hidden mt-6">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] rounded-full pointer-events-none"></div>
                <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
                    <div className="flex-1 w-full relative">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                                <FileText size={20} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white">AI Resume Analyst</h2>
                                <p className="text-sm text-slate-400">Upload your PDF resume for personalized interview prep</p>
                            </div>
                        </div>

                        {!resumeAnalysis && (
                            <div
                                onClick={triggerFileInput}
                                className={`mt-6 border-2 border-dashed ${isAnalyzing ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-slate-700 hover:border-indigo-500/50 hover:bg-white/5'} rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 group`}
                            >
                                <input
                                    type="file"
                                    accept=".pdf"
                                    className="hidden"
                                    ref={fileInputRef}
                                    onChange={handleFileUpload}
                                />
                                {isAnalyzing ? (
                                    <>
                                        <Loader2 size={40} className="text-indigo-400 animate-spin mb-4" />
                                        <p className="text-lg font-bold text-white mb-1">Analyzing Resume...</p>
                                        <p className="text-sm text-slate-400">Wait while PathFinder AI evaluates your profile.</p>
                                    </>
                                ) : (
                                    <>
                                        <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 mb-4 group-hover:scale-110 group-hover:text-indigo-400 transition-all shadow-sm group-hover:bg-indigo-500/10 border border-slate-700 group-hover:border-indigo-500/30">
                                            <UploadCloud size={28} />
                                        </div>
                                        <p className="text-lg font-bold text-white mb-1">Click to browse your files</p>
                                        <p className="text-sm text-slate-400">Supports PDF format only</p>
                                    </>
                                )}
                            </div>
                        )}

                        {resumeAnalysis && (
                            <div className="mt-8 space-y-6 animate-in slide-in-from-bottom-4 fade-in duration-500">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6 shadow-lg relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 blur-xl rounded-full pointer-events-none"></div>
                                        <h3 className="text-emerald-400 font-bold mb-4 flex items-center gap-2 relative z-10">
                                            <Award size={18} /> Found Strengths
                                        </h3>
                                        <ul className="space-y-3 relative z-10">
                                            {resumeAnalysis.strengths.map((s, i) => (
                                                <li key={i} className="flex items-start gap-2 text-sm text-emerald-100/80">
                                                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                                                    <span className="leading-relaxed">{s}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="bg-rose-500/5 border border-rose-500/20 rounded-2xl p-6 shadow-lg relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 blur-xl rounded-full pointer-events-none"></div>
                                        <h3 className="text-rose-400 font-bold mb-4 flex items-center gap-2 relative z-10">
                                            <AlertTriangle size={18} /> Areas for Improvement
                                        </h3>
                                        <ul className="space-y-3 relative z-10">
                                            {resumeAnalysis.areas_for_improvement.map((a, i) => (
                                                <li key={i} className="flex items-start gap-2 text-sm text-rose-100/80">
                                                    <ChevronRight size={16} className="text-rose-500 shrink-0 mt-0.5" />
                                                    <span className="leading-relaxed">{a}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                                <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-6 shadow-lg relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-2xl rounded-full pointer-events-none"></div>
                                    <h3 className="text-indigo-400 font-bold mb-5 flex items-center gap-2 relative z-10">
                                        <Target size={18} /> Recommended Interview Prep
                                    </h3>
                                    <ul className="space-y-3 relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {resumeAnalysis.recommended_interview_prep.map((r, i) => (
                                            <li key={i} className="flex items-start gap-3 bg-[#0d1017]/70 rounded-xl p-4 text-sm text-indigo-100/90 border border-white/5 hover:border-indigo-500/30 transition-colors">
                                                <Zap size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                                                <span className="leading-relaxed">{r}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="bg-purple-500/5 border border-purple-500/20 rounded-2xl p-6 shadow-lg relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-2xl rounded-full pointer-events-none"></div>
                                    <h3 className="text-purple-400 font-bold mb-5 flex items-center gap-2 relative z-10">
                                        <FileText size={18} /> Potential Interview Questions to Expect
                                    </h3>
                                    <ul className="space-y-3 relative z-10">
                                        {resumeAnalysis.potential_questions_to_expect.map((q, i) => (
                                            <li key={i} className="bg-white/5 rounded-xl p-4 text-sm font-medium text-slate-200 border border-white/5 hover:border-purple-500/30 transition-colors">
                                                <span className="text-purple-400 mr-2 opacity-60">Q{i + 1}.</span> {q}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <button
                                    onClick={() => setResumeAnalysis(null)}
                                    className="w-full mt-6 py-4 border border-indigo-500/20 rounded-xl text-indigo-300 hover:text-white hover:bg-indigo-500/10 shadow-sm transition-all text-sm font-bold tracking-wide"
                                >
                                    Upload a Different Resume
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
