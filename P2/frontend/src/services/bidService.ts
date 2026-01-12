import api from '../utils/api';
import { Bid } from '../types';

export const bidService = {
  async createBid(data: {
    projectId: number;
    price: number;
    contactInfo: string;
    techScope: string;
    fileUrls?: string[];
  }): Promise<Bid> {
    const response = await api.post<Bid>('/bids', data);
    return response.data;
  },

  async getBid(id: number): Promise<Bid> {
    const response = await api.get<Bid>(`/bids/${id}`);
    return response.data;
  },

  async getMyBids(): Promise<Bid[]> {
    const response = await api.get<Bid[]>('/bids/my');
    return response.data;
  },

  async getBidsByProject(projectId: number): Promise<Bid[]> {
    const response = await api.get<Bid[]>(`/bids/project/${projectId}`);
    return response.data;
  },

  async acceptBid(id: number): Promise<Bid> {
    const response = await api.post<{ message: string; bid: Bid }>(
      `/bids/${id}/accept`
    );
    return response.data.bid;
  },

  async rejectBid(id: number): Promise<Bid> {
    const response = await api.post<{ message: string; bid: Bid }>(
      `/bids/${id}/reject`
    );
    return response.data.bid;
  },

  async cancelBid(id: number): Promise<void> {
    await api.delete(`/bids/${id}`);
  },
};
