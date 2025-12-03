import React from 'react';
import { BRAND } from '../constants/brand';

const MarkdownRenderer = ({ content }) => {
    if (!content) return null;

    const lines = content.split('\n');
    const elements = [];
    let tableBuffer = [];
    let inTable = false;

    const renderTable = (rows, key) => {
        if (rows.length < 2) return null;

        // Process header
        const headerRow = rows[0].split('|').filter(c => c.trim() !== '').map(c => c.trim());
        const dataRows = rows.slice(2).map(row =>
            row.split('|').filter(c => c.trim() !== '').map(c => c.trim())
        );

        return (
            <div key={key} className="my-6 overflow-hidden rounded-lg border border-gray-200 text-sm">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {headerRow.map((h, i) => (
                                <th key={i} className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[#131313]" style={{ fontFamily: BRAND.fonts.heading }}>
                                    {h.replace(/\*\*/g, '')}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {dataRows.map((row, rI) => (
                            <tr key={rI} className={rI % 2 === 0 ? 'bg-white' : 'bg-[#F9FAFB]'}>
                                {row.map((cell, cI) => (
                                    <td key={cI} className="px-4 py-3 text-[#5A5A5A] whitespace-pre-wrap" style={{ fontFamily: BRAND.fonts.body }}>
                                        {cell.replace(/\*\*/g, '')}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    lines.forEach((line, index) => {
        const trimmed = line.trim();

        if (trimmed.startsWith('|')) {
            inTable = true;
            tableBuffer.push(trimmed);
            return;
        } else if (inTable) {
            inTable = false;
            elements.push(renderTable(tableBuffer, `table-${index}`));
            tableBuffer = [];
        }

        if (trimmed.startsWith('# ')) {
            elements.push(<h1 key={index} className="text-3xl font-bold text-[#131313] mt-6 mb-4 leading-tight" style={{ fontFamily: BRAND.fonts.heading }}>{trimmed.substring(2).replace(/\*\*/g, '')}</h1>);
        } else if (trimmed.startsWith('## ')) {
            elements.push(<h2 key={index} className="text-xl font-bold text-[#6C63FF] mt-5 mb-3" style={{ fontFamily: BRAND.fonts.heading }}>{trimmed.substring(3).replace(/\*\*/g, '')}</h2>);
        } else if (trimmed.startsWith('### ')) {
            elements.push(<h3 key={index} className="text-sm font-bold text-[#F76834] uppercase tracking-widest mt-4 mb-2" style={{ fontFamily: BRAND.fonts.heading }}>{trimmed.substring(4).replace(/\*\*/g, '')}</h3>);
        }
        else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            const content = trimmed.substring(2);
            const parts = content.split('**');
            elements.push(
                <li key={index} className="ml-4 list-disc text-[#5A5A5A] mb-1 pl-1 marker:text-[#F76834]">
                    {parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-[#131313] font-semibold">{part}</strong> : part)}
                </li>
            );
        }
        else if (trimmed.startsWith('> ')) {
            elements.push(
                <blockquote key={index} className="border-l-4 border-[#6C63FF] pl-4 py-2 my-4 italic text-gray-600 bg-gray-50 rounded-r-lg">
                    {trimmed.substring(2)}
                </blockquote>
            );
        }
        else if (trimmed === '---' || trimmed === '***') {
            elements.push(<hr key={index} className="my-6 border-gray-200" />);
        }
        else if (trimmed === '') {
            elements.push(<div key={index} className="h-2"></div>);
        } else {
            const parts = line.split('**');
            elements.push(
                <p key={index} className="text-[#131313] mb-2 leading-relaxed text-justify" style={{ fontFamily: BRAND.fonts.body }}>
                    {parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-[#131313] font-bold">{part}</strong> : part)}
                </p>
            );
        }
    });

    if (inTable && tableBuffer.length > 0) {
        elements.push(renderTable(tableBuffer, `table-end`));
    }

    return <div className="markdown-content">{elements}</div>;
};

export default MarkdownRenderer;
