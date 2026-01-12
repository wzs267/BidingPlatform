export enum UserRole {
  PUBLISHER = 1,
  BIDDER = 2,
}

export interface User {
  id: number;
  username: string;
  email: string;
  roleFlags: number;
  createdAt?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  roles?: UserRole[];
}

export enum ProjectStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  CLOSED = 'closed',
  ACCEPTED = 'accepted',
  CANCELLED = 'cancelled',
}

export interface Project {
  id: number;
  publisherId: number;
  title: string;
  description: string;
  budgetRange: string;
  deadline: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export enum BidStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  AUTO_REJECTED = 'auto_rejected',
}

export interface Bid {
  id: number;
  projectId: number;
  bidderId: number;
  bidder?: User;
  project?: Project;
  price: number;
  contactInfo: string;
  techScope: string;
  status: BidStatus;
  fileUrls: string[];
  createdAt: string;
  updatedAt: string;
}

export enum NotificationType {
  NEW_BID = 'new_bid',
  BID_ACCEPTED = 'bid_accepted',
  BID_REJECTED = 'bid_rejected',
  PROJECT_CANCELLED = 'project_cancelled',
  AUTO_REJECTED = 'auto_rejected',
}

export interface Notification {
  id: number;
  userId: number;
  type: NotificationType;
  title: string;
  content: string;
  isRead: boolean;
  relatedProjectId?: number;
  relatedBidId?: number;
  createdAt: string;
}
