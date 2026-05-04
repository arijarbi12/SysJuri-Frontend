export type DossierStatus = 'EN_COURS' | 'EN_ATTENTE' | 'ARCHIVE';

export interface Dossier {
  id?: number;
  reference: string;
  titre: string;
  description: string;
  demandeur: string;
  defendeur: string;
  juridiction: string;
  status: DossierStatus;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;

  smartBadge?: {
    code: string;
    label: string;
    shortLabel: string;
    icon: string;
    tone: 'emerald' | 'amber' | 'rose' | 'slate';
    cssClass: string;
    reason: string;
  };

  completionScore?: {
    score: number;
    level: 'LOW' | 'MEDIUM' | 'GOOD' | 'COMPLETE';
    label: string;
    color: 'rose' | 'amber' | 'emerald' | 'cyan';
    missingFields: string[];
  };

  stagnationStatus?: {
    code: 'ACTIVE' | 'WATCH' | 'STAGNANT' | 'CRITICAL' | 'ARCHIVED' | 'UNKNOWN';
    label: string;
    shortLabel: string;
    icon: string;
    tone: 'emerald' | 'amber' | 'rose' | 'slate';
    cssClass: string;
    reason: string;
    inactivityDays: number;
    lastActivityAt?: string;
    lastActivityType?: 'DOSSIER_UPDATE' | 'HISTORIQUE' | 'DOCUMENT' | 'CREATION' | 'UNKNOWN';
    suggestedAction?: string;
  };
}