import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const loggedInUser = localStorage.getItem('currentUser');
    if (loggedInUser) {
      try {
        return JSON.parse(loggedInUser);
      } catch {
        return null;
      }
    }
    return null;
  });

  const signup = (username, password, role = 'Clinician') => {
    try {
      // Get existing users or initialize empty array
      const existingUsersStr = localStorage.getItem('users');
      const existingUsers = existingUsersStr ? JSON.parse(existingUsersStr) : [];

      // Check if user already exists
      const userExists = existingUsers.some(u => u.username === username);
      if (userExists) {
        return { success: false, error: 'User already exists' };
      }

      // Ensure password meets basic criteria (e.g. min 6 chars)
      if (password.length < 6) {
         return { success: false, error: 'Password must be at least 6 characters' };
      }

      // Create new user object
      const newUser = { username, password, role }; // In a real app, hash this!
      
      // Save updated users list
      const updatedUsers = [...existingUsers, newUser];
      localStorage.setItem('users', JSON.stringify(updatedUsers));
      
      // Log them in immediately after signup
      setUser({ name: username, role });
      localStorage.setItem('currentUser', JSON.stringify({ name: username, role }));

      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: 'An error occurred during signup' };
    }
  };

  const login = (username, password) => {
    try {
      const existingUsersStr = localStorage.getItem('users');
      const existingUsers = existingUsersStr ? JSON.parse(existingUsersStr) : [];

      const foundUser = existingUsers.find(
        u => u.username === username && u.password === password
      );

      if (foundUser) {
        // Login success
        setUser({ name: username, role: foundUser.role || 'Clinician' });
        localStorage.setItem('currentUser', JSON.stringify({ name: username, role: foundUser.role || 'Clinician' }));
        return { success: true };
      }
      
      return { success: false, error: 'Invalid Medical ID or Passcode' };
    } catch (err) {
      console.error(err);
      return { success: false, error: 'An error occurred during login' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
