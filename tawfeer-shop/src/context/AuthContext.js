import React, {
  createContext,
  useContext,
  useState
} from "react";

const AuthContext = createContext();

const STORAGE_KEY = "tawfeerUser";

export function useAuth() {
  return useContext(AuthContext);
}

// "Remember me" saves the user in localStorage (stays after closing
// the browser); otherwise sessionStorage (cleared when the tab closes).
function loadSavedUser() {
  try {
    const savedUser =
      localStorage.getItem(STORAGE_KEY) ||
      sessionStorage.getItem(STORAGE_KEY);

    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {

  const [user, setUser] = useState(loadSavedUser);

  const login = (userData, remember = false) => {
    const storage = remember ? localStorage : sessionStorage;

    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);

    storage.setItem(STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
