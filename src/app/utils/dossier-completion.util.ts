import { Dossier } from '../models/dossier.model';

export interface CompletionState {
  score: number;
  level: 'LOW' | 'MEDIUM' | 'GOOD' | 'COMPLETE';
  label: string;
  color: 'rose' | 'amber' | 'emerald' | 'cyan';
  missingFields: string[];
}

export class DossierCompletionUtil {
  static getFromDossier(dossier: Dossier): CompletionState {
    if (dossier.completionScore) {
      return dossier.completionScore;
    }

    return this.computeFromPartial({
      titre: dossier.titre,
      reference: dossier.reference,
      description: dossier.description,
      demandeur: dossier.demandeur,
      defendeur: dossier.defendeur,
      juridiction: dossier.juridiction,
      status: dossier.status
    });
  }

  static computeFromPartial(data: {
    titre?: string | null;
    reference?: string | null;
    description?: string | null;
    demandeur?: string | null;
    defendeur?: string | null;
    juridiction?: string | null;
    status?: string | null;
    hasDocument?: boolean;
  }): CompletionState {
    let score = 0;
    const missingFields: string[] = [];

    if (this.hasText(data.titre)) score += 15;
    else missingFields.push('Titre');

    if (this.hasText(data.reference)) score += 10;
    else missingFields.push('Référence');

    if (this.hasText(data.description)) score += 20;
    else missingFields.push('Description');

    if (this.hasText(data.demandeur)) score += 10;
    else missingFields.push('Demandeur');

    if (this.hasText(data.defendeur)) score += 10;
    else missingFields.push('Défendeur');

    if (this.hasText(data.juridiction)) score += 15;
    else missingFields.push('Juridiction');

    if (this.hasText(data.status)) score += 10;
    else missingFields.push('Statut');

    if (data.hasDocument) score += 10;
    else missingFields.push('Document');

    return {
      score,
      level: this.resolveLevel(score),
      label: this.resolveLabel(score),
      color: this.resolveColor(score),
      missingFields
    };
  }

  static barClass(color: string): string {
    switch (color) {
      case 'cyan':
        return 'bg-cyan-500';
      case 'emerald':
        return 'bg-emerald-500';
      case 'amber':
        return 'bg-amber-500';
      case 'rose':
      default:
        return 'bg-rose-500';
    }
  }

  static badgeClass(color: string): string {
    switch (color) {
      case 'cyan':
        return 'bg-cyan-100 text-cyan-700 ring-cyan-200';
      case 'emerald':
        return 'bg-emerald-100 text-emerald-700 ring-emerald-200';
      case 'amber':
        return 'bg-amber-100 text-amber-700 ring-amber-200';
      case 'rose':
      default:
        return 'bg-rose-100 text-rose-700 ring-rose-200';
    }
  }

  private static hasText(value?: string | null): boolean {
    return !!value && value.trim().length > 0;
  }

  private static resolveLevel(score: number): 'LOW' | 'MEDIUM' | 'GOOD' | 'COMPLETE' {
    if (score >= 90) return 'COMPLETE';
    if (score >= 70) return 'GOOD';
    if (score >= 40) return 'MEDIUM';
    return 'LOW';
  }

  private static resolveLabel(score: number): string {
    if (score >= 90) return 'Complet';
    if (score >= 70) return 'Bon';
    if (score >= 40) return 'Moyen';
    return 'Faible';
  }

  private static resolveColor(score: number): 'rose' | 'amber' | 'emerald' | 'cyan' {
    if (score >= 90) return 'cyan';
    if (score >= 70) return 'emerald';
    if (score >= 40) return 'amber';
    return 'rose';
  }
}