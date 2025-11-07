import React, { useState, useEffect } from 'react';
import { getLibrary, removeFromLibrary } from '../services/storageService';
import { LibraryItem, LibraryItemStatus } from '../types';
import { ICONS } from '../constants';
import Button from './shared/Button';

interface LibraryProps {
    onLoadContent: (item: LibraryItem) => void;
}

const Library: React.FC<LibraryProps> = ({ onLoadContent }) => {
    const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);

    useEffect(() => {
        const allItems = getLibrary();
        // Only show drafts and approved content in the personal library
        setLibraryItems(allItems.filter(item => item.status === 'Bản nháp' || item.status === 'Đã phê duyệt'));
    }, []);

    const handleRemove = (id: string) => {
        if (confirm('Bạn có chắc chắn muốn xóa bài viết này khỏi thư viện không?')) {
            removeFromLibrary(id);
            const allItems = getLibrary();
            setLibraryItems(allItems.filter(item => item.status === 'Bản nháp' || item.status === 'Đã phê duyệt'));
        }
    };
    
    const handleOpen = (item: LibraryItem) => {
        onLoadContent(item);
    };

    const StatusBadge: React.FC<{ status: LibraryItemStatus }> = ({ status }) => {
        const baseClasses = "text-xs font-medium px-2.5 py-0.5 rounded-full";
        switch (status) {
            case 'Bản nháp':
                return <span className={`${baseClasses} bg-slate-100 text-slate-800`}>Bản nháp</span>;
            case 'Đã phê duyệt':
                return <span className={`${baseClasses} bg-green-100 text-green-800`}>Đã phê duyệt</span>;
            default:
                return null;
        }
    };
    
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Thư viện Nội dung</h1>

            {libraryItems.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg shadow-sm">
                    <div className="text-slate-400 w-20 h-20 mx-auto">{ICONS.library}</div>
                    <h2 className="mt-4 text-xl font-semibold text-slate-700">Thư viện của bạn đang trống</h2>
                    <p className="mt-1 text-slate-500">Sử dụng nút "Lưu vào Thư viện" trong Trình soạn thảo để lưu bài viết của bạn ở đây.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {libraryItems.map(item => (
                        <div key={item.id} className="bg-white rounded-lg shadow-sm flex flex-col">
                            <div className="p-6 flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h2 className="text-lg font-bold text-slate-800 mb-2 pr-2 flex-1 truncate">{item.title}</h2>
                                    <StatusBadge status={item.status} />
                                </div>
                                <p className="text-xs text-slate-400 mb-2">Đã lưu: {new Date(item.savedAt).toLocaleString('vi-VN')}</p>
                                <p className="text-sm text-slate-600 line-clamp-4">
                                    {item.content.replace(/^# .*/m, '').trim().substring(0, 150)}...
                                </p>
                            </div>
                            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end space-x-2">
                               <button 
                                 onClick={() => handleRemove(item.id)}
                                 className="p-2 text-slate-500 hover:text-error-500 hover:bg-error-50 rounded-full transition-colors"
                                 title="Xóa"
                               >
                                  {ICONS.trash}
                               </button>
                               <Button onClick={() => handleOpen(item)} className="!px-3 !py-2">
                                  {ICONS.open}
                                  <span className="ml-2">Mở</span>
                               </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Library;