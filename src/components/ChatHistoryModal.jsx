import React, { useState, useEffect } from 'react';
import { X, Clock, Trash2, Filter, RefreshCw } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { BRAND } from '../constants/brand';
import { TEAMS } from '../constants/data';

const ChatHistoryModal = ({ isOpen, onClose, userEmail, currentTeamId, onLoadChat }) => {
    const [chatHistory, setChatHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState('all');
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen) {
            loadChatHistory();
        }
    }, [isOpen, selectedTeam]);

    const loadChatHistory = async () => {
        setLoading(true);
        setError(null);
        try {
            let query = supabase
                .from('chat_history')
                .select('*')
                .eq('user_email', userEmail)
                .order('created_at', { ascending: false });

            if (selectedTeam !== 'all') {
                query = query.eq('team_id', selectedTeam);
            }

            const { data, error: fetchError } = await query;

            if (fetchError) throw fetchError;

            setChatHistory(data || []);
        } catch (err) {
            console.error('Error loading chat history:', err);
            setError('Failed to load chat history. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const deleteChat = async (chatId) => {
        try {
            const { error: deleteError } = await supabase
                .from('chat_history')
                .delete()
                .eq('id', chatId);

            if (deleteError) throw deleteError;

            // Remove from local state
            setChatHistory(prev => prev.filter(chat => chat.id !== chatId));
        } catch (err) {
            console.error('Error deleting chat:', err);
            setError('Failed to delete chat. Please try again.');
        }
    };

    const handleLoadChat = (chat) => {
        onLoadChat({
            teamId: chat.team_id,
            contentType: chat.content_type,
            topic: chat.topic,
            keyPoints: chat.key_points || '',
            generatedText: chat.generated_text,
            mode: chat.mode
        });
        onClose();
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    const getTeamInfo = (teamId) => {
        return TEAMS.find(t => t.id === teamId) || { name: 'Unknown', icon: Filter };
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-gray-200 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-[#131313]" style={{ fontFamily: BRAND.fonts.heading }}>
                            Saved Chat History
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">Load previous conversations and content</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Filter Bar */}
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                    <div className="flex items-center gap-3">
                        <Filter size={16} className="text-gray-500" />
                        <select
                            value={selectedTeam}
                            onChange={(e) => setSelectedTeam(e.target.value)}
                            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-[#6C63FF] focus:ring-2 focus:ring-[#6C63FF] focus:ring-opacity-20 outline-none transition-all"
                            style={{ fontFamily: BRAND.fonts.body }}
                        >
                            <option value="all">All Teams</option>
                            {TEAMS.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                            ))}
                        </select>
                        <button
                            onClick={loadChatHistory}
                            className="ml-auto px-4 py-2 text-sm font-medium text-[#6C63FF] hover:bg-[#6C63FF] hover:text-white rounded-lg transition-all flex items-center gap-2"
                            style={{ fontFamily: BRAND.fonts.heading }}
                        >
                            <RefreshCw size={14} />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="text-center">
                                <RefreshCw className="animate-spin mx-auto mb-3 text-[#6C63FF]" size={32} />
                                <p className="text-gray-500">Loading chat history...</p>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="text-center text-red-500">
                                <p>{error}</p>
                                <button
                                    onClick={loadChatHistory}
                                    className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                >
                                    Try Again
                                </button>
                            </div>
                        </div>
                    ) : chatHistory.length === 0 ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="text-center text-gray-400">
                                <Clock size={48} className="mx-auto mb-4 opacity-20" />
                                <p className="text-lg font-medium">No saved chats yet</p>
                                <p className="text-sm mt-2">Start generating content and save your conversations</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {chatHistory.map((chat) => {
                                const teamInfo = getTeamInfo(chat.team_id);
                                const TeamIcon = teamInfo.icon;
                                
                                return (
                                    <div
                                        key={chat.id}
                                        className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all cursor-pointer group"
                                        onClick={() => handleLoadChat(chat)}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                {/* Team Badge */}
                                                <div className="flex items-center gap-2 mb-2">
                                                    <TeamIcon size={14} className="text-[#6C63FF]" />
                                                    <span className="text-xs font-semibold text-[#6C63FF] uppercase tracking-wider">
                                                        {teamInfo.name}
                                                    </span>
                                                    <span className="text-xs text-gray-400">•</span>
                                                    <span className="text-xs text-gray-500">{chat.content_type}</span>
                                                    <span className="text-xs text-gray-400">•</span>
                                                    <span className="text-xs text-gray-500 capitalize">{chat.mode} mode</span>
                                                </div>

                                                {/* Topic */}
                                                <h3 className="text-base font-bold text-[#131313] mb-2 truncate" style={{ fontFamily: BRAND.fonts.heading }}>
                                                    {chat.topic}
                                                </h3>

                                                {/* Preview */}
                                                <p className="text-sm text-gray-600 line-clamp-2 mb-2" style={{ fontFamily: BRAND.fonts.body }}>
                                                    {chat.generated_text.substring(0, 150)}...
                                                </p>

                                                {/* Timestamp */}
                                                <div className="flex items-center gap-2 text-xs text-gray-400">
                                                    <Clock size={12} />
                                                    {formatDate(chat.created_at)}
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        deleteChat(chat.id);
                                                    }}
                                                    className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-500"
                                                    title="Delete chat"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-between items-center">
                    <p className="text-xs text-gray-500">
                        {chatHistory.length} {chatHistory.length === 1 ? 'chat' : 'chats'} found
                    </p>
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors font-medium"
                        style={{ fontFamily: BRAND.fonts.heading }}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatHistoryModal;
