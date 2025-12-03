import React, { useState } from 'react';
import { ChevronLeft, Sparkles, FileText, Copy, Check, Edit3, Layout, Save, History } from 'lucide-react';
import { BRAND } from '../constants/brand';
import { supabase } from '../supabaseClient';
import ChatHistoryModal from './ChatHistoryModal';

// --- API Helper ---
const generateContent = async (apiKey, prompt, systemInstruction) => {
    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    systemInstruction: { parts: [{ text: systemInstruction }] }
                })
            }
        );

        if (!response.ok) throw new Error('API Request Failed');

        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "Error generating content.";
    } catch (error) {
        console.error("Generation Error Details:", error);
        // console.error("Response Status:", response?.status, response?.statusText);
        return "Sorry, I couldn't generate that content right now. Please check your connection or try again.";
    }
};

const ContentEditor = ({ team, userEmail, onBack, onTransfer }) => {
    const [mode, setMode] = useState('ai'); // 'ai' or 'manual'
    const [selectedType, setSelectedType] = useState(team.contentTypes[0]);
    const [topic, setTopic] = useState('');
    const [keyPoints, setKeyPoints] = useState('');
    const [generatedText, setGeneratedText] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [copied, setCopied] = useState(false);
    const [saved, setSaved] = useState(false);
    const [showChatHistory, setShowChatHistory] = useState(false);
    const apiKey = "AIzaSyAnM8mH9qoRLDqMaV8B4A81dZxYu3TBQLk"; // Injected by environment

    // Usage Limit Logic
    const getUsageCount = () => {
        const stored = localStorage.getItem(`newtral_ai_usage_${userEmail}`);
        return stored ? parseInt(stored, 10) : 0;
    };

    const [usageCount, setUsageCount] = useState(getUsageCount());
    const USAGE_LIMIT = 10;
    const isUnlimitedUser = userEmail === 'anuraag@newtral.io';
    const isLimitReached = !isUnlimitedUser && usageCount >= USAGE_LIMIT;

    const handleGenerate = async () => {
        if (!topic) return;
        if (isLimitReached) return;

        setIsGenerating(true);
        setGeneratedText(''); // Clear previous

        const systemPrompt = `
      You are the internal AI content assistant for Newtral, a sustainability technology company.
      
      BRAND IDENTITY:
      - Name: Newtral (Logo has a bold 'N' and circular form)
      - Mission: Drive businesses toward net zero. Accelerate measurement, Reporting, and Reduction with AI-Driven Workflows.
      - Voice: Professional yet Friendly. Innovative, Clear, Trustworthy.
      - Tone: Optimistic about the future of sustainability.
      - Key Terms: "Industry-Specific Sustainability", "AI-Driven Workflows", "Net Zero".

      TASK:
      - Role: Acting as a member of the ${team.name} team.
      - Output: ${selectedType.label}.
      - Context: ${selectedType.prompt}
      
      Please format the output cleanly using Markdown.
    `;

        const userPrompt = `
      Topic: ${topic}
      Key Points to Include: ${keyPoints}
      
      Please write the content now, keeping the Newtral brand voice in mind.
    `;

        const result = await generateContent(apiKey, userPrompt, systemPrompt);
        setGeneratedText(result);

        // Increment usage
        if (!result.startsWith("Sorry") && !result.startsWith("Error")) {
            const newCount = usageCount + 1;
            setUsageCount(newCount);
            localStorage.setItem(`newtral_ai_usage_${userEmail}`, newCount.toString());
        }

        setIsGenerating(false);
    };

    const copyToClipboard = () => {
        if (!generatedText) return;
        const textArea = document.createElement("textarea");
        textArea.value = generatedText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const saveChatHistory = async () => {
        if (!generatedText || !topic) return;

        try {
            const { data, error } = await supabase
                .from('chat_history')
                .insert([
                    {
                        user_email: userEmail,
                        team_id: team.id,
                        team_name: team.name,
                        content_type: selectedType.label,
                        topic: topic,
                        key_points: keyPoints,
                        generated_text: generatedText,
                        mode: mode
                    }
                ]);

            if (error) throw error;

            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (error) {
            console.error('Error saving chat history:', error);
            alert('Failed to save chat. Please try again.');
        }
    };

    const loadChatFromHistory = (chatData) => {
        setTopic(chatData.topic);
        setKeyPoints(chatData.keyPoints);
        setGeneratedText(chatData.generatedText);
        setMode(chatData.mode);

        // Find and set the content type
        const contentType = team.contentTypes.find(ct => ct.label === chatData.contentType);
        if (contentType) {
            setSelectedType(contentType);
        }
    };

    return (
        <div className="flex flex-col h-full animate-fadeIn">
            {/* Header */}
            <div className="flex items-center mb-6 pb-4 border-b border-gray-100">
                <button
                    onClick={onBack}
                    className="p-2 mr-3 hover:bg-gray-100 rounded-lg text-[#5A5A5A] transition-colors"
                >
                    <ChevronLeft size={20} />
                </button>
                <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#F76834] uppercase tracking-wider" style={{ fontFamily: BRAND.fonts.heading }}>
                        <team.icon size={16} /> {team.name} AI Assistant
                    </div>
                    <h2 className="text-2xl font-bold text-[#131313]" style={{ fontFamily: BRAND.fonts.heading }}>Content Generation</h2>
                </div>

                {/* Mode Toggle */}
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button
                        onClick={() => setMode('ai')}
                        className={`px-4 py-2 text-sm font-semibold rounded-md transition-all flex items-center gap-2 ${mode === 'ai' ? 'bg-white shadow text-[#6C63FF]' : 'text-gray-500 hover:text-gray-700'}`}
                        style={{ fontFamily: BRAND.fonts.heading }}
                    >
                        <Sparkles size={14} /> AI Generate
                    </button>
                    <button
                        onClick={() => setMode('manual')}
                        className={`px-4 py-2 text-sm font-semibold rounded-md transition-all flex items-center gap-2 ${mode === 'manual' ? 'bg-white shadow text-[#F76834]' : 'text-gray-500 hover:text-gray-700'}`}
                        style={{ fontFamily: BRAND.fonts.heading }}
                    >
                        <Edit3 size={14} /> Manual Entry
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
                {/* Input Column */}
                <div className="lg:col-span-5 flex flex-col gap-6">

                    {mode === 'ai' ? (
                        /* AI MODE INPUTS */
                        <div className="space-y-4 animate-fadeIn">
                            <div>
                                <label className="block text-sm font-semibold text-[#131313] mb-2" style={{ fontFamily: BRAND.fonts.heading }}>Content Type</label>
                                <div className="grid grid-cols-1 gap-2">
                                    {team.contentTypes.map((type) => (
                                        <button
                                            key={type.id}
                                            onClick={() => setSelectedType(type)}
                                            className={`p-3 rounded-lg text-left text-sm transition-all border ${selectedType.id === type.id
                                                ? 'bg-[#6C63FF] text-white border-[#6C63FF] shadow-md'
                                                : 'bg-white text-[#5A5A5A] border-gray-200 hover:border-[#6C63FF]'
                                                }`}
                                            style={{ fontFamily: BRAND.fonts.body }}
                                        >
                                            {type.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#131313] mb-2" style={{ fontFamily: BRAND.fonts.heading }}>Topic / Title</label>
                                <input
                                    type="text"
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="e.g., Q3 Product Update, Partnership with EcoCorp..."
                                    className="w-full p-3 rounded-lg border border-gray-200 focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF] focus:ring-opacity-20 outline-none transition-all"
                                    style={{ fontFamily: BRAND.fonts.body }}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[#131313] mb-2" style={{ fontFamily: BRAND.fonts.heading }}>Key Details & Context</label>
                                <textarea
                                    value={keyPoints}
                                    onChange={(e) => setKeyPoints(e.target.value)}
                                    placeholder="List specific stats, names, or features to include..."
                                    className="w-full p-3 h-32 rounded-lg border border-gray-200 focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF] focus:ring-opacity-20 outline-none transition-all resize-none"
                                    style={{ fontFamily: BRAND.fonts.body }}
                                />
                            </div>

                            <div className="pt-2">
                                <div className="flex justify-between text-xs font-semibold mb-2" style={{ fontFamily: BRAND.fonts.heading }}>
                                    <span className={isLimitReached ? "text-red-500" : "text-gray-500"}>
                                        {isUnlimitedUser ? "Unlimited Access" : `Generations Used: ${usageCount} / ${USAGE_LIMIT}`}
                                    </span>
                                </div>
                                <button
                                    onClick={handleGenerate}
                                    disabled={isGenerating || !topic || isLimitReached}
                                    className={`w-full py-4 rounded-lg font-bold text-white flex items-center justify-center gap-2 transition-all shadow-lg ${isGenerating || !topic || isLimitReached
                                        ? 'bg-gray-300 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-[#6C63FF] to-[#F76834] hover:opacity-90 transform hover:-translate-y-0.5'
                                        }`}
                                    style={{ fontFamily: BRAND.fonts.heading }}
                                >
                                    {isGenerating ? (
                                        <>
                                            <Sparkles className="animate-spin" size={20} /> Generating...
                                        </>
                                    ) : isLimitReached ? (
                                        <>Limit Reached</>
                                    ) : (
                                        <>
                                            <Sparkles size={20} /> Generate Draft
                                        </>
                                    )}
                                </button>
                                {isLimitReached && (
                                    <p className="text-xs text-red-500 mt-2 text-center">
                                        You have reached your daily limit of {USAGE_LIMIT} generations.
                                    </p>
                                )}
                            </div>
                        </div>
                    ) : (
                        /* MANUAL MODE INPUTS */
                        <div className="space-y-4 animate-fadeIn">
                            <div>
                                <label className="block text-sm font-semibold text-[#131313] mb-2" style={{ fontFamily: BRAND.fonts.heading }}>Document Title</label>
                                <input
                                    type="text"
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="Enter document title..."
                                    className="w-full p-3 rounded-lg border border-gray-200 focus:border-[#F76834] focus:ring-2 focus:ring-[#F76834] focus:ring-opacity-20 outline-none transition-all"
                                    style={{ fontFamily: BRAND.fonts.body }}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-[#131313] mb-2" style={{ fontFamily: BRAND.fonts.heading }}>Content</label>
                                <textarea
                                    value={generatedText}
                                    onChange={(e) => setGeneratedText(e.target.value)}
                                    placeholder="Type your content here..."
                                    className="w-full p-3 h-[400px] rounded-lg border border-gray-200 focus:border-[#F76834] focus:ring-2 focus:ring-[#F76834] focus:ring-opacity-20 outline-none transition-all resize-none"
                                    style={{ fontFamily: BRAND.fonts.body }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Output Column */}
                <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col h-[600px] lg:h-auto overflow-hidden">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <span className="text-sm font-semibold text-[#5A5A5A] flex items-center gap-2" style={{ fontFamily: BRAND.fonts.heading }}>
                            <FileText size={16} /> {mode === 'ai' ? 'Generated Output' : 'Preview'}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setShowChatHistory(true)}
                                className="text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-800 px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5"
                                style={{ fontFamily: BRAND.fonts.heading }}
                                title="View chat history"
                            >
                                <History size={14} />
                                History
                            </button>
                            {generatedText && (
                                <>
                                    <button
                                        onClick={saveChatHistory}
                                        className="text-xs font-medium text-green-600 hover:bg-green-600 hover:text-white px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5"
                                        style={{ fontFamily: BRAND.fonts.heading }}
                                    >
                                        {saved ? <Check size={14} /> : <Save size={14} />}
                                        {saved ? 'Saved!' : 'Save Chat'}
                                    </button>
                                    <button
                                        onClick={copyToClipboard}
                                        className="text-xs font-medium text-[#6C63FF] hover:bg-[#6C63FF] hover:text-white px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5"
                                        style={{ fontFamily: BRAND.fonts.heading }}
                                    >
                                        {copied ? <Check size={14} /> : <Copy size={14} />}
                                        {copied ? 'Copied!' : 'Copy Text'}
                                    </button>
                                    <button
                                        onClick={() => onTransfer({ title: topic, content: generatedText, teamId: team.id })}
                                        className="text-xs font-medium text-white bg-[#F76834] hover:bg-[#d95627] px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 shadow-sm"
                                        style={{ fontFamily: BRAND.fonts.heading }}
                                    >
                                        <Edit3 size={14} /> Edit in Doc Creator
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 p-6 overflow-y-auto bg-white font-sans text-[#131313] leading-relaxed whitespace-pre-wrap" style={{ fontFamily: BRAND.fonts.body }}>
                        {generatedText ? (
                            mode === 'ai' ? (
                                <textarea
                                    value={generatedText}
                                    onChange={(e) => setGeneratedText(e.target.value)}
                                    className="w-full h-full p-0 border-0 focus:ring-0 resize-none outline-none text-[#131313] leading-relaxed font-sans"
                                    style={{ fontFamily: BRAND.fonts.body }}
                                    placeholder="Generated content will appear here..."
                                />
                            ) : (
                                <div className="prose max-w-none">
                                    <h3 className="text-xl font-bold mb-4">{topic || 'Untitled Document'}</h3>
                                    <div className="whitespace-pre-wrap">{generatedText}</div>
                                </div>
                            )
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 p-8">
                                <Layout size={48} className="mb-4 opacity-20" />
                                <p>
                                    {mode === 'ai'
                                        ? "Select a content type and topic to generate a draft aligned with Newtral's brand guidelines."
                                        : "Start typing in the input field to see your content preview here."}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Chat History Modal */}
            <ChatHistoryModal
                isOpen={showChatHistory}
                onClose={() => setShowChatHistory(false)}
                userEmail={userEmail}
                currentTeamId={team.id}
                onLoadChat={loadChatFromHistory}
            />
        </div>
    );
};

export default ContentEditor;
