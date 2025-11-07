import React, { useState, useCallback } from 'react';
import { Brief } from '../types';
import { generateBrief } from '../services/geminiService';
import { addHistoryItem } from '../services/storageService';
import Button from './shared/Button';
import { ICONS } from '../constants';

const BriefStudio: React.FC = () => {
    const [targetKeyword, setTargetKeyword] = useState<string>('');
    const [brief, setBrief] = useState<Brief | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState<string | null>(null);

    const handleCopy = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopied(id);
        setTimeout(() => setCopied(null), 2000);
    };

    const handleGenerateBrief = useCallback(async () => {
        if (!targetKeyword.trim()) return;
        setIsLoading(true);
        setError(null);
        setBrief(null);
        try {
            const result = await generateBrief(targetKeyword);
            setBrief(result);
            addHistoryItem({ type: 'Dàn ý', query: targetKeyword });
        } catch (err) {
            console.error(err);
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('Đã xảy ra lỗi không xác định. Vui lòng thử lại.');
            }
        } finally {
            setIsLoading(false);
        }
    }, [targetKeyword]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Tạo dàn ý</h1>

            <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="flex flex-col sm:flex-row gap-4">
                    <input
                        type="text"
                        value={targetKeyword}
                        onChange={(e) => setTargetKeyword(e.target.value)}
                        placeholder="Nhập từ khóa mục tiêu..."
                        className="flex-grow w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-primary focus:border-primary"
                        onKeyDown={(e) => e.key === 'Enter' && handleGenerateBrief()}
                    />
                    <Button onClick={handleGenerateBrief} isLoading={isLoading} disabled={!targetKeyword.trim()}>
                        {ICONS.brief}
                        <span className="ml-2">Tạo dàn ý</span>
                    </Button>
                </div>
            </div>

            {error && <div className="text-center text-red-500 bg-red-100 p-4 rounded-md">{error}</div>}

            {isLoading && (
                <div className="text-center py-10 bg-white rounded-lg shadow-sm">
                    <div className="mx-auto w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-4 text-slate-600">AI đang phân tích SERP và tạo dàn ý cho bạn...</p>
                </div>
            )}

            {!isLoading && !brief && !error && (
                 <div className="text-center py-20 bg-white rounded-lg shadow-sm">
                    <div className="text-slate-400 w-20 h-20 mx-auto">{ICONS.brief}</div>
                    <h2 className="mt-4 text-xl font-semibold text-slate-700">Sẵn sàng sáng tạo?</h2>
                    <p className="mt-1 text-slate-500">Nhập từ khóa mục tiêu ở trên để tạo dàn ý nội dung mới.</p>
                </div>
            )}
            
            {brief && (
                <div className="bg-white p-6 sm:p-8 rounded-lg shadow-sm space-y-8">
                    <div>
                        <p className="text-sm font-medium text-slate-500">DÀN Ý NỘI DUNG CHO</p>
                        <h2 className="text-2xl font-bold text-primary-700">{brief.targetKeyword}</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                            <h4 className="text-sm font-semibold text-slate-600">Số từ</h4>
                            <p className="text-2xl font-bold text-slate-800">{brief.wordCount}</p>
                        </div>
                         <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                            <h4 className="text-sm font-semibold text-slate-600">Loại Schema</h4>
                            <p className="text-2xl font-bold text-slate-800">{brief.schemaType}</p>
                        </div>
                         <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                            <h4 className="text-sm font-semibold text-slate-600">Kêu gọi hành động</h4>
                            <p className="text-lg font-medium text-slate-800 leading-tight pt-2">{brief.cta}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-lg font-semibold text-slate-800">Ý tưởng tiêu đề</h3>
                                <button onClick={() => handleCopy(brief.titleIdeas.join('\n'), 'titles')} className="flex items-center text-xs font-medium text-slate-500 hover:text-primary-600 transition-colors">
                                    {copied === 'titles' ? <span className="text-green-500 flex items-center">{ICONS.check} <span className="ml-1">Đã sao chép</span></span> : <>{ICONS.copy} <span className="ml-1">Sao chép</span></>}
                                </button>
                            </div>
                            <ul className="space-y-2">
                                {brief.titleIdeas.map((title, index) => (
                                    <li key={index} className="flex items-start">
                                        <span className="text-primary-500 mr-3 mt-1">{ICONS.check}</span>
                                        <span className="text-slate-700">{title}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                         <div>
                            <h3 className="text-lg font-semibold text-slate-800 mb-3">Thực thể cần bao gồm</h3>
                            <div className="flex flex-wrap gap-2">
                                {brief.entities.map((entity, index) => (
                                    <span key={index} className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-1 rounded-full">{entity}</span>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-slate-800">Dàn ý nội dung</h3>
                            <button onClick={() => handleCopy(brief.outline.map(item => `${'  '.repeat(item.level-2)}- ${item.text}`).join('\n'), 'outline')} className="flex items-center text-xs font-medium text-slate-500 hover:text-primary-600 transition-colors">
                                {copied === 'outline' ? <span className="text-green-500 flex items-center">{ICONS.check} <span className="ml-1">Đã sao chép</span></span> : <>{ICONS.copy} <span className="ml-1">Sao chép</span></>}
                            </button>
                        </div>
                        <div className="space-y-3 border-l-2 border-slate-200 pl-6">
                            {brief.outline.map((item, index) => (
                                <div key={index} className={`relative ${item.level === 3 ? 'ml-6' : ''}`}>
                                    <span className={`absolute -left-[33px] flex items-center justify-center w-5 h-5 bg-white border-2 rounded-full ${item.level === 2 ? 'border-primary-500' : 'border-slate-400'}`}>
                                        <span className={`h-1.5 w-1.5 rounded-full ${item.level === 2 ? 'bg-primary-500' : 'bg-slate-400'}`}></span>
                                    </span>
                                    <h4 className={`font-semibold ${item.level === 2 ? 'text-slate-800' : 'text-slate-600'}`}>{item.text}</h4>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default BriefStudio;