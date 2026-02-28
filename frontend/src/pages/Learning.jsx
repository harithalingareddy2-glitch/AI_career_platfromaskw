import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import { Sparkles, BrainCircuit, CheckCircle2, ChevronRight, AlertCircle, ArrowRight, BookOpen, PenTool, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Learning = () => {
    const { user, updateUserLevel } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [activeTab, setActiveTab] = useState('learn'); // 'learn' or 'quiz'
    const [quizAnswers, setQuizAnswers] = useState({});
    const [quizResult, setQuizResult] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();

    const fetchLearningData = async () => {
        try {
            setLoading(true);
            setError(null);
            setQuizResult(null);
            setQuizAnswers({});
            setActiveTab('learn');

            const response = await axios.post(`${API_URL}/generate`, { user_id: localStorage.getItem('userId') });
            setData(response.data);
        } catch (err) {
            console.error("Failed to generate learning path:", err);
            setError("AI generation failed or timed out. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLearningData();
    }, []);

    const handleOptionSelect = (qId, optionKey) => {
        setQuizAnswers(prev => ({ ...prev, [qId]: optionKey }));
    };

    const submitQuiz = async () => {
        if (Object.keys(quizAnswers).length < data.quiz.length) {
            alert("Please answer all questions before submitting.");
            return;
        }

        try {
            setSubmitting(true);
            const correct_answers = {};
            data.quiz.forEach(q => {
                correct_answers[q.id] = q.correct_option;
            });

            const payload = {
                user_id: localStorage.getItem('userId'),
                answers: Object.entries(quizAnswers).map(([qId, opt]) => ({ question_id: qId, selected_option: opt })),
                topic: data.roadmap_step,
                correct_answers
            };

            const response = await axios.post(`${API_URL}/submit-quiz`, payload);
            setQuizResult(response.data);
            updateUserLevel(response.data);
        } catch (err) {
            console.error("Quiz submission failed", err);
            alert("Failed to submit quiz. Try again.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-slate-400">
                <div className="relative mb-8">
                    <div className="absolute inset-0 bg-indigo-500/30 blur-xl rounded-full animate-pulse"></div>
                    <div className="bg-[#151928] p-4 rounded-2xl relative z-10 border border-white/5 shadow-2xl">
                        <BrainCircuit size={48} className="text-indigo-400 animate-pulse" />
                    </div>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">AI is weaving your path...</h2>
                <p className="text-slate-400 text-lg max-w-md text-center">Formulating a personalized learning strategy for <strong className="text-indigo-300">{user?.goal}</strong>.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-slate-400">
                <div className="bg-rose-500/10 p-5 rounded-2xl border border-rose-500/20 mb-6 text-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.1)]">
                    <AlertCircle size={48} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Generation Disturbed</h2>
                <p className="mb-8 text-center max-w-md">{error}</p>
                <button
                    onClick={fetchLearningData}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-lg hover:shadow-xl border border-white/5 hover:border-white/10"
                >
                    Attempt Regeneration
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto pb-20 pt-4 animate-in fade-in duration-500">
            {/* Header & Roadmap Visualization */}
            <header className="mb-10 relative">
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-indigo-500/10 blur-[60px] rounded-full pointer-events-none"></div>

                <div className="text-center md:text-left mb-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-sm font-semibold tracking-wide uppercase mb-4 shadow-sm backdrop-blur-sm">
                        <Sparkles size={14} className="text-indigo-400" /> Current Module
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4 tracking-tight leading-tight">
                        {data.roadmap_step}
                    </h1>
                    <p className="text-slate-400 text-lg flex items-center justify-center md:justify-start gap-2">
                        Curated for <strong className="text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-md">{user.level}</strong> level
                    </p>
                </div>

                {/* Full Roadmap Tracker */}
                {data.full_roadmap && data.full_roadmap.length > 0 && (
                    <div className="bg-[#151928]/40 border border-white/5 rounded-2xl p-6 hidden md:block">
                        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Your Custom Learning Path</h3>
                        <div className="flex items-center justify-between relative">
                            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -translate-y-1/2"></div>
                            {data.full_roadmap.map((step, idx) => {
                                const isCurrent = step === data.roadmap_step;
                                const isPast = data.full_roadmap.indexOf(data.roadmap_step) > idx && !isCurrent;

                                return (
                                    <div key={idx} className="relative z-10 flex flex-col items-center group w-1/5">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 border-[#0f111a] transition-all duration-300 
                                            ${isCurrent ? 'bg-indigo-500 scale-125 shadow-[0_0_15px_rgba(99,102,241,0.5)]' :
                                                isPast ? 'bg-emerald-500' : 'bg-slate-700'}`}>
                                            {isPast && <CheckCircle2 size={14} className="text-[#0f111a]" />}
                                            {isCurrent && <div className="w-2 h-2 rounded-full bg-white animate-ping"></div>}
                                        </div>
                                        <div className="absolute top-10 w-32 text-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                            <div className="bg-[#1e2336] text-xs text-slate-200 py-1 px-2 rounded-md shadow-lg border border-white/5 inline-block">
                                                {step}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </header>

            {/* Premium Tabs */}
            <div className="flex p-1.5 bg-[#151928]/80 backdrop-blur-md border border-white/5 rounded-2xl mb-8 w-full max-w-md mx-auto md:mx-0 shadow-lg">
                <button
                    onClick={() => setActiveTab('learn')}
                    className={`flex-1 py-3 px-4 font-semibold text-sm rounded-xl transition-all duration-300 flex justify-center items-center gap-2 ${activeTab === 'learn' ? 'bg-indigo-600/20 text-indigo-300 shadow-sm border border-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                    <BookOpen size={18} />
                    Theory
                </button>
                <button
                    onClick={() => setActiveTab('quiz')}
                    className={`flex-1 py-3 px-4 font-semibold text-sm rounded-xl transition-all duration-300 flex justify-center items-center gap-2 ${activeTab === 'quiz' ? 'bg-purple-600/20 text-purple-300 shadow-sm border border-purple-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                >
                    <PenTool size={18} />
                    Knowledge Check
                    {quizResult && <CheckCircle2 size={16} className="text-emerald-400 ml-1" />}
                </button>
            </div>

            <div className="relative">
                {/* Learn Tab Content */}
                {activeTab === 'learn' && (
                    <div className="space-y-8 animate-in slide-in-from-right-8 fade-in duration-500 fill-mode-both">
                        <div className="bg-[#151928]/60 backdrop-blur-xl border border-white/5 rounded-[2rem] p-8 md:p-12 text-slate-300 shadow-2xl prose prose-invert prose-indigo max-w-none prose-p:leading-loose prose-h3:text-indigo-300 prose-headings:font-bold prose-strong:text-indigo-200">
                            {data.explanation.split('\n').map((paragraph, idx) => (
                                <p key={idx} className="mb-6 text-lg font-light tracking-wide">{paragraph}</p>
                            ))}
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                onClick={() => setActiveTab('quiz')}
                                className="group bg-white text-indigo-950 px-8 py-4 rounded-2xl font-bold transition-all duration-300 flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] hover:scale-[1.02]"
                            >
                                Start Quiz <ArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Quiz Tab Content */}
                {activeTab === 'quiz' && (
                    <div className="space-y-8 animate-in slide-in-from-left-8 fade-in duration-500 fill-mode-both">
                        {!quizResult ? (
                            <>
                                <div className="space-y-6">
                                    {data.quiz.map((q, qIdx) => (
                                        <div key={q.id} className="bg-[#151928]/80 backdrop-blur-xl border border-white/5 rounded-3xl p-8 shadow-xl relative overflow-hidden group hover:border-indigo-500/20 transition-all duration-300">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none"></div>

                                            <div className="flex items-start gap-4 mb-6">
                                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/20 shadow-inner">
                                                    {qIdx + 1}
                                                </div>
                                                <h3 className="text-xl font-semibold text-white pt-1.5 leading-snug">
                                                    {q.question}
                                                </h3>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {Object.entries(q.options).map(([key, val]) => (
                                                    <div
                                                        key={key}
                                                        onClick={() => handleOptionSelect(q.id, key)}
                                                        className={`
                                                            cursor-pointer p-5 rounded-2xl border transition-all duration-200 flex items-start gap-4 shadow-sm
                                                            ${quizAnswers[q.id] === key
                                                                ? 'bg-indigo-600/15 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500/30 -translate-y-0.5'
                                                                : 'bg-[#0d1017]/80 border-slate-700/50 hover:bg-slate-800 hover:border-slate-500'}
                                                        `}
                                                    >
                                                        <div className={`flex-shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center text-sm font-bold shadow-sm transition-colors
                                                            ${quizAnswers[q.id] === key ? 'bg-indigo-500 border-indigo-400 text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-slate-800 border-slate-600 text-slate-400'}
                                                        `}>
                                                            {key}
                                                        </div>
                                                        <span className={`pt-0.5 leading-relaxed font-medium ${quizAnswers[q.id] === key ? 'text-indigo-100' : 'text-slate-300'}`}>
                                                            {val}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end pt-6 mb-10">
                                    <button
                                        onClick={submitQuiz}
                                        disabled={submitting}
                                        className="group bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white px-10 py-5 rounded-2xl font-extrabold transition-all duration-300 hover:shadow-[0_0_40px_rgba(168,85,247,0.4)] disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] text-lg flex items-center gap-3 w-full md:w-auto justify-center"
                                    >
                                        {submitting ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Analyzing Results
                                            </>
                                        ) : 'Submit Evaluation'}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="bg-[#151928]/80 backdrop-blur-2xl border border-white/5 rounded-[3rem] p-10 md:p-14 text-center shadow-2xl relative overflow-hidden max-w-2xl mx-auto">
                                <div className={`absolute top-0 inset-x-0 h-2 ${quizResult.score > 70 ? 'bg-gradient-to-r from-emerald-400 to-teal-500' : quizResult.score < 40 ? 'bg-gradient-to-r from-rose-400 to-red-500' : 'bg-gradient-to-r from-amber-400 to-orange-500'}`}></div>

                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-indigo-500/5 blur-[100px] pointer-events-none"></div>

                                <div className="relative z-10">
                                    <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-[#0d1017] mb-8 shadow-inner border border-white/5 relative">
                                        <div className={`absolute inset-0 rounded-full blur-xl opacity-20 ${quizResult.score > 70 ? 'bg-emerald-500' : quizResult.score < 40 ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
                                        <span className={`text-5xl font-extrabold relative z-10 ${quizResult.score > 70 ? 'text-emerald-400' : quizResult.score < 40 ? 'text-rose-400' : 'text-amber-400'}`}>
                                            {quizResult.score}%
                                        </span>
                                    </div>

                                    <h2 className="text-3xl font-extrabold text-white mb-3">
                                        {quizResult.score > 70 ? 'Outstanding! 🌟' : quizResult.score < 40 ? 'Needs Practice Focus' : 'Good Effort! 👍'}
                                    </h2>
                                    <p className="text-slate-400 mb-10 max-w-sm mx-auto">The AI has evaluated your performance and adjusted your learning trajectory accordingly.</p>

                                    <div className="grid grid-cols-2 gap-6 max-w-md mx-auto mb-12">
                                        <div className="bg-[#0d1017]/80 p-5 rounded-2xl border border-white/5 shadow-sm text-center">
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Accuracy</p>
                                            <p className="text-3xl font-extrabold text-white">
                                                <span className="text-emerald-400">{quizResult.correct_count}</span>
                                                <span className="text-slate-600 text-2xl mx-1">/</span>
                                                <span className="text-slate-300">{quizResult.total}</span>
                                            </p>
                                        </div>
                                        <div className="bg-[#0d1017]/80 p-5 rounded-2xl border border-white/5 shadow-sm text-center">
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">New Level</p>
                                            <p className="flex justify-center mt-1">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20">
                                                    <Award size={16} />
                                                    {quizResult.new_level}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                        <button
                                            onClick={() => navigate('/dashboard')}
                                            className="bg-[#0d1017] hover:bg-slate-800 text-white px-8 py-4 rounded-2xl font-bold transition-all border border-white/5 hover:border-white/10"
                                        >
                                            View Dashboard
                                        </button>
                                        <button
                                            onClick={fetchLearningData}
                                            className="bg-white text-indigo-950 px-8 py-4 rounded-2xl font-bold transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:scale-[1.02] flex justify-center items-center gap-2"
                                        >
                                            Next Topic <ChevronRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Learning;
