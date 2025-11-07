import { HistoryItem, LibraryItem, HistoryItemType, LibraryItemStatus } from '../types';

const HISTORY_KEY = 'seoHubHistory';
const LIBRARY_KEY = 'seoHubLibrary';

// Helper to safely parse JSON from localStorage
const safeJsonParse = <T>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error parsing JSON from localStorage key "${key}":`, error);
        return defaultValue;
    }
};

// --- History Functions ---

export const getHistory = (): HistoryItem[] => {
    return safeJsonParse<HistoryItem[]>(HISTORY_KEY, []);
};

export const addHistoryItem = (item: { type: HistoryItemType; query: string }): void => {
    const history = getHistory();
    const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID(),
        ...item,
        timestamp: Date.now(),
    };
    // Add to the beginning and limit to 50 items
    const updatedHistory = [newHistoryItem, ...history].slice(0, 50);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
};

export const clearHistory = (): void => {
    localStorage.removeItem(HISTORY_KEY);
};


// --- Library Functions ---

export const getLibrary = (): LibraryItem[] => {
    const library = safeJsonParse<LibraryItem[]>(LIBRARY_KEY, []);
    // Ensure every item has a status for backward compatibility
    return library.map(item => ({ ...item, status: item.status || 'Bản nháp' }));
};

export const saveToLibrary = (item: { id?: string | null; title: string; targetKeyword: string; content: string }): LibraryItem => {
    const library = getLibrary();
    if (item.id) {
        // Update existing item
        let updatedItem: LibraryItem | null = null;
        const updatedLibrary = library.map(existingItem => {
            if (existingItem.id === item.id) {
                updatedItem = {
                    ...existingItem,
                    ...item,
                    savedAt: Date.now(),
                };
                return updatedItem;
            }
            return existingItem;
        });
        localStorage.setItem(LIBRARY_KEY, JSON.stringify(updatedLibrary));
        return updatedItem!;
    } else {
        // Create new item
        const newLibraryItem: LibraryItem = {
            id: crypto.randomUUID(),
            title: item.title,
            targetKeyword: item.targetKeyword,
            content: item.content,
            savedAt: Date.now(),
            status: 'Bản nháp',
        };
        const updatedLibrary = [newLibraryItem, ...library];
        localStorage.setItem(LIBRARY_KEY, JSON.stringify(updatedLibrary));
        return newLibraryItem;
    }
};

export const updateItemStatus = (id: string, status: LibraryItemStatus): void => {
    const library = getLibrary();
    const updatedLibrary = library.map(item => {
        if (item.id === id) {
            return { ...item, status };
        }
        return item;
    });
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(updatedLibrary));
};

export const removeFromLibrary = (id: string): void => {
    const library = getLibrary();
    const updatedLibrary = library.filter(item => item.id !== id);
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(updatedLibrary));
};