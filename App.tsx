import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import KeywordLab from './components/KeywordLab';
import ContentEditor from './components/ContentEditor';
import BriefStudio from './components/BriefStudio';
import History from './components/History';
import Library from './components/Library';
import ReviewHub from './components/ReviewHub';
import Performance from './components/Performance';
import SettingsModal from './components/SettingsModal';
import { Page, LibraryItem } from './types';
import { ICONS } from './constants';
import Button from './components/shared/Button';

const API_KEY_STORAGE_KEY = 'gemini-api-key';

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<Page>('Bảng điều khiển');
  const [contentToLoad, setContentToLoad] = useState<LibraryItem | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    // Check for API key on initial load
    const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    setHasApiKey(!!storedKey);
  }, []);

  const handleApiKeySaved = () => {
    setHasApiKey(true);
  };

  const handleLoadContent = (item: LibraryItem) => {
    setContentToLoad(item);
    setActivePage('Trình soạn thảo');
  };

  const renderContent = () => {
    switch (activePage) {
      case 'Bảng điều khiển':
        return <Dashboard />;
      case 'Nghiên cứu từ khóa':
        return <KeywordLab />;
      case 'Trình soạn thảo':
        return <ContentEditor 
                  initialData={contentToLoad} 
                  onClearInitialData={() => setContentToLoad(null)} 
                />;
      case 'Tạo dàn ý':
        return <BriefStudio />;
      case 'Thư viện':
        return <Library onLoadContent={handleLoadContent} />;
      case 'Lịch sử':
        return <History />;
      case 'Trung tâm xét duyệt':
        return <ReviewHub onLoadContent={handleLoadContent} />;
      case 'Hiệu suất':
        return <Performance />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <>
      <div className="flex h-screen bg-slate-100 font-sans text-slate-800">
        <Sidebar 
          activePage={activePage} 
          setActivePage={setActivePage} 
          onSettingsClick={() => setIsSettingsOpen(true)}
        />
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto relative">
            {!hasApiKey && (
              <div className="absolute top-4 right-6 left-6 z-10 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700 p-4 rounded-md shadow-md flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-5 h-5 mr-3 text-yellow-500">{ICONS.warning}</div>
                  <p>
                    <span className="font-bold">Cảnh báo:</span> Vui lòng cài đặt API Key của bạn để sử dụng các tính năng AI.
                  </p>
                </div>
                <Button onClick={() => setIsSettingsOpen(true)} className="bg-yellow-500 hover:bg-yellow-600 focus:ring-yellow-400 !text-white !px-3 !py-1.5 text-sm">
                  Cài đặt
                </Button>
              </div>
            )}
            {renderContent()}
          </div>
          <footer className="p-4 text-center bg-white border-t border-slate-200">
            <p className="text-sm text-slate-600">App Thiết kế bởi Đường Thọ - Founder Eay.vn - zalo 0934415387</p>
          </footer>
        </main>
      </div>
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        onSave={handleApiKeySaved}
      />
    </>
  );
};

export default App;
