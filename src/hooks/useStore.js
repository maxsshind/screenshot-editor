import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useLocalStorage } from './useLocalStorage';

const DEFAULT_APP = {
  id: uuidv4(),
  name: 'My App',
  requests: [],
};

export function useStore() {
  const [apps, setApps] = useLocalStorage('screenshot-editor-apps', [DEFAULT_APP]);
  const [activeAppId, setActiveAppId] = useLocalStorage('screenshot-editor-active', DEFAULT_APP.id);

  const activeApp = apps.find(a => a.id === activeAppId) || apps[0];

  const addApp = useCallback((name) => {
    const newApp = { id: uuidv4(), name, requests: [] };
    setApps(prev => [...prev, newApp]);
    setActiveAppId(newApp.id);
  }, [setApps, setActiveAppId]);

  const renameApp = useCallback((id, name) => {
    setApps(prev => prev.map(a => a.id === id ? { ...a, name } : a));
  }, [setApps]);

  const deleteApp = useCallback((id) => {
    setApps(prev => {
      const filtered = prev.filter(a => a.id !== id);
      if (filtered.length === 0) {
        const fallback = { id: uuidv4(), name: 'My App', requests: [] };
        return [fallback];
      }
      return filtered;
    });
    setActiveAppId(prev => {
      if (prev === id) {
        const remaining = apps.filter(a => a.id !== id);
        return remaining.length > 0 ? remaining[0].id : null;
      }
      return prev;
    });
  }, [apps, setApps, setActiveAppId]);

  const updateRequests = useCallback((appId, updater) => {
    setApps(prev => prev.map(a => {
      if (a.id !== appId) return a;
      const newRequests = typeof updater === 'function' ? updater(a.requests) : updater;
      return { ...a, requests: newRequests };
    }));
  }, [setApps]);

  const addRequest = useCallback((appId, data = {}) => {
    const newReq = {
      id: uuidv4(),
      title: data.title || '',
      screenshot: data.screenshot || null,
      filePath: data.filePath || '',
      description: data.description || '',
      priority: data.priority || 'medium',
      done: false,
    };
    updateRequests(appId, prev => [...prev, newReq]);
    return newReq.id;
  }, [updateRequests]);

  const updateRequest = useCallback((appId, reqId, updates) => {
    updateRequests(appId, prev =>
      prev.map(r => r.id === reqId ? { ...r, ...updates } : r)
    );
  }, [updateRequests]);

  const deleteRequest = useCallback((appId, reqId) => {
    updateRequests(appId, prev => prev.filter(r => r.id !== reqId));
  }, [updateRequests]);

  const duplicateRequest = useCallback((appId, reqId) => {
    updateRequests(appId, prev => {
      const idx = prev.findIndex(r => r.id === reqId);
      if (idx === -1) return prev;
      const clone = { ...prev[idx], id: uuidv4() };
      const next = [...prev];
      next.splice(idx + 1, 0, clone);
      return next;
    });
  }, [updateRequests]);

  const clearRequests = useCallback((appId) => {
    updateRequests(appId, []);
  }, [updateRequests]);

  const reorderRequests = useCallback((appId, startIndex, endIndex) => {
    updateRequests(appId, prev => {
      const result = [...prev];
      const [removed] = result.splice(startIndex, 1);
      result.splice(endIndex, 0, removed);
      return result;
    });
  }, [updateRequests]);

  return {
    apps,
    activeApp,
    activeAppId,
    setActiveAppId,
    addApp,
    renameApp,
    deleteApp,
    addRequest,
    updateRequest,
    deleteRequest,
    duplicateRequest,
    clearRequests,
    reorderRequests,
  };
}
