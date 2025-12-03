import React, { useState, useEffect } from 'react';
import { ArrowRight, Printer, LogOut } from 'lucide-react';
import { BRAND } from './constants/brand';
import { TEAMS } from './constants/data';
import TeamCard from './components/TeamCard';
import ContentEditor from './components/ContentEditor';
import DocumentCreator from './components/DocumentCreator';
import LoginPage from './components/LoginPage';
import { useAuth } from './context/AuthContext';

const App = () => {
  const { user, loading, signOut } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeView, setActiveView] = useState('home'); // 'home', 'team-editor', 'doc-creator'
  const [activeTeam, setActiveTeam] = useState(null);
  const [transferData, setTransferData] = useState(null);

  // Force logout state
  const [showForceLogout, setShowForceLogout] = useState(false);

  useEffect(() => {
    let timer;
    if (loading) {
      timer = setTimeout(() => setShowForceLogout(true), 3000);
    } else {
      setShowForceLogout(false);
    }
    return () => clearTimeout(timer);
  }, [loading]);

  const handleForceLogout = async () => {
    try {
      await signOut();
    } catch (e) {
      console.error('Force logout error:', e);
    }
    window.location.reload();
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setActiveView('home');
      setIsProfileOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleTeamSelect = (team) => {
    setActiveTeam(team);
    setActiveView('team-editor');
  };

  const handleBackToHome = () => {
    setActiveTeam(null);
    setActiveView('home');
  };

  const handleTransferToDoc = (data) => {
    setTransferData(data);
    setActiveView('doc-creator');
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6C63FF] to-[#F76834] flex items-center justify-center text-white font-bold text-3xl shadow-lg mb-4 mx-auto animate-pulse">
            N
          </div>
          <p className="text-gray-600 mb-4">Loading...</p>

          {showForceLogout && (
            <button
              onClick={handleForceLogout}
              className="text-xs text-red-500 underline hover:text-red-700 cursor-pointer"
            >
              Stuck? Click here to force logout
            </button>
          )}
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#131313] font-sans selection:bg-[#6C63FF] selection:text-white">
      <style>{`
        body { font-family: 'Inter', sans-serif; }
        .font-heading { font-family: 'Anek Latin', sans-serif; }
        .brand-gradient-text {
          background: linear-gradient(135deg, #6C63FF 0%, #F76834 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        /* Print Styles - REFINED */
        @media print {
            @page { margin: 0; size: auto; }
            body { background: white; }
            
            /* Hide ALL UI Elements explicitly */
            .no-print, nav, button, .sidebar-column { display: none !important; }
            
            /* Reset Main Layout constraints */
            .main-layout-container {
                display: block !important;
                height: auto !important;
                overflow: visible !important;
            }
            
            /* Reset Grid Layout */
            .grid-container {
                display: block !important;
                height: auto !important;
                overflow: visible !important;
            }
            
            /* Reset Preview Column - The most critical part */
            .preview-column {
                display: block !important;
                width: 100% !important;
                height: auto !important;
                overflow: visible !important;
                background: white !important;
                border: none !important;
                margin: 0 !important;
                padding: 0 !important;
                position: absolute !important;
                top: 0 !important;
                left: 0 !important;
            }

            /* Page Styling */
            .a4-page {
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
                page-break-after: always;
                break-after: page;
                width: 210mm !important;
                min-height: 297mm !important;
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
                opacity: 1 !important;
                transform: none !important;
            }

            /* Remove the last page break to avoid an empty sheet at the end */
            .a4-page:last-child {
                break-after: auto;
                page-break-after: auto;
            }

            /* Hide the background grid pattern */
            .print-hidden-bg {
                display: none !important;
            }

            /* Reset the scale wrapper */
            .print-scale-reset {
                transform: none !important;
            }
        }
      `}</style>

      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleBackToHome}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6C63FF] to-[#F76834] flex items-center justify-center text-white font-bold text-lg">
              N
            </div>
            <span className="font-bold text-xl tracking-tight" style={{ fontFamily: BRAND.fonts.heading }}>newtral<span className="text-[#F76834]">.studio</span></span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={handleBackToHome}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activeView !== 'doc-creator' ? 'bg-white shadow text-[#131313]' : 'text-[#5A5A5A] hover:bg-gray-200'}`}
                style={{ fontFamily: BRAND.fonts.body }}
              >
                AI Assistant
              </button>
              <button
                onClick={() => setActiveView('doc-creator')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${activeView === 'doc-creator' ? 'bg-white shadow text-[#131313]' : 'text-[#5A5A5A] hover:bg-gray-200'}`}
                style={{ fontFamily: BRAND.fonts.body }}
              >
                Document Creator
              </button>
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="w-8 h-8 rounded-full bg-[#131313] text-white flex items-center justify-center text-xs hover:ring-2 hover:ring-offset-2 hover:ring-[#131313] transition-all focus:outline-none"
                title={user?.email}
              >
                {user?.email ? user.email.substring(0, 2).toUpperCase() : 'JD'}
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 animate-fadeIn origin-top-right">
                  <div className="px-4 py-2 border-b border-gray-50">
                    <p className="text-xs text-gray-500" style={{ fontFamily: BRAND.fonts.body }}>Signed in as</p>
                    <p className="text-sm font-semibold text-[#131313] truncate" style={{ fontFamily: BRAND.fonts.body }}>{user?.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    style={{ fontFamily: BRAND.fonts.body }}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* VIEW: HOME */}
        {activeView === 'home' && (
          <div className="animate-slideUp">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: BRAND.fonts.heading }}>
                Create On-Brand Content,<br />
                <span className="brand-gradient-text">Instantly.</span>
              </h1>
              <p className="text-lg text-[#5A5A5A] max-w-2xl mx-auto mb-8" style={{ fontFamily: BRAND.fonts.body }}>
                Select your team below to access tailored AI tools, or switch to the Document Creator for print-ready assets.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {TEAMS.map((team) => (
                <TeamCard key={team.id} team={team} onClick={handleTeamSelect} />
              ))}
            </div>

            {/* Promo Card for Doc Creator */}
            <div
              onClick={() => setActiveView('doc-creator')}
              className="mt-8 p-6 bg-gradient-to-r from-[#131313] to-[#2A2A2A] rounded-xl text-white flex flex-col md:flex-row items-center justify-between cursor-pointer hover:shadow-lg transition-all group"
            >
              <div className="mb-4 md:mb-0">
                <h3 className="text-xl font-bold mb-1 flex items-center gap-2" style={{ fontFamily: BRAND.fonts.heading }}>
                  <Printer size={20} className="text-[#F76834]" />
                  Need a formal report?
                </h3>
                <p className="text-gray-400 text-sm" style={{ fontFamily: BRAND.fonts.body }}>Use the new Document Creator to build A4 PDF-ready reports, announcements, and briefings.</p>
              </div>
              <div className="flex items-center gap-2 font-semibold text-[#F76834] bg-white/10 px-4 py-2 rounded-lg group-hover:bg-white/20 transition-all" style={{ fontFamily: BRAND.fonts.heading }}>
                Open Creator <ArrowRight size={16} />
              </div>
            </div>

            {/* Quick Brand Reference Section */}
            <div className="mt-16 pt-10 border-t border-gray-200">
              <h3 className="text-lg font-bold mb-6 text-[#131313]" style={{ fontFamily: BRAND.fonts.heading }}>Brand Quick Reference</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-white rounded-lg border border-gray-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg shadow-sm" style={{ backgroundColor: BRAND.colors.ignite }}></div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-400" style={{ fontFamily: BRAND.fonts.heading }}>Ignite</p>
                    <p className="text-sm font-mono">{BRAND.colors.ignite}</p>
                  </div>
                </div>
                <div className="p-4 bg-white rounded-lg border border-gray-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg shadow-sm" style={{ backgroundColor: BRAND.colors.coreSignal }}></div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-400" style={{ fontFamily: BRAND.fonts.heading }}>Core Signal</p>
                    <p className="text-sm font-mono">{BRAND.colors.coreSignal}</p>
                  </div>
                </div>
                <div className="p-4 bg-white rounded-lg border border-gray-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg shadow-sm" style={{ backgroundColor: BRAND.colors.baseLayer }}></div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-400" style={{ fontFamily: BRAND.fonts.heading }}>Base</p>
                    <p className="text-sm font-mono">{BRAND.colors.baseLayer}</p>
                  </div>
                </div>
                <div className="p-4 bg-white rounded-lg border border-gray-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg shadow-sm" style={{ backgroundColor: BRAND.colors.black }}></div>
                  <div>
                    <p className="text-xs font-bold uppercase text-gray-400" style={{ fontFamily: BRAND.fonts.heading }}>Black</p>
                    <p className="text-sm font-mono">{BRAND.colors.black}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: TEAM EDITOR (AI) */}
        {activeView === 'team-editor' && activeTeam && (
          <ContentEditor team={activeTeam} userEmail={user?.email} onBack={handleBackToHome} onTransfer={handleTransferToDoc} />
        )}

        {/* VIEW: DOCUMENT CREATOR */}
        {activeView === 'doc-creator' && (
          <DocumentCreator onBack={handleBackToHome} initialData={transferData} onClearData={() => setTransferData(null)} />
        )}

      </main>
    </div>
  );
};

export default App;
