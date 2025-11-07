import React, { useState, useEffect } from 'react';
import { getHistory, clearHistory } from '../services/storageService';
import { HistoryItem, HistoryItemType } from '../types';
import { ICONS } from '../constants';
import Button from './shared/Button';

const History: React.FC = () => {
    const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);

    useEffect(() => {
        setHistoryItems(getHistory());
    }, []);

    const handleClearHistory = () => {
        clearHistory();
        setHistoryItems([]);
    };

    const getIconForType = (type: HistoryItemType) => {
        switch (type) {
            case 'Từ khóa': return ICONS.keyword;
            case 'Dàn ý': return ICONS.brief;
            case 'Bản nháp': return ICONS.editor;
            default: return null;
        }
    };
    
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-slate-800">Lịch sử Hoạt động</h1>
                {historyItems.length > 0 && (
                     <Button onClick={handleClearHistory} className="bg-slate-600 hover:bg-slate-700 focus:ring-slate-500">
                        {ICONS.trash}
                        <span className="ml-2">Xóa Lịch sử</span>
                    </Button>
                )}
            </div>

            {historyItems.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-lg shadow-sm">
                    <div className="text-slate-400 w-20 h-20 mx-auto">{ICONS.history}</div>
                    <h2 className="mt-4 text-xl font-semibold text-slate-700">Chưa có hoạt động nào</h2>
                    <p className="mt-1 text-slate-500">Lịch sử các lần tạo từ khóa, dàn ý và bản nháp của bạn sẽ xuất hiện ở đây.</p>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <ul className="divide-y divide-slate-200">
                        {historyItems.map(item => (
                            <li key={item.id} className="p-4 hover:bg-slate-50">
                                <div className="flex items-center space-x-4">
                                    <div className="p-2 bg-slate-100 rounded-full text-slate-500">
                                        {getIconForType(item.type)}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-slate-800">
                                            <span className="font-bold text-primary-600">{item.type}:</span> {item.query}
                                        </p>
                                    </div>
                                    <div className="text-sm text-slate-400">
                                        {new Date(item.timestamp).toLocaleString('vi-VN')}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default History;
