import React, { useState, useEffect } from 'react';
import Button from './shared/Button';
import { ICONS } from '../constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

const API_KEY_STORAGE_KEY = 'gemini-api-key';

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave }) => {
  const [apiKey, setApiKey] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY) || '';
      setApiKey(storedKey);
      setSaveMessage('');
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
    setSaveMessage('Đã lưu API Key thành công!');
    onSave(); // Notify parent component
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900 bg-opacity-60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b border-slate-200">
          <div className="flex items-center">
            <div className="w-6 h-6 mr-2 text-slate-600">{ICONS.settings}</div>
            <h2 className="text-lg font-semibold text-slate-800">Cài đặt API Key</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-2xl">&times;</button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600">
            Nhập Gemini API Key của bạn để kích hoạt các tính năng AI. Bạn có thể lấy key của mình từ {' '}
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline font-medium">
              Google AI Studio
            </a>.
          </p>
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-slate-700 mb-1">
              Gemini API Key
            </label>
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="•••••••••••••••••••••••••••••••••••"
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-primary focus:border-primary"
            />
          </div>
          {saveMessage && (
            <div className="text-green-600 bg-green-50 p-3 rounded-md text-sm flex items-center">
              {ICONS.check}
              <span className="ml-2">{saveMessage}</span>
            </div>
          )}
        </div>
        <div className="flex justify-end p-4 bg-slate-50 border-t border-slate-200 rounded-b-lg">
          <Button onClick={handleSave} disabled={!apiKey.trim()}>
            {ICONS.save}
            <span className="ml-2">Lưu Key</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
