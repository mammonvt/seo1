import React, { useState, useEffect, useCallback } from 'react';
import { getLibrary, updateItemStatus } from '../services/storageService';
import { LibraryItem, SeoIssue } from '../types';
import { ICONS } from '../constants';
import Button from './shared/Button';
import SeoScoreBadge from './shared/SeoScoreBadge';
import SeoIssueItem from './shared/SeoIssueItem';

const simpleMarkdownToHtml = (markdown: string): string => {
    if (!markdown) return '';
    return markdown
        .replace(/^# (.*$)/gm, '<h1 class="text-3xl font-bold mb-4 mt-6">$1</h1>')
        .replace(/^## (.*$)/gm, '<h2 class="text-2xl font-bold mb-3 mt-5">$1</h2>')
        .replace(/^### (.*$)/gm, '<h3 class="text-xl font-bold mb-2 mt-4">$1</h3>')
        .replace(/^\* (.*$)/gm, '<li class="mb-2 ml-4">$1</li>')
        .replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="$2" class="rounded-lg shadow-md my-6 max-w-full h-auto mx-auto" />')
        .replace(/\n/g, '<br />')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
};

const ReviewHub: React.FC<{ onLoadContent: (item: LibraryItem) => void }> = ({ onLoadContent }) => {
    const [reviewItems, setReviewItems] = useState<LibraryItem[]>([]);
    const [selectedItem, setSelectedItem] = useState<LibraryItem | null>(null);
    const [seoScore, setSeoScore] = useState<number>(0);
    const [seoIssues, setSeoIssues] = useState<SeoIssue[]>([]);

    const fetchReviewItems = () => {
        const allItems = getLibrary();
        setReviewItems(allItems.filter(item => item.status === 'Đang xét duyệt'));
    };

    useEffect(() => {
        fetchReviewItems();
    }, []);

    const runLocalSeoAnalysis = useCallback((content: string, targetKeyword: string) => {
        const issues: SeoIssue[] = [];
        const keywordLower = targetKeyword.toLowerCase().trim();
        const wordCount = content.trim().split(/\s+/).filter(Boolean).length;

        if (!keywordLower) {
            setSeoScore(0);
            setSeoIssues([]);
            return;
        }

        if (wordCount < 300) issues.push({ id: 'content-length', message: 'Nội dung quá ngắn', severity: 'medium', suggestion: `Bài viết nên có ít nhất 300 từ. Hiện tại mới có ${wordCount} từ.` });
        const h1Matches = content.match(/^# (.*$)/gm);
        if (!h1Matches) issues.push({ id: 'no-h1', message: 'Thiếu thẻ H1', severity: 'high', suggestion: 'Bài viết phải có một và chỉ một tiêu đề H1.' });
        else if (h1Matches.length > 1) issues.push({ id: 'multiple-h1s', message: 'Có nhiều hơn một thẻ H1', severity: 'high', suggestion: 'Chỉ nên có một tiêu đề H1 duy nhất cho mỗi bài viết.' });
        else if (!h1Matches[0].toLowerCase().includes(keywordLower)) issues.push({ id: 'keyword-in-h1', message: 'Từ khóa không có trong tiêu đề H1', severity: 'high', suggestion: 'Bao gồm từ khóa mục tiêu trong tiêu đề chính (H1).' });
        
        const first100Words = content.trim().split(/\s+/).slice(0, 100).join(' ').toLowerCase();
        if (!first100Words.includes(keywordLower)) issues.push({ id: 'keyword-in-intro', message: 'Từ khóa không có trong 100 từ đầu tiên', severity: 'medium', suggestion: 'Cố gắng đưa từ khóa mục tiêu vào đoạn mở đầu.' });

        const h2Matches = content.match(/^## (.*$)/gm);
        if (!h2Matches) issues.push({ id: 'no-h2s', message: 'Thiếu tiêu đề phụ (H2)', severity: 'medium', suggestion: 'Sử dụng các tiêu đề phụ H2 để cấu trúc bài viết.' });

        const missingAlt = content.match(/!\[\]\((.*?)\)/g);
        if (missingAlt) issues.push({ id: 'missing-alt-text', message: 'Thiếu văn bản thay thế cho hình ảnh', severity: 'low', suggestion: `Có ${missingAlt.length} hình ảnh thiếu văn bản thay thế.` });

        let deductions = 0;
        issues.forEach(issue => {
            if (issue.severity === 'high') deductions += 25;
            if (issue.severity === 'medium') deductions += 15;
            if (issue.severity === 'low') deductions += 5;
        });
        
        setSeoScore(Math.max(0, 100 - deductions));
        setSeoIssues(issues);
    }, []);

    useEffect(() => {
        if (selectedItem) {
            runLocalSeoAnalysis(selectedItem.content, selectedItem.targetKeyword);
        } else {
            setSeoScore(0);
            setSeoIssues([]);
        }
    }, [selectedItem, runLocalSeoAnalysis]);

    const handleStatusChange = (status: 'Đã phê duyệt' | 'Bản nháp') => {
        if (!selectedItem) return;
        updateItemStatus(selectedItem.id, status);
        setSelectedItem(null);
        fetchReviewItems();
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Trung tâm xét duyệt</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-10rem)]">
                {/* Review Queue */}
                <div className="lg:col-span-1 bg-white rounded-lg shadow-sm overflow-y-auto">
                    <div className="p-4 border-b border-slate-200 sticky top-0 bg-white">
                        <h2 className="font-semibold text-slate-800">Hàng đợi ({reviewItems.length})</h2>
                    </div>
                    {reviewItems.length === 0 ? (
                         <div className="text-center p-10">
                             <div className="text-slate-400 w-16 h-16 mx-auto">{ICONS.review}</div>
                             <p className="mt-4 text-sm text-slate-500">Không có bài viết nào đang chờ xét duyệt.</p>
                         </div>
                    ) : (
                        <ul>
                            {reviewItems.map(item => (
                                <li key={item.id}>
                                    <button 
                                        onClick={() => setSelectedItem(item)}
                                        className={`w-full text-left p-4 border-b border-slate-200 hover:bg-slate-50 ${selectedItem?.id === item.id ? 'bg-primary-50' : ''}`}
                                    >
                                        <h3 className="font-semibold text-slate-900 truncate">{item.title}</h3>
                                        <p className="text-sm text-slate-500 truncate">Từ khóa: {item.targetKeyword}</p>
                                        <p className="text-xs text-slate-400 mt-1">Gửi lúc: {new Date(item.savedAt).toLocaleString('vi-VN')}</p>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Review Panel */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm flex flex-col">
                    {!selectedItem ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                            <div className="text-slate-400 w-20 h-20 mx-auto">{ICONS.review}</div>
                            <h2 className="mt-4 text-xl font-semibold text-slate-700">Chọn một bài viết để bắt đầu</h2>
                            <p className="mt-1 text-slate-500">Chọn một bài viết từ hàng đợi bên trái để xem trước, phân tích SEO và phê duyệt.</p>
                        </div>
                    ) : (
                        <>
                         <div className="p-4 border-b border-slate-200 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-slate-800 truncate">{selectedItem.title}</h2>
                            <div className="flex gap-2">
                                <Button onClick={() => handleStatusChange('Bản nháp')} className="bg-yellow-500 hover:bg-yellow-600 focus:ring-yellow-400">Yêu cầu thay đổi</Button>
                                <Button onClick={() => handleStatusChange('Đã phê duyệt')} className="bg-green-500 hover:bg-green-600 focus:ring-green-400">Phê duyệt</Button>
                            </div>
                         </div>
                         <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 overflow-y-auto">
                            <div className="md:col-span-2 prose prose-slate max-w-none overflow-y-auto" dangerouslySetInnerHTML={{ __html: simpleMarkdownToHtml(selectedItem.content) }}></div>
                            <div className="md:col-span-1 space-y-4">
                               <SeoScoreBadge score={seoScore} />
                               <div className="space-y-2">
                                   {seoIssues.map(issue => <SeoIssueItem key={issue.id} issue={issue} />)}
                               </div>
                            </div>
                         </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ReviewHub;
