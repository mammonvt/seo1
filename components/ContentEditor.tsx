import React, { useState, useCallback, useEffect, useRef } from 'react';
import { SeoIssue, LibraryItem, LibraryItemStatus } from '../types';
import { writeDraft, generateImageForPrompt } from '../services/geminiService';
import { addHistoryItem, saveToLibrary, updateItemStatus } from '../services/storageService';
import Button from './shared/Button';
import SeoScoreBadge from './shared/SeoScoreBadge';
import SeoIssueItem from './shared/SeoIssueItem';
import { ICONS } from '../constants';

interface ContentEditorProps {
  initialData: LibraryItem | null;
  onClearInitialData: () => void;
}

type GeneratedImage = {
  heading: string;
  base64: string | null;
  status: 'pending' | 'generating' | 'done' | 'error';
  markdown?: string;
};

const simpleMarkdownToHtml = (markdown: string): string => {
    if (!markdown) return '';

    const lines = markdown.split('\n');
    let htmlOutput: string[] = [];
    let listOpen = false;

    for (const line of lines) {
        if (/^# /.test(line)) {
            if (listOpen) { htmlOutput.push('</ul>'); listOpen = false; }
            htmlOutput.push(line.replace(/^# (.*$)/, '<h1 class="text-3xl font-bold mb-4 mt-6">$1</h1>'));
        } else if (/^## /.test(line)) {
            if (listOpen) { htmlOutput.push('</ul>'); listOpen = false; }
            htmlOutput.push(line.replace(/^## (.*$)/, '<h2 class="text-2xl font-bold mb-3 mt-5">$1</h2>'));
        } else if (/^### /.test(line)) {
            if (listOpen) { htmlOutput.push('</ul>'); listOpen = false; }
            htmlOutput.push(line.replace(/^### (.*$)/, '<h3 class="text-xl font-bold mb-2 mt-4">$1</h3>'));
        } else if (/^\* /.test(line)) {
            if (!listOpen) { htmlOutput.push('<ul class="list-disc pl-5 mb-4">'); listOpen = true; }
            htmlOutput.push(line.replace(/^\* (.*$)/, '<li class="mb-2">$1</li>'));
        } else if (/^!\[/.test(line)) {
            if (listOpen) { htmlOutput.push('</ul>'); listOpen = false; }
            htmlOutput.push(line.replace(/!\[(.*?)\]\((.*?)\)/, '<img alt="$1" src="$2" class="rounded-lg shadow-md my-6 max-w-full h-auto mx-auto" />'));
        } else if (line.trim() !== '') {
            if (listOpen) { htmlOutput.push('</ul>'); listOpen = false; }
            htmlOutput.push(`<p>${line}</p>`);
        } else {
            if (listOpen) { htmlOutput.push('</ul>'); listOpen = false; }
        }
    }

    if (listOpen) {
        htmlOutput.push('</ul>');
    }

    return htmlOutput.join('\n')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
};

const ContentEditor: React.FC<ContentEditorProps> = ({ initialData, onClearInitialData }) => {
  const [libraryId, setLibraryId] = useState<string | null>(null);
  const [status, setStatus] = useState<LibraryItemStatus>('Bản nháp');
  const [targetKeyword, setTargetKeyword] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [seoScore, setSeoScore] = useState<number>(0);
  const [seoIssues, setSeoIssues] = useState<SeoIssue[]>([]);
  const [isLoadingDraft, setIsLoadingDraft] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [isSaveEnabled, setIsSaveEnabled] = useState(false);
  const [keywordCount, setKeywordCount] = useState<number>(0);

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const readingTime = Math.ceil(wordCount / 200);
  const contentRef = useRef(null);
  const saveButtonText = libraryId ? 'Lưu thay đổi' : 'Lưu vào Thư viện';

  useEffect(() => {
    if (initialData) {
      setLibraryId(initialData.id);
      setStatus(initialData.status);
      setContent(initialData.content);
      setTargetKeyword(initialData.targetKeyword);
      onClearInitialData();
    }
  }, [initialData, onClearInitialData]);
  
  useEffect(() => {
    setIsSaveEnabled(content.trim().length > 0 && targetKeyword.trim().length > 0);
  }, [content, targetKeyword]);
  
  const runLocalSeoAnalysis = useCallback(() => {
    const issues: SeoIssue[] = [];
    const keywordLower = targetKeyword.toLowerCase().trim();

    if (!keywordLower) return { score: 0, issues: [] };

    // 1. Word Count Check
    if (wordCount < 300) {
        issues.push({
            id: 'content-length',
            message: 'Nội dung quá ngắn',
            severity: 'medium',
            suggestion: `Bài viết nên có ít nhất 300 từ. Hiện tại mới có ${wordCount} từ.`
        });
    }

    // 2. H1 Checks
    const h1Matches = content.match(/^# (.*$)/gm);
    if (!h1Matches || h1Matches.length === 0) {
        issues.push({ id: 'no-h1', message: 'Thiếu thẻ H1', severity: 'high', suggestion: 'Bài viết phải có một và chỉ một tiêu đề H1.' });
    } else if (h1Matches.length > 1) {
        issues.push({ id: 'multiple-h1s', message: 'Có nhiều hơn một thẻ H1', severity: 'high', suggestion: 'Chỉ nên có một tiêu đề H1 duy nhất cho mỗi bài viết.' });
    } else {
        // 3. Keyword in H1 check
        if (!h1Matches[0].toLowerCase().includes(keywordLower)) {
            issues.push({ id: 'keyword-in-h1', message: 'Từ khóa không có trong tiêu đề H1', severity: 'high', suggestion: 'Bao gồm từ khóa mục tiêu trong tiêu đề chính (H1) để cải thiện SEO.' });
        }
    }
    
    // 4. Keyword in first 100 words
    const first100Words = content.trim().split(/\s+/).slice(0, 100).join(' ').toLowerCase();
    if (!first100Words.includes(keywordLower)) {
         issues.push({ id: 'keyword-in-intro', message: 'Từ khóa không có trong 100 từ đầu tiên', severity: 'medium', suggestion: 'Cố gắng đưa từ khóa mục tiêu vào đoạn mở đầu một cách tự nhiên.' });
    }

    // 5. H2 check
    const h2Matches = content.match(/^## (.*$)/gm);
    if (!h2Matches || h2Matches.length === 0) {
        issues.push({ id: 'no-h2s', message: 'Thiếu tiêu đề phụ (H2)', severity: 'medium', suggestion: 'Sử dụng các tiêu đề phụ H2 để cấu trúc bài viết và cải thiện khả năng đọc.' });
    }

    // 6. Alt text check
    const missingAltTextMatches = content.match(/!\[\]\((.*?)\)/g);
    if (missingAltTextMatches && missingAltTextMatches.length > 0) {
        issues.push({ id: 'missing-alt-text', message: 'Thiếu văn bản thay thế cho hình ảnh', severity: 'low', suggestion: `Có ${missingAltTextMatches.length} hình ảnh thiếu văn bản thay thế (alt text). Hãy thêm mô tả cho tất cả hình ảnh.` });
    }

    const maxScore = 100;
    let deductions = 0;
    issues.forEach(issue => {
        if (issue.severity === 'high') deductions += 25;
        if (issue.severity === 'medium') deductions += 15;
        if (issue.severity === 'low') deductions += 5;
    });
    
    const score = Math.max(0, maxScore - deductions);
    
    setSeoScore(score);
    setSeoIssues(issues);

  }, [content, targetKeyword, wordCount]);


  useEffect(() => {
    if (!targetKeyword.trim() || !content.trim()) {
        setSeoScore(0);
        setSeoIssues([]);
        setKeywordCount(0);
        return;
    }

    const handler = setTimeout(() => {
        runLocalSeoAnalysis();
        const keywordRegex = new RegExp(targetKeyword.trim().replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'gi');
        const count = (content.match(keywordRegex) || []).length;
        setKeywordCount(count);
    }, 500);

    return () => {
        clearTimeout(handler);
    };
  }, [content, targetKeyword, runLocalSeoAnalysis]);


  const showFeedback = (message: string) => {
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(''), 3000);
  };

  const handleSaveToLibrary = async () => {
    const h1Match = content.match(/^# (.*$)/m);
    const title = h1Match ? h1Match[1] : targetKeyword;

    const itemToSave = {
      id: libraryId, // Pass ID for updates, null for new
      title,
      targetKeyword,
      content,
    };
    const savedItem = await saveToLibrary(itemToSave);
    setLibraryId(savedItem.id);
    setStatus(savedItem.status);
    showFeedback(`Đã lưu "${title}" vào thư viện thành công!`);
  };
  
  const handleSubmitForReview = () => {
    if(!libraryId) return;
    updateItemStatus(libraryId, 'Đang xét duyệt');
    setStatus('Đang xét duyệt');
    showFeedback('Đã gửi đi xét duyệt thành công!');
  }

  const handleWriteDraft = useCallback(async () => {
    if (!targetKeyword.trim()) return;
    setIsLoadingDraft(true);
    setError(null);
    setContent('');
    setLibraryId(null);
    setStatus('Bản nháp');
    try {
      const draft = await writeDraft(`Một bài viết blog về "${targetKeyword}"`);
      setContent(draft);
      addHistoryItem({ type: 'Bản nháp', query: targetKeyword });
    } catch (err) {
      console.error(err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Đã xảy ra lỗi không xác định khi tạo bản nháp.');
      }
    } finally {
      setIsLoadingDraft(false);
    }
  }, [targetKeyword]);

  const openImageModal = () => {
    const headings = content.match(/^# (.*$)|^## (.*$)/gm) || [];
    if (headings.length === 0) {
      alert("Vui lòng viết nội dung có ít nhất một tiêu đề H1 hoặc H2 để tạo ảnh.");
      return;
    }
    const imagePrompts = headings.map(h => ({
      heading: h.replace(/^#+ /, ''),
      base64: null,
      status: 'pending' as const
    }));
    setGeneratedImages(imagePrompts);
    setIsImageModalOpen(true);
  };
  
  const generateAllImages = async () => {
    const imagesToGenerate = generatedImages.filter(img => img.status === 'pending' || img.status === 'error');
    if (imagesToGenerate.length === 0) return;

    setGeneratedImages(prev => prev.map(img => 
      (img.status === 'pending' || img.status === 'error') ? { ...img, status: 'generating' } : img
    ));

    await Promise.all(imagesToGenerate.map(async (image) => {
        try {
            const prompt = image.heading.startsWith('#')
                ? `Ảnh bìa bài viết, chất lượng cao, điện ảnh, về chủ đề "${image.heading.replace(/^#+ /, '')}"`
                : `Một hình ảnh minh họa cho phần "${image.heading.replace(/^#+ /, '')}" trong một bài viết.`;

            const base64Data = await generateImageForPrompt(prompt);
            const markdown = `![${image.heading.replace(/^#+ /, '')}](data:image/png;base64,${base64Data})`;

            setGeneratedImages(prev => prev.map(img =>
                img.heading === image.heading ? { ...img, base64: base64Data, status: 'done', markdown } : img
            ));
        } catch (err) {
            console.error(`Failed to generate image for ${image.heading}`, err);
             if (err instanceof Error) {
                setError(err.message);
            }
            setGeneratedImages(prev => prev.map(img =>
                img.heading === image.heading ? { ...img, status: 'error' } : img
            ));
        }
    }));
  };

  const insertImage = (markdown: string, heading: string) => {
    const headingRegex = new RegExp(`(^#+ ${heading.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}.*$)`, 'm');
    const match = content.match(headingRegex);
    
    if (match && match.index !== undefined) {
      const insertPosition = match.index + match[0].length;
      const newContent = `${content.slice(0, insertPosition)}\n\n${markdown}\n${content.slice(insertPosition)}`;
      setContent(newContent);
      showFeedback(`Đã chèn ảnh cho "${heading}"!`);
    } else {
      // Fallback: append to end
      setContent(prev => `${prev}\n\n${markdown}`);
      showFeedback(`Không tìm thấy tiêu đề, ảnh cho "${heading}" đã được chèn vào cuối.`);
    }
  };
  
  const insertAllImages = () => {
    let tempContent = content;
    let insertedCount = 0;
    generatedImages.forEach(img => {
      if (img.status === 'done' && img.markdown && !tempContent.includes(img.markdown)) {
         const headingRegex = new RegExp(`(^#+ ${img.heading.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}.*$)`, 'm');
         const match = tempContent.match(headingRegex);
         if (match && match.index !== undefined) {
           const insertPosition = match.index + match[0].length;
           tempContent = `${tempContent.slice(0, insertPosition)}\n\n${img.markdown}\n${tempContent.slice(insertPosition)}`;
           insertedCount++;
         }
      }
    });
    setContent(tempContent);
    setIsImageModalOpen(false);
    if(insertedCount > 0) showFeedback(`${insertedCount} ảnh đã được chèn!`);
  }

  const isReadOnly = status === 'Đang xét duyệt' || status === 'Đã phê duyệt';

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">Trình soạn thảo</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <label htmlFor="topic" className="block text-sm font-medium text-slate-700 mb-2">Chủ đề hoặc từ khóa mục tiêu</label>
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                id="topic"
                type="text"
                value={targetKeyword}
                onChange={(e) => setTargetKeyword(e.target.value)}
                placeholder="Ví dụ: 'AI trong content marketing'"
                className="flex-grow w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-primary focus:border-primary"
                disabled={isReadOnly}
              />
              <Button onClick={handleWriteDraft} isLoading={isLoadingDraft} disabled={!targetKeyword.trim() || isReadOnly}>
                {ICONS.sparkles}
                <span className="ml-2">Viết bản nháp</span>
              </Button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm">
            <div className="flex justify-between items-center p-3 border-b border-slate-200">
               <div className="flex items-center space-x-2">
                 <div className="flex items-center rounded-md p-1 bg-slate-100">
                    <button onClick={() => setViewMode('edit')} className={`px-3 py-1 text-sm font-medium rounded ${viewMode === 'edit' ? 'bg-white shadow-sm text-primary-600' : 'text-slate-500'}`}>Soạn thảo</button>
                    <button onClick={() => setViewMode('preview')} className={`px-3 py-1 text-sm font-medium rounded ${viewMode === 'preview' ? 'bg-white shadow-sm text-primary-600' : 'text-slate-500'}`}>Xem trước</button>
                 </div>
               </div>
               <div className="text-sm text-slate-500">{wordCount} từ / {readingTime} phút đọc</div>
            </div>
            
            {viewMode === 'edit' ? (
                <textarea
                  ref={contentRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Nội dung của bạn sẽ xuất hiện ở đây. Viết, dán, hoặc để AI tạo bản nháp cho bạn."
                  className="w-full h-[60vh] p-4 border-0 rounded-b-md focus:ring-0 resize-y font-mono text-sm leading-6"
                  disabled={isReadOnly}
                />
            ) : (
                <div 
                    className="w-full h-[60vh] p-6 prose prose-slate max-w-none overflow-y-auto"
                    dangerouslySetInnerHTML={{ __html: simpleMarkdownToHtml(content) }}
                />
            )}

            <div className="p-3 border-t border-slate-200 flex justify-between items-center gap-4">
                <div className="flex items-center gap-2">
                   {feedbackMessage ? <span className="text-sm text-slate-500">{feedbackMessage}</span> : <div/>}
                </div>
                <div className="flex items-center gap-2">
                    {!isReadOnly && (
                        <>
                        <Button onClick={handleSaveToLibrary} disabled={!isSaveEnabled} className="bg-slate-600 hover:bg-slate-700 focus:ring-slate-500">
                           {ICONS.save} <span className="ml-2">{saveButtonText}</span>
                        </Button>
                        <Button onClick={handleSubmitForReview} disabled={!libraryId}>
                           {ICONS.review} <span className="ml-2">Gửi đi xét duyệt</span>
                        </Button>
                        </>
                    )}
                     <Button onClick={openImageModal} disabled={!content.trim() || isReadOnly}>
                       {ICONS.image} <span className="ml-2">Tạo ảnh</span>
                    </Button>
                </div>
            </div>
          </div>
          {error && <div className="text-center text-red-500 bg-red-100 p-4 rounded-md">{error}</div>}
        </div>

        <div className="lg:col-span-1 space-y-6 sticky top-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-semibold text-slate-700 mb-4">Tối ưu hóa</h2>
            
            <div className="mb-6 p-4 bg-slate-50 rounded-md border border-slate-200">
                <label className="block text-xs font-medium text-slate-500 mb-1">Từ khóa mục tiêu</label>
                <p className="font-semibold text-primary-700 break-words">{targetKeyword || 'Chưa nhập'}</p>
                <div className="mt-2 text-sm text-slate-600">
                    Số lần xuất hiện: <span className="font-bold">{keywordCount}</span>
                </div>
            </div>

            {!targetKeyword.trim() || !content.trim() ? (
              <p className="text-center text-sm text-slate-500 py-10">Nhập từ khóa và viết nội dung để xem phân tích SEO trực tiếp.</p>
            ) : (
              <>
                <div className="flex justify-center mb-4">
                    <SeoScoreBadge score={seoScore} />
                </div>
                {seoIssues.length > 0 ? (
                    <div className="space-y-3">
                        {seoIssues.map(issue => <SeoIssueItem key={issue.id} issue={issue} />)}
                    </div>
                ) : (
                     <p className="text-center text-sm text-green-600 font-medium">Làm tốt lắm! Không tìm thấy vấn đề nghiêm trọng nào.</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      
       {isImageModalOpen && (
        <div className="fixed inset-0 bg-slate-900 bg-opacity-60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800">Tạo hình ảnh cho bài viết</h2>
              <button onClick={() => setIsImageModalOpen(false)} className="text-slate-400 hover:text-slate-600">&times;</button>
            </div>
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                  <p className="text-sm text-slate-500">{generatedImages.length} ảnh sẽ được tạo dựa trên tiêu đề.</p>
                  <div className="flex gap-2">
                    <Button onClick={generateAllImages} className="bg-slate-600 hover:bg-slate-700 focus:ring-slate-500">
                        Tạo tất cả ảnh
                    </Button>
                    <Button onClick={insertAllImages} disabled={!generatedImages.some(img => img.status === 'done')}>
                        {ICONS.insert}
                        <span className="ml-2">Chèn tất cả</span>
                    </Button>
                  </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {generatedImages.map((img, index) => (
                  <div key={index} className="border border-slate-200 rounded-lg">
                    <div className="p-3 bg-slate-50 border-b border-slate-200">
                       <p className="text-sm font-medium text-slate-700 truncate">{img.heading}</p>
                    </div>
                    <div className="h-48 flex items-center justify-center bg-slate-100">
                      {img.status === 'generating' && <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>}
                      {img.status === 'error' && <div className="text-xs text-red-500 text-center p-2">Lỗi tạo ảnh</div>}
                      {img.status === 'done' && img.base64 && <img src={`data:image/png;base64,${img.base64}`} alt={img.heading} className="w-full h-full object-cover"/>}
                    </div>
                    {img.status === 'done' && img.markdown && (
                      <div className="p-2 flex justify-end">
                        <button onClick={() => insertImage(img.markdown!, img.heading)} className="flex items-center text-xs p-2 rounded-md hover:bg-slate-100">
                          {ICONS.insert} <span className="ml-1.5">Chèn</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ContentEditor;