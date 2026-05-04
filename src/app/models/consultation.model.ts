export interface Consultation {
  id?: number;
  clientName: string;
  clientEmail?: string;
  amount: number;
  paid: boolean;
  consultationDate: string;
  paymentMethod?: string;
  notes?: string;
  dossierId?: number;
  receiptNumber?: string;
  createdByName?: string;
  createdAt?: string;
  receiptContent?: string;

  receiptHtml?: string;
  riskLevel?: string;
  financeHint?: string;
  daysPending?: number;
}