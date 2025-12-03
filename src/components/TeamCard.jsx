import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND } from '../constants/brand';

const TeamCard = ({ team, onClick }) => {
    const Icon = team.icon;
    return (
        <button
            onClick={() => onClick(team)}
            className="group relative flex flex-col items-start p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-100 hover:border-[#6C63FF] text-left w-full h-full"
        >
            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#6C63FF] to-[#F76834] opacity-0 group-hover:opacity-100 rounded-l-xl transition-opacity" />
            <div className="p-3 rounded-lg bg-gray-50 text-[#6C63FF] mb-4 group-hover:bg-[#6C63FF] group-hover:text-white transition-colors">
                <Icon size={24} />
            </div>
            <h3 className="text-xl font-bold text-[#131313] mb-2" style={{ fontFamily: BRAND.fonts.heading }}>{team.name}</h3>
            <p className="text-[#5A5A5A] text-sm leading-relaxed" style={{ fontFamily: BRAND.fonts.body }}>{team.description}</p>
            <div className="mt-auto pt-4 flex items-center text-[#F76834] font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity" style={{ fontFamily: BRAND.fonts.heading }}>
                Select Team <ArrowRight size={16} className="ml-2" />
            </div>
        </button>
    );
};

export default TeamCard;
