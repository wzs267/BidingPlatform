import api from '../utils/api';
import { Project } from '../types';

export const projectService = {
  async createProject(data: {
    title: string;
    description: string;
    budgetRange: string;
    deadline: string;
  }): Promise<Project> {
    const response = await api.post<Project>('/projects', data);
    return response.data;
  },

  async getProject(id: number): Promise<Project> {
    const response = await api.get<Project>(`/projects/${id}`);
    return response.data;
  },

  async getMyProjects(): Promise<Project[]> {
    const response = await api.get<Project[]>('/projects/my');
    return response.data;
  },

  async getPublishedProjects(): Promise<Project[]> {
    const response = await api.get<Project[]>('/projects/published');
    return response.data;
  },

  async updateProject(
    id: number,
    data: Partial<Project>
  ): Promise<Project> {
    const response = await api.put<Project>(`/projects/${id}`, data);
    return response.data;
  },

  async publishProject(id: number): Promise<Project> {
    const response = await api.post<{ message: string; project: Project }>(
      `/projects/${id}/publish`
    );
    return response.data.project;
  },

  async cancelProject(id: number): Promise<Project> {
    const response = await api.post<{ message: string; project: Project }>(
      `/projects/${id}/cancel`
    );
    return response.data.project;
  },

  async deleteProject(id: number): Promise<void> {
    await api.delete(`/projects/${id}`);
  },
};
