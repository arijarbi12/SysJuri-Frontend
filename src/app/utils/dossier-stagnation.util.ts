import { Dossier } from '../models/dossier.model';

export type StagnationActivityType =
  | 'DOSSIER_UPDATE'
  | 'HISTORIQUE'
  | 'DOCUMENT'
  | 'CREATION'
  | 'UNKNOWN';

export type StagnationState = {
  code: 'ACTIVE' | 'WATCH' | 'STAGNANT' | 'CRITICAL' | 'ARCHIVED' | 'UNKNOWN';
  label: string;
  shortLabel: string;
  icon: string;
  tone: 'emerald' | 'amber' | 'rose' | 'slate';
  cssClass: string;
  reason: string;
  inactivityDays: number;
  lastActivityAt?: string;
  lastActivityType?: StagnationActivityType;
  suggestedAction?: string;
};

export class DossierStagnationUtil {
  static getState(dossier: Dossier | null | undefined): StagnationState {
    if (!dossier) {
      return this.getUnknownState();
    }

    if (dossier.stagnationStatus) {
      return dossier.stagnationStatus;
    }

    return this.buildFallback(dossier);
  }

  static getActivityTypeLabel(type?: string): string {
    switch (type) {
      case 'DOCUMENT':
        return 'Document';
      case 'HISTORIQUE':
        return 'Historique';
      case 'DOSSIER_UPDATE':
        return 'Mise à jour dossier';
      case 'CREATION':
        return 'Création';
      default:
        return 'Inconnue';
    }
  }

  private static getUnknownState(): StagnationState {
    return {
      code: 'UNKNOWN',
      label: 'Indéterminé',
      shortLabel: 'Inconnu',
      icon: '❔',
      tone: 'slate',
      cssClass: 'bg-slate-100 text-slate-700 ring-slate-200',
      reason: 'Impossible de calculer la stagnation.',
      inactivityDays: 0,
      lastActivityType: 'UNKNOWN',
      suggestedAction: 'Vérifier les données du dossier.'
    };
  }

  private static buildFallback(dossier: Dossier): StagnationState {
    if (dossier.status === 'ARCHIVE') {
      return {
        code: 'ARCHIVED',
        label: 'Archivé',
        shortLabel: 'Archivé',
        icon: '📦',
        tone: 'slate',
        cssClass: 'bg-slate-100 text-slate-700 ring-slate-200',
        reason: 'Le dossier est archivé, il n’est pas considéré comme stagnant.',
        inactivityDays: 0,
        lastActivityAt: dossier.updatedAt,
        lastActivityType: 'DOSSIER_UPDATE',
        suggestedAction: 'Aucune action urgente.'
      };
    }

    const now = new Date();
    const last = dossier.updatedAt ? new Date(dossier.updatedAt) : undefined;

    let inactivityDays = 0;

    if (last && !Number.isNaN(last.getTime())) {
      const diffMs = now.getTime() - last.getTime();
      inactivityDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    }

    if (inactivityDays <= 7) {
      return {
        code: 'ACTIVE',
        label: 'Actif',
        shortLabel: 'Actif',
        icon: '🟢',
        tone: 'emerald',
        cssClass: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
        reason: 'Le dossier présente une activité récente.',
        inactivityDays,
        lastActivityAt: dossier.updatedAt,
        lastActivityType: 'DOSSIER_UPDATE',
        suggestedAction: 'Poursuivre le suivi normal.'
      };
    }

    if (inactivityDays <= 15) {
      return {
        code: 'WATCH',
        label: 'À surveiller',
        shortLabel: 'Surveiller',
        icon: '🟠',
        tone: 'amber',
        cssClass: 'bg-amber-100 text-amber-700 ring-amber-200',
        reason: 'Le dossier commence à ralentir et doit être surveillé.',
        inactivityDays,
        lastActivityAt: dossier.updatedAt,
        lastActivityType: 'DOSSIER_UPDATE',
        suggestedAction: 'Prévoir une relance rapide.'
      };
    }

    if (inactivityDays <= 30) {
      return {
        code: 'STAGNANT',
        label: 'Stagnant',
        shortLabel: 'Stagnant',
        icon: '🔴',
        tone: 'rose',
        cssClass: 'bg-rose-100 text-rose-700 ring-rose-200',
        reason: 'Le dossier manque d’activité récente.',
        inactivityDays,
        lastActivityAt: dossier.updatedAt,
        lastActivityType: 'DOSSIER_UPDATE',
        suggestedAction: 'Relancer le suivi du dossier.'
      };
    }

    return {
      code: 'CRITICAL',
      label: 'Critique',
      shortLabel: 'Critique',
      icon: '⛔',
      tone: 'rose',
      cssClass: 'bg-rose-200 text-rose-800 ring-rose-300',
      reason: 'Le dossier est inactif depuis trop longtemps.',
      inactivityDays,
      lastActivityAt: dossier.updatedAt,
      lastActivityType: 'DOSSIER_UPDATE',
      suggestedAction: 'Action urgente recommandée.'
    };
  }
}