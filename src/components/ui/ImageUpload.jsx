import React, { useRef } from 'react';
import { Image as ImageIcon, Trash2 } from 'lucide-react';
import { BRAND } from '../../constants/brand';

const ImageUpload = ({ label, currentImage, isGrayscale, onImageChange, onToggleGrayscale, onRemove }) => {
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 1024 * 1024) {
                alert("Please use an image under 1MB.");
                return;
            }
            const reader = new FileReader();
            reader.onload = (ev) => onImageChange(ev.target.result);
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="mb-4">
            <label className="block text-sm font-semibold text-[#131313] mb-2" style={{ fontFamily: BRAND.fonts.heading }}>{label}</label>
            {!currentImage ? (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center cursor-pointer hover:border-[#6C63FF] hover:bg-gray-50 transition-all group"
                >
                    <ImageIcon className="mx-auto text-gray-300 group-hover:text-[#6C63FF] mb-2" size={24} />
                    <span className="text-xs text-gray-500 group-hover:text-[#6C63FF]" style={{ fontFamily: BRAND.fonts.body }}>Click to Upload Image</span>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept="image/*"
                    />
                </div>
            ) : (
                <div className="relative group">
                    <img
                        src={currentImage}
                        alt="Upload"
                        className={`w-full h-32 object-cover rounded-lg border border-gray-200 ${isGrayscale ? 'grayscale' : ''}`}
                    />
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={onToggleGrayscale}
                            className={`p-1.5 rounded text-[10px] font-bold uppercase shadow-sm ${isGrayscale ? 'bg-[#6C63FF] text-white' : 'bg-white text-gray-600'}`}
                            style={{ fontFamily: BRAND.fonts.heading }}
                        >
                            B&W
                        </button>
                        <button
                            onClick={onToggleGrayscale}
                            className={`p-1.5 rounded text-[10px] font-bold uppercase shadow-sm ${!isGrayscale ? 'bg-[#6C63FF] text-white' : 'bg-white text-gray-600'}`}
                            style={{ fontFamily: BRAND.fonts.heading }}
                        >
                            Color
                        </button>
                    </div>
                    <button
                        onClick={onRemove}
                        className="absolute bottom-2 right-2 p-1.5 bg-red-100 text-red-600 rounded shadow-sm hover:bg-red-200 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            )}
        </div>
    );
};

export default ImageUpload;
