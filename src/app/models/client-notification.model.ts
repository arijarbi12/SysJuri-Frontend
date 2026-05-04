export interface ClientNotification {
  id?: number;
  dossierId: number;
  subject: string;
  message: string;
  recipientEmail: string;
  recipientName: string;
  sent?: boolean;
  sentByName?: string;
  createdAt?: string;
  sentAt?: string;
}