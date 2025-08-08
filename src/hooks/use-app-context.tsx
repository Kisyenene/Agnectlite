
"use client";

import {
  useState,
  useEffect,
  createContext,
  useContext,
  ReactNode,
  Dispatch,
  SetStateAction,
} from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Language } from "@/lib/types";

interface AppContextType {
  user: User | null;
  loading: boolean;
  language: Language;
  setLanguage: Dispatch<SetStateAction<Language>>;
}

const AppContext = createContext<AppContextType>({
  user: null,
  loading: true,
  language: "en-US",
  setLanguage: () => {},
});

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<Language>("en-US");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isMounted) {
      const savedLanguage = localStorage.getItem('agnect-language') as Language | null;
      if (savedLanguage) {
        setLanguage(savedLanguage);
      }
    }
  }, [isMounted]);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('agnect-language', language);
    }
  }, [language, isMounted]);

  return (
    <AppContext.Provider value={{ user, loading, language, setLanguage }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
