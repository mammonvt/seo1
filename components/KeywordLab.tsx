import React, { useState, useCallback, useEffect } from 'react';
import { Keyword } from '../types';
import { discoverKeywords } from '../services/geminiService';
import { addHistoryItem } from '../services/storageService';
import Button from './shared/Button';
import { ICONS } from '../constants';

const KeywordLab: React.FC = () => {
  const [seed, setSeed] = useState<string>('');
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async (currentSeed: string, isAppending: boolean) => {
    if (!currentSeed.trim()) return;
    
    setIsLoading(true);
    if (!isAppending) {
      setHasSearched(true);
      setKeywords([]);
    }
    setError(null);
    
    try {
      const results = await discoverKeywords(currentSeed);
      addHistoryItem({ type: 'Từ khóa', query: currentSeed });

      setKeywords(prevKeywords => {
          if (!isAppending) return results;
          const existingKws = new Set(prevKeywords.map(k => k.kw.toLowerCase()));
          const newUniqueKeywords = results.filter(k => !existingKws.has(k.kw.toLowerCase()));
          return [...prevKeywords, ...newUniqueKeywords];
      });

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
  }, []);

  const handleExportCsv = () => {
    if (keywords.length === 0) return;
    const headers = ['Từ khóa', 'Nhóm', 'Lượng tìm kiếm', 'Độ khó', 'Ý định'];
    const escapeCsvCell = (cell: string | number) => {
        const cellStr = String(cell);
        if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
            return `"${cellStr.replace(/"/g, '""')}"`;
        }
        return cellStr;
    };
    const csvContent = [
        headers.join(','),
        ...keywords.map(kw => [
            escapeCsvCell(kw.kw),
            escapeCsvCell(kw.cluster),
            kw.volume,
            kw.kd,
            escapeCsvCell(kw.intent)
        ].join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'xuat_tu_khoa.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getIntensityColor = (kd: number) => {
    if (kd > 70) return 'bg-red-100 text-red-800';
    if (kd > 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  }

  const renderIntent = (intent: Keyword['intent']) => {
    let colorClass = 'bg-slate-400';
    let intentText: string = intent;
    switch (intent) {
      case 'Informational': colorClass = 'bg-blue-500'; intentText = 'Thông tin'; break;
      case 'Navigational': colorClass = 'bg-green-500'; intentText = 'Điều hướng'; break;
      case 'Commercial': colorClass = 'bg-yellow-500'; intentText = 'Thương mại'; break;
      case 'Transactional': colorClass = 'bg-purple-500'; intentText = 'Giao dịch'; break;
    }
    return (
      <div className="flex items-center">
        <span className={`w-2.5 h-2.5 rounded-full mr-2 ${colorClass}`}></span>
        {intentText}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-800">Nghiên cứu từ khóa</h1>
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            placeholder="Nhập từ khóa gốc..."
            className="flex-grow w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-primary focus:border-primary"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch(seed, false)}
          />
          <Button onClick={() => handleSearch(seed, false)} isLoading={isLoading && keywords.length === 0} disabled={!seed.trim()}>
            {ICONS.keyword}
            <span className="ml-2">Khám phá</span>
          </Button>
           {keywords.length > 0 && !isLoading && (
              <Button onClick={handleExportCsv} className="bg-slate-600 hover:bg-slate-700 focus:ring-slate-500">
                  {ICONS.export}
                  <span className="ml-2">Xuất CSV</span>
              </Button>
            )}
        </div>
      </div>

      {error && <div className="text-center text-red-500 bg-red-100 p-4 rounded-md">{error}</div>}
      
      {!hasSearched && !isLoading && (
        <div className="text-center py-20 bg-white rounded-lg shadow-sm">
          <div className="text-slate-400 w-20 h-20 mx-auto">{ICONS.keyword}</div>
          <h2 className="mt-4 text-xl font-semibold text-slate-700">Khám phá cơ hội mới</h2>
          <p className="mt-1 text-slate-500">Bắt đầu bằng cách nhập một từ khóa gốc để tìm các ý tưởng liên quan.</p>
        </div>
      )}

      {isLoading && keywords.length === 0 && (
        <div className="text-center py-10 bg-white rounded-lg shadow-sm">
          <div className="mx-auto w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-slate-600">AI đang khám phá từ khóa...</p>
        </div>
      )}

      {keywords.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-500">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold">Từ khóa</th>
                <th scope="col" className="px-6 py-4 font-semibold">Nhóm</th>
                <th scope="col" className="px-6 py-4 font-semibold">Lượng tìm kiếm</th>
                <th scope="col" className="px-6 py-4 font-semibold">Độ khó (%)</th>
                <th scope="col" className="px-6 py-4 font-semibold">Ý định</th>
                <th scope="col" className="px-6 py-4 font-semibold text-center">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {keywords.map((kw, index) => (
                <tr key={`${kw.kw}-${index}`} className="bg-white border-b border-slate-200 hover:bg-slate-50">
                  <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                    {kw.kw}
                  </th>
                  <td className="px-6 py-4">{kw.cluster}</td>
                  <td className="px-6 py-4">{kw.volume.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getIntensityColor(kw.kd)}`}>
                        {kw.kd}
                    </span>
                  </td>
                  <td className="px-6 py-4">{renderIntent(kw.intent)}</td>
                  <td className="px-6 py-4 text-center">
                    <button
                        onClick={() => handleSearch(kw.kw, true)}
                        disabled={isLoading}
                        className="p-1 text-slate-400 hover:text-primary-600 disabled:text-slate-300 disabled:cursor-not-allowed transition-colors"
                        title={`Khám phá các từ khóa liên quan đến "${kw.kw}"`}
                    >
                        <span className="w-5 h-5 block">{ICONS.keyword}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {isLoading && keywords.length > 0 && (
            <div className="p-4 text-center text-sm text-slate-500 flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Đang thêm từ khóa mới...
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default KeywordLab;
