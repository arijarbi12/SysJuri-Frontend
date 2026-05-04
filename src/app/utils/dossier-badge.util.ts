import { Dossier, DossierStatus } from '../models/dossier.model';

export interface BadgeState {
  code: string;
  label: string;
  shortLabel: string;
  icon: string;
  tone: 'emerald' | 'amber' | 'rose' | 'slate';
  cssClass: string;
  reason: string;
}

export class DossierBadgeUtil {
  static getBadge(dossier: Dossier): BadgeState {
    if (dossier.smartBadge) {
      return dossier.smartBadge;
    }

    const updatedAt = dossier.updatedAt ? new Date(dossier.updatedAt) : null;
    const createdAt = dossier.createdAt ? new Date(dossier.createdAt) : null;
    const referenceDate = updatedAt ?? createdAt ?? new Date();

    const diffDays = this.daysSince(referenceDate);

    switch (dossier.status) {
      case 'EN_COURS':
        if (diffDays <= 7) {
          return {
            code: 'ACTIVE',
            label: 'En cours · actif',
            shortLabel: 'Actif',
            icon: '🟢',
            tone: 'emerald',
            cssClass: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
            reason: 'Dossier en cours avec activité récente.'
          };
        }
        return {
          code: 'MONITOR',
          label: 'En cours · à surveiller',
          shortLabel: 'À surveiller',
          icon: '🟡',
          tone: 'amber',
          cssClass: 'bg-amber-100 text-amber-700 ring-amber-200',
          reason: 'Dossier en cours sans mise à jour récente.'
        };

      case 'EN_ATTENTE':
        if (diffDays <= 15) {
          return {
            code: 'FOLLOW_UP',
            label: 'En attente · suivi',
            shortLabel: 'Suivi',
            icon: '🟠',
            tone: 'amber',
            cssClass: 'bg-amber-100 text-amber-700 ring-amber-200',
            reason: 'Dossier en attente mais encore dans un délai normal.'
          };
        }
        return {
          code: 'RELAUNCH',
          label: 'En attente · à relancer',
          shortLabel: 'À relancer',
          icon: '🔴',
          tone: 'rose',
          cssClass: 'bg-rose-100 text-rose-700 ring-rose-200',
          reason: 'Dossier en attente depuis trop longtemps.'
        };

      case 'ARCHIVE':
        return {
          code: 'COMPLETE',
          label: 'Archivé · complet',
          shortLabel: 'Complet',
          icon: '⚫',
          tone: 'slate',
          cssClass: 'bg-slate-200 text-slate-700 ring-slate-300',
          reason: 'Dossier archivé.'
        };

      default:
        return {
          code: 'UNKNOWN',
          label: 'Statut · non défini',
          shortLabel: 'Non défini',
          icon: '⚪',
          tone: 'slate',
          cssClass: 'bg-slate-100 text-slate-700 ring-slate-200',
          reason: 'Aucun statut défini.'
        };
    }
  }

  static simpleLabel(status: DossierStatus): string {
    switch (status) {
      case 'EN_COURS':
        return 'En cours';
      case 'EN_ATTENTE':
        return 'En attente';
      case 'ARCHIVE':
        return 'Archivé';
      default:
        return status;
    }
  }

  private static daysSince(date: Date): number {
    const now = new Date().getTime();
    const value = date.getTime();
    const diff = now - value;
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }
}