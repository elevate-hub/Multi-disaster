import React, { createContext, useState, useCallback, useEffect } from 'react';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [role, setRole] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const connect = useCallback(async (connectFunction) => {
    setLoading(true);
    setError('');
    try {
      const result = await connectFunction();
      setAccount(result.account);
      setRole(result.role || 'Citizen');
      setIsConnected(true);
      return result;
    } catch (err) {
      setError(err.message);
      setIsConnected(false);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    setRole(null);
    setIsConnected(false);
    setError('');
  }, []);

  const continueAsCitizen = useCallback(() => {
    setAccount(null);
    setRole('Citizen');
    setIsConnected(true);
    setError('');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        account,
        role,
        isConnected,
        loading,
        error,
        connect,
        continueAsCitizen,
        disconnect,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
