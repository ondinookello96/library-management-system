// client/src/context/ReadingListContext.jsx
import { createContext, useContext, useReducer, useEffect } from 'react';
import { useAuth } from './AuthContext';

const GUEST_STORAGE_KEY = 'library_reading_list';
const ReadingListContext = createContext(null);

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const exists = state.some((item) => item.id === action.payload.id);
      if (exists) return state;
      return [...state, action.payload];
    }
    case 'REMOVE_BOOK':
      return state.filter((item) => item.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    case 'SET_LIST':
      return action.payload;
    default:
      return state;
  }
}

function readStorage(key) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function ReadingListProvider({ children }) {
  const { user } = useAuth();
  const activeKey = user?.email
    ? `library_reading_list_${user.email}`
    : GUEST_STORAGE_KEY;

  const [items, dispatch] = useReducer(
    readingListReducer,
    [],
    () => readStorage(GUEST_STORAGE_KEY)
  );

  // Stretch: Merge guest localStorage list into user's account list on login
  useEffect(() => {
    if (!user?.email) {
      dispatch({ type: 'SET_LIST', payload: readStorage(GUEST_STORAGE_KEY) });
      return;
    }

    const userKey = `library_reading_list_${user.email}`;
    const userItems = readStorage(userKey);
    const guestItems = readStorage(GUEST_STORAGE_KEY);

    if (guestItems.length > 0) {
      const merged = [...userItems];
      for (const guestBook of guestItems) {
        if (!merged.some((b) => b.id === guestBook.id)) {
          merged.push(guestBook);
        }
      }
      localStorage.setItem(userKey, JSON.stringify(merged));
      localStorage.removeItem(GUEST_STORAGE_KEY);
      dispatch({ type: 'SET_LIST', payload: merged });
    } else {
      dispatch({ type: 'SET_LIST', payload: userItems });
    }
  }, [user?.email]);

  // Persist changes to active localStorage key
  useEffect(() => {
    localStorage.setItem(activeKey, JSON.stringify(items));
  }, [items, activeKey]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (bookId) => dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });
  const isInReadingList = (bookId) => items.some((b) => b.id === bookId);

  return (
    <ReadingListContext.Provider
      value={{ items, addBook, removeBook, clearList, isInReadingList }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) throw new Error('useReadingList must be used inside ReadingListProvider');
  return ctx;
} 