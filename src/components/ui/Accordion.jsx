import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { BRAND } from '../../constants/brand';

const Accordion = ({ title, isOpen, onToggle, children }) => (
    <div className="border border-gray-200 rounded-lg bg-white mb-3 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        <button
            onClick={onToggle}
            className="w-full px-4 py-3 bg-gray-50 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
            style={{ fontFamily: BRAND.fonts.heading }}
        >
            {title}
            {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {isOpen && (
            <div className="p-4 border-t border-gray-100 animate-fadeIn" style={{ fontFamily: BRAND.fonts.body }}>
                {children}
            </div>
        )}
    </div>
);

export default Accordion;
