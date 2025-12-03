import React, { useState, useEffect } from 'react';
import { ChevronLeft, Printer, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { BRAND } from '../constants/brand';
import { TEMPLATES, TEAMS } from '../constants/data';
import Accordion from './ui/Accordion';
import ImageUpload from './ui/ImageUpload';
import MarkdownRenderer from './MarkdownRenderer';

const DocumentCreator = ({ onBack, initialData, onClearData }) => {
    // State for Pages
    const [selectedTeamId, setSelectedTeamId] = useState(initialData?.teamId || null);
    const [pages, setPages] = useState([{
        id: Date.now(),
        template: 'blank',
        title: initialData?.title || 'Newtral',
        subtitle: initialData ? 'AI Generated Draft' : 'Internal Document',
        date: new Date().toISOString().split('T')[0],
        headerTag: 'Confidential',
        section1Title: initialData ? 'Overview' : 'Executive Summary',
        section1Content: initialData?.content || 'Start typing your content here...',
        section1Image: null,
        section1Grayscale: true,
        section1ImageWidth: '300px',
        section1ImageFloat: 'right',
        section2Title: 'Key Details',
        section2Content: initialData ? ' ' : 'Start typing your content here...',
        section2Image: null,
        section2Grayscale: true,
        section2ImageWidth: '300px',
        section2ImageFloat: 'right',
        footer: 'Newtral Technologies Private Limited'
    }]);

    useEffect(() => {
        if (initialData && onClearData) {
            onClearData();
        }
    }, []);

    const [activePageIndex, setActivePageIndex] = useState(0);
    const [openSections, setOpenSections] = useState({ nav: true, settings: true, header: false, s1: false, s2: false });

    const activePage = pages[activePageIndex];

    // Actions
    const updatePage = (field, value) => {
        const newPages = [...pages];
        newPages[activePageIndex] = { ...newPages[activePageIndex], [field]: value };
        setPages(newPages);
    };

    const addPage = () => {
        const newPage = {
            id: Date.now(),
            template: 'blank',
            title: 'Newtral',
            subtitle: 'Continuation Page',
            date: activePage.date,
            headerTag: activePage.headerTag,
            section1Title: 'New Section',
            section1Content: '',
            section1Image: null,
            section1Grayscale: true,
            section1ImageWidth: '300px',
            section1ImageFloat: 'right',
            section2Title: 'New Section',
            section2Content: '',
            section2Image: null,
            section2Grayscale: true,
            section2ImageWidth: '300px',
            section2ImageFloat: 'right',
            footer: activePage.footer
        };
        setPages([...pages, newPage]);
        setActivePageIndex(pages.length);
    };

    const removePage = () => {
        if (pages.length === 1) return;
        const newPages = pages.filter((_, idx) => idx !== activePageIndex);
        setPages(newPages);
        setActivePageIndex(Math.max(0, activePageIndex - 1));
    };

    const applyTemplate = (templateKey) => {
        const t = TEMPLATES[templateKey].data;
        const newPages = [...pages];
        newPages[activePageIndex] = { ...newPages[activePageIndex], ...t };
        setPages(newPages);
    };

    const applyTeamTemplate = (contentType) => {
        const newPages = [...pages];
        newPages[activePageIndex] = {
            ...newPages[activePageIndex],
            section1Title: contentType.label,
            section1Content: contentType.prompt, // Using prompt as placeholder
            section2Title: 'Key Details',
            section2Content: ''
        };
        setPages(newPages);
    };

    const toggleSection = (section) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handlePrint = () => window.print();

    const formatDateForDisplay = (dateString) => {
        if (!dateString) return '';
        try {
            return new Date(dateString).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch (e) {
            return dateString;
        }
    };

    const scrollToPreview = (sectionId) => {
        const elementId = `page-${activePageIndex}-${sectionId}`;
        const element = document.getElementById(elementId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    // Helper for Resizable/Draggable Image
    const ResizableImage = ({ src, grayscale, width, float, onUpdate }) => {
        const handleDragEnd = (e) => {
            const parentWidth = e.currentTarget.parentElement.offsetWidth;
            const dropX = e.clientX - e.currentTarget.parentElement.getBoundingClientRect().left;

            // If dropped in the left half, float left. Otherwise right.
            const newFloat = dropX < parentWidth / 2 ? 'left' : 'right';
            onUpdate({ float: newFloat });
        };

        const handleMouseUp = (e) => {
            // Capture new width after resize
            // We use style.width because CSS resize sets inline style
            if (e.target.style.width) {
                onUpdate({ width: e.target.style.width });
            }
        };

        return (
            <div
                className={`relative group ${grayscale ? 'grayscale' : ''}`}
                style={{
                    float: float,
                    width: width,
                    margin: float === 'right' ? '0 0 1rem 1.5rem' : '0 1.5rem 1rem 0',
                    resize: 'horizontal',
                    overflow: 'hidden',
                    maxWidth: '100%',
                    minWidth: '150px'
                }}
                draggable="true"
                onDragEnd={handleDragEnd}
                onMouseUp={handleMouseUp}
            >
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors cursor-move flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                    <span className="bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">Drag to Move • Drag Edge to Resize</span>
                </div>
                <img
                    src={src}
                    className="w-full h-auto rounded-md shadow-sm select-none pointer-events-none" // pointer-events-none on img to allow div dragging
                    alt="Visual Asset"
                />
            </div>
        );
    };

    return (
        // MARKER: main-layout-container added for Print CSS targeting
        <div className="flex flex-col h-[calc(100vh-8rem)] animate-fadeIn main-layout-container">
            {/* Header */}
            <div className="flex items-center mb-6 pb-4 border-b border-gray-100 no-print flex-shrink-0">
                <button
                    onClick={onBack}
                    className="p-2 mr-3 hover:bg-gray-100 rounded-lg text-[#5A5A5A] transition-colors"
                >
                    <ChevronLeft size={20} />
                </button>
                <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#F76834] uppercase tracking-wider" style={{ fontFamily: BRAND.fonts.heading }}>
                        <Printer size={16} /> Print Studio
                    </div>
                    <h2 className="text-2xl font-bold text-[#131313]" style={{ fontFamily: BRAND.fonts.heading }}>Newtral Builder</h2>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handlePrint}
                        className="flex items-center gap-2 px-6 py-2 bg-[#131313] text-white rounded-lg hover:bg-gray-800 transition-all font-medium shadow-md"
                        style={{ fontFamily: BRAND.fonts.heading }}
                    >
                        <Printer size={18} /> Print / Save PDF
                    </button>
                </div>
            </div>

            {/* MARKER: grid-container added for Print CSS targeting */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0 grid-container">

                {/* SIDEBAR CONTROLS */}
                {/* MARKER: sidebar-column added for Print CSS targeting */}
                <div className="lg:col-span-4 flex flex-col no-print h-full overflow-hidden sidebar-column">
                    <div className="flex-1 overflow-y-auto pr-2 pb-4">
                        {/* 1. Navigation */}
                        <Accordion title="Page Navigation" isOpen={openSections.nav} onToggle={() => toggleSection('nav')}>
                            <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border border-gray-200 mb-4">
                                <button
                                    onClick={() => setActivePageIndex(Math.max(0, activePageIndex - 1))}
                                    disabled={activePageIndex === 0}
                                    className="p-2 hover:bg-white rounded-md disabled:opacity-30 transition-colors"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <span className="text-sm font-semibold text-gray-600" style={{ fontFamily: BRAND.fonts.body }}>
                                    Page {activePageIndex + 1} of {pages.length}
                                </span>
                                <button
                                    onClick={() => setActivePageIndex(Math.min(pages.length - 1, activePageIndex + 1))}
                                    disabled={activePageIndex === pages.length - 1}
                                    className="p-2 hover:bg-white rounded-md disabled:opacity-30 transition-colors"
                                >
                                    <ArrowRight size={16} />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={addPage} className="flex items-center justify-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-[#6C63FF] text-sm text-gray-600 hover:text-[#6C63FF] transition-colors" style={{ fontFamily: BRAND.fonts.heading }}>
                                    <Plus size={14} /> Add Page
                                </button>
                                <button onClick={removePage} disabled={pages.length === 1} className="flex items-center justify-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-red-500 text-sm text-gray-600 hover:text-red-500 transition-colors disabled:opacity-50" style={{ fontFamily: BRAND.fonts.heading }}>
                                    <Trash2 size={14} /> Delete Page
                                </button>
                            </div>
                        </Accordion>

                        {/* 2. Settings / Template */}
                        <Accordion title="Page Settings" isOpen={openSections.settings} onToggle={() => toggleSection('settings')}>
                            <label className="block text-xs font-bold text-gray-400 uppercase mb-2" style={{ fontFamily: BRAND.fonts.heading }}>Apply Template</label>
                            <div className="grid grid-cols-2 gap-2 mb-4">
                                {Object.entries(TEMPLATES).map(([key, t]) => (
                                    <button
                                        key={key}
                                        onClick={() => applyTemplate(key)}
                                        className="text-xs p-2 rounded border border-gray-100 bg-gray-50 hover:bg-[#F3F4F6] hover:border-[#6C63FF] text-left truncate transition-colors"
                                        style={{ fontFamily: BRAND.fonts.body }}
                                    >
                                        {t.name}
                                    </button>
                                ))}
                            </div>

                            {/* Team Templates Section */}
                            <div className="mb-4 pt-4 border-t border-gray-100">
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-2" style={{ fontFamily: BRAND.fonts.heading }}>Team Templates</label>
                                <select
                                    value={selectedTeamId || ''}
                                    onChange={(e) => setSelectedTeamId(e.target.value)}
                                    className="w-full p-2 mb-2 rounded border border-gray-200 text-xs bg-white focus:border-[#6C63FF] outline-none"
                                    style={{ fontFamily: BRAND.fonts.body }}
                                >
                                    <option value="">Select a Team...</option>
                                    {TEAMS.map(team => (
                                        <option key={team.id} value={team.id}>{team.name}</option>
                                    ))}
                                </select>

                                {selectedTeamId && (
                                    <div className="grid grid-cols-1 gap-2">
                                        {TEAMS.find(t => t.id === selectedTeamId)?.contentTypes.map(type => (
                                            <button
                                                key={type.id}
                                                onClick={() => applyTeamTemplate(type)}
                                                className="text-xs p-2 rounded border border-gray-100 bg-blue-50 hover:bg-blue-100 hover:border-blue-300 text-left truncate transition-colors text-blue-800"
                                                style={{ fontFamily: BRAND.fonts.body }}
                                            >
                                                {type.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-semibold text-[#131313] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>Date</label>
                                    <input
                                        type="date"
                                        value={activePage.date}
                                        onChange={(e) => updatePage('date', e.target.value)}
                                        onFocus={() => scrollToPreview('header')}
                                        className="w-full p-2 rounded-lg border border-gray-300 focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF] outline-none text-sm"
                                        style={{ fontFamily: BRAND.fonts.body }}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#131313] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>Footer Text</label>
                                    <textarea
                                        rows={2}
                                        value={activePage.footer}
                                        onChange={(e) => updatePage('footer', e.target.value)}
                                        onFocus={() => scrollToPreview('footer')}
                                        className="w-full p-2 rounded-lg border border-gray-300 focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF] outline-none text-sm resize-none"
                                        style={{ fontFamily: BRAND.fonts.body }}
                                    />
                                </div>
                            </div>
                        </Accordion>

                        {/* 3. Header Info */}
                        <Accordion title="Header Information" isOpen={openSections.header} onToggle={() => toggleSection('header')}>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-semibold text-[#131313] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>Main Title</label>
                                    <input type="text" value={activePage.title} onChange={(e) => updatePage('title', e.target.value)} onFocus={() => scrollToPreview('header')} className="w-full p-2 rounded-lg border border-gray-300 focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF] outline-none" style={{ fontFamily: BRAND.fonts.body }} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#131313] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>Subtitle</label>
                                    <input type="text" value={activePage.subtitle} onChange={(e) => updatePage('subtitle', e.target.value)} onFocus={() => scrollToPreview('subtitle')} className="w-full p-2 rounded-lg border border-gray-300 focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF] outline-none" style={{ fontFamily: BRAND.fonts.body }} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#131313] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>Header Tag (Top Right)</label>
                                    <input type="text" value={activePage.headerTag} onChange={(e) => updatePage('headerTag', e.target.value)} onFocus={() => scrollToPreview('header')} className="w-full p-2 rounded-lg border border-gray-300 focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF] outline-none" style={{ fontFamily: BRAND.fonts.body }} />
                                </div>
                            </div>
                        </Accordion>

                        {/* 4. Section 1 */}
                        <Accordion title="Content Block 1" isOpen={openSections.s1} onToggle={() => toggleSection('s1')}>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-semibold text-[#131313] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>Heading</label>
                                    <input type="text" value={activePage.section1Title} onChange={(e) => updatePage('section1Title', e.target.value)} onFocus={() => scrollToPreview('section1')} className="w-full p-2 rounded-lg border border-gray-300 focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF] outline-none" style={{ fontFamily: BRAND.fonts.body }} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#131313] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>Body Text (Markdown Supported)</label>
                                    <textarea value={activePage.section1Content} onChange={(e) => updatePage('section1Content', e.target.value)} onFocus={() => scrollToPreview('section1')} className="w-full p-2 h-48 rounded-lg border border-gray-300 focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF] outline-none resize-none text-sm font-mono bg-gray-50" style={{ fontFamily: 'monospace' }} />
                                </div>
                                <ImageUpload
                                    label="Visual Asset"
                                    currentImage={activePage.section1Image}
                                    isGrayscale={activePage.section1Grayscale}
                                    onImageChange={(img) => updatePage('section1Image', img)}
                                    onToggleGrayscale={() => updatePage('section1Grayscale', !activePage.section1Grayscale)}
                                    onRemove={() => updatePage('section1Image', null)}
                                />
                            </div>
                        </Accordion>

                        {/* 5. Section 2 */}
                        <Accordion title="Content Block 2" isOpen={openSections.s2} onToggle={() => toggleSection('s2')}>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-semibold text-[#131313] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>Heading</label>
                                    <input type="text" value={activePage.section2Title} onChange={(e) => updatePage('section2Title', e.target.value)} onFocus={() => scrollToPreview('section2')} className="w-full p-2 rounded-lg border border-gray-300 focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF] outline-none" style={{ fontFamily: BRAND.fonts.body }} />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-[#131313] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>Body Text (Markdown Supported)</label>
                                    <textarea value={activePage.section2Content} onChange={(e) => updatePage('section2Content', e.target.value)} onFocus={() => scrollToPreview('section2')} className="w-full p-2 h-48 rounded-lg border border-gray-300 focus:border-[#6C63FF] focus:ring-1 focus:ring-[#6C63FF] outline-none resize-none text-sm font-mono bg-gray-50" style={{ fontFamily: 'monospace' }} />
                                </div>
                                <ImageUpload
                                    label="Visual Asset"
                                    currentImage={activePage.section2Image}
                                    isGrayscale={activePage.section2Grayscale}
                                    onImageChange={(img) => updatePage('section2Image', img)}
                                    onToggleGrayscale={() => updatePage('section2Grayscale', !activePage.section2Grayscale)}
                                    onRemove={() => updatePage('section2Image', null)}
                                />
                            </div>
                        </Accordion>
                    </div>
                </div>

                {/* LIVE PREVIEW AREA */}
                {/* MARKER: preview-column added for Print CSS targeting */}
                <div className="lg:col-span-8 bg-[#E5E5E5] rounded-2xl border border-gray-200 p-12 flex flex-col items-center overflow-auto h-full print-container relative preview-column">
                    {/* Background Grid Pattern (Visual Only) */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none print-hidden-bg" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

                    <div className="transform scale-75 origin-top print-scale-reset">

                        {pages.map((page, idx) => (
                            <div
                                key={page.id}
                                id={`page-${idx}`}
                                className={`bg-white shadow-xl a4-page flex flex-col relative transition-all duration-300 ${idx === activePageIndex ? 'ring-4 ring-[#6C63FF]/20 z-10' : 'opacity-60 scale-95 z-0'}`}
                                style={{
                                    width: '210mm',
                                    minHeight: '297mm',
                                    padding: '48px',
                                    marginBottom: '48px',
                                    display: 'flex',
                                }}
                                onClick={() => setActivePageIndex(idx)}
                            >
                                {/* Header */}
                                <div id={`page-${idx}-header`} className="flex justify-between items-start mb-12 border-b-2 border-black pb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#6C63FF] to-[#F76834] flex items-center justify-center text-white font-bold text-xl shadow-sm">
                                            N
                                        </div>
                                        <div>
                                            <h1 className="text-3xl font-bold leading-none text-[#131313]" style={{ fontFamily: BRAND.fonts.heading, letterSpacing: '-0.02em' }}>
                                                {page.title}
                                            </h1>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-xs font-bold uppercase tracking-widest text-[#5A5A5A] mb-1" style={{ fontFamily: BRAND.fonts.heading }}>{formatDateForDisplay(page.date)}</div>
                                        <div className="text-xs font-bold uppercase tracking-widest text-[#F76834]" style={{ fontFamily: BRAND.fonts.heading }}>{page.headerTag}</div>
                                    </div>
                                </div>

                                {/* Subtitle */}
                                <div id={`page-${idx}-subtitle`} className="mb-10">
                                    <h2 className="text-xl text-[#5A5A5A] font-semibold" style={{ fontFamily: BRAND.fonts.heading, letterSpacing: '-0.01em' }}>
                                        {page.subtitle}
                                    </h2>
                                </div>

                                {/* Content Sections */}
                                <div className="flex-1 flex flex-col gap-10">
                                    {/* Section 1 */}
                                    <div id={`page-${idx}-section1`} className="flow-root">
                                        <h3 className="text-sm font-bold uppercase tracking-widest text-[#F76834] mb-3" style={{ fontFamily: BRAND.fonts.heading }}>
                                            {page.section1Title}
                                        </h3>
                                        <div className="relative">
                                            {page.section1Image && (
                                                <ResizableImage
                                                    src={page.section1Image}
                                                    grayscale={page.section1Grayscale}
                                                    width={page.section1ImageWidth}
                                                    float={page.section1ImageFloat}
                                                    onUpdate={(updates) => {
                                                        const newPages = [...pages];
                                                        newPages[idx] = {
                                                            ...newPages[idx],
                                                            ...(updates.width && { section1ImageWidth: updates.width }),
                                                            ...(updates.float && { section1ImageFloat: updates.float })
                                                        };
                                                        setPages(newPages);
                                                    }}
                                                />
                                            )}
                                            <div className="text-[#131313] text-sm leading-relaxed text-justify" style={{ fontFamily: BRAND.fonts.body }}>
                                                <MarkdownRenderer content={page.section1Content} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="h-px bg-gray-100 w-full"></div>

                                    {/* Section 2 */}
                                    <div id={`page-${idx}-section2`} className="flow-root">
                                        <h3 className="text-sm font-bold uppercase tracking-widest text-[#F76834] mb-3" style={{ fontFamily: BRAND.fonts.heading }}>
                                            {page.section2Title}
                                        </h3>
                                        <div className="relative">
                                            {page.section2Image && (
                                                <ResizableImage
                                                    src={page.section2Image}
                                                    grayscale={page.section2Grayscale}
                                                    width={page.section2ImageWidth}
                                                    float={page.section2ImageFloat}
                                                    onUpdate={(updates) => {
                                                        const newPages = [...pages];
                                                        newPages[idx] = {
                                                            ...newPages[idx],
                                                            ...(updates.width && { section2ImageWidth: updates.width }),
                                                            ...(updates.float && { section2ImageFloat: updates.float })
                                                        };
                                                        setPages(newPages);
                                                    }}
                                                />
                                            )}
                                            <div className="text-[#131313] text-sm leading-relaxed text-justify" style={{ fontFamily: BRAND.fonts.body }}>
                                                <MarkdownRenderer content={page.section2Content} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div id={`page-${idx}-footer`} className="mt-auto pt-8 border-t border-gray-200 flex justify-between items-end text-[#5A5A5A]" style={{ fontSize: '10px', fontFamily: BRAND.fonts.body, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    <div className="max-w-[70%]">
                                        <p>{page.footer}</p>
                                    </div>
                                    <div className="text-right">
                                        <p>Page {idx + 1}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DocumentCreator;
