import axios from 'axios';
import { WorkpaperListItem, SavePayload } from '../types';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ============================================================
// WORKPAPER API SERVICE — services/workpaperApi.ts
// Never import JSON directly. Backend is source of truth.
// ============================================================

export const workpaperApi = {
  // GET /api/workpapers — list all workpapers
  async listWorkpapers(): Promise<WorkpaperListItem[]> {
    const res = await api.get('/api/workpapers');
    return res.data.data;
  },

  // GET /api/workpapers/:id — fetch single workpaper by ID
  async getWorkpaper(id: string): Promise<{ data: any; savedChanges: Record<string, any> }> {
    const res = await api.get(`/api/workpapers/${id}`);
    return res.data;
  },

  // POST /api/workpaper/save — save diff of changed nodes
  async saveChanges(payload: SavePayload): Promise<{
    success: boolean;
    saved: number;
    timestamp: string;
  }> {
    const res = await api.post('/api/workpaper/save', payload);
    return res.data;
  },
};
