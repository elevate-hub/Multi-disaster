import React, { createContext, useState, useCallback, useEffect } from 'react';

export const DataContext = createContext();

export function DataProvider({ children }) {
  const [predictions, setPredictions] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const updatePredictions = useCallback((data) => {
    setPredictions(data);
    setLastUpdated(new Date());
  }, []);

  const updateTransactions = useCallback((data) => {
    setTransactions(data);
    setLastUpdated(new Date());
  }, []);

  const updateAlerts = useCallback((data) => {
    setAlerts(data);
    setLastUpdated(new Date());
  }, []);

  const updateSummary = useCallback((data) => {
    setSummary(data);
  }, []);

  const addTransaction = useCallback((tx) => {
    setTransactions((prev) => [tx, ...prev]);
  }, []);

  const addAlert = useCallback((alert) => {
    setAlerts((prev) => [alert, ...prev].slice(0, 20));
  }, []);

  const setLoadingState = useCallback((isLoading) => {
    setLoading(isLoading);
  }, []);

  const setErrorState = useCallback((errorMsg) => {
    setError(errorMsg);
  }, []);

  return (
    <DataContext.Provider
      value={{
        predictions,
        transactions,
        alerts,
        summary,
        loading,
        error,
        lastUpdated,
        updatePredictions,
        updateTransactions,
        updateAlerts,
        updateSummary,
        addTransaction,
        addAlert,
        setLoadingState,
        setErrorState,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
