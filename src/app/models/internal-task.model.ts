export interface InternalTask {
  id?: number;
  title: string;
  description?: string;
  status: 'EN_COURS' | 'TERMINEE';
  priority: 'FAIBLE' | 'MOYENNE' | 'ELEVEE' | 'URGENTE';
  createdById?: number;
  createdByName?: string;
  assignedToId?: number;
  assignedToName?: string;
  dossierId?: number;
  dossierReference?: string;
  dueDate?: string;
  createdAt?: string;
  updatedAt?: string;
}