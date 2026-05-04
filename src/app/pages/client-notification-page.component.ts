import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientNotificationService } from '../services/client-notification.service';
import { ClientNotification } from '../models/client-notification.model';

type NotificationStatusFilter = 'ALL' | 'SENT' | 'FAILED';

@Component({
  selector: 'app-client-notification-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-full bg-slate-100 p-4 lg:p-8">
      <div class="mx-auto max-w-7xl space-y-6">

        <section class="overflow-hidden rounded-[34px] bg-gradient-to-r from-slate-950 via-violet-950 to-cyan-900 text-white shadow-2xl">
          <div class="grid gap-6 p-6 lg:grid-cols-[1.35fr_0.95fr] lg:p-8">
            <div>
              <div class="mb-4 flex flex-wrap items-center gap-3">
                <span class="inline-flex items-center gap-2 rounded-full bg-fuchsia-400/10 px-4 py-1.5 text-xs font-bold text-fuchsia-100 ring-1 ring-fuchsia-300/20">
                  <span>✉️</span>
                  <span>Client Communication Hub</span>
                </span>

                <span class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-slate-200">
                  <span>🧾</span>
                  <span>Traçabilité structurée</span>
                </span>
              </div>

              <h1 class="text-3xl font-black tracking-tight lg:text-5xl">
                Centraliser la communication client
              </h1>

              <p class="mt-3 max-w-3xl text-sm text-slate-200 lg:text-base">
                Envoie des notifications claires liées aux dossiers, consulte l’historique des messages
                et sécurise la traçabilité des échanges du cabinet.
              </p>

              <div class="mt-5 flex flex-wrap gap-3">
                <span class="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-200">
                  📬 Envoi guidé
                </span>
                <span class="rounded-2xl border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-sm font-medium text-violet-200">
                  🧠 Aperçu intelligent
                </span>
                <span class="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-200">
                  🕓 Historique dossier
                </span>
              </div>
            </div>

            <div class="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur">
              <p class="text-sm font-bold uppercase tracking-[0.22em] text-slate-300">
                📊 Vue communication
              </p>

              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <div class="rounded-2xl bg-white/5 p-4">
                  <p class="text-xs text-slate-300">Historique chargé</p>
                  <p class="mt-2 text-2xl font-black">{{ filteredHistory.length }}</p>
                </div>

                <div class="rounded-2xl bg-emerald-50/10 p-4">
                  <p class="text-xs text-emerald-200">Envoyés</p>
                  <p class="mt-2 text-2xl font-black text-emerald-100">{{ sentCount }}</p>
                </div>

                <div class="rounded-2xl bg-rose-50/10 p-4">
                  <p class="text-xs text-rose-200">Échecs</p>
                  <p class="mt-2 text-2xl font-black text-rose-100">{{ failedCount }}</p>
                </div>

                <div class="rounded-2xl bg-cyan-50/10 p-4">
                  <p class="text-xs text-cyan-200">Aujourd’hui</p>
                  <p class="mt-2 text-2xl font-black text-cyan-100">{{ todayCount }}</p>
                </div>

                <div class="rounded-2xl bg-white/5 p-4 sm:col-span-2">
                  <div class="mb-2 flex items-center justify-between">
                    <p class="text-sm font-semibold text-white">🧭 Assistant de communication</p>
                    <span class="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800">
                      Actif
                    </span>
                  </div>

                  <p class="text-xs leading-6 text-slate-200">
                    Prévisualise le message avant envoi et retrouve immédiatement les notifications déjà expédiées par dossier.
                  </p>
                </div>
              </div>

              <div class="mt-4 flex flex-wrap gap-3">
                <button
                  (click)="refreshHistory()"
                  class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-300/30 transition hover:bg-cyan-300"
                >
                  <span>🔄</span>
                  <span>Actualiser historique</span>
                </button>

                <button
                  (click)="resetForm()"
                  class="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                >
                  <span>🧹</span>
                  <span>Réinitialiser</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <div class="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 class="text-2xl font-black text-slate-900">✍️ Nouvelle notification client</h2>
                <p class="text-sm text-slate-500">Rédige un message clair, lié à un dossier et prêt à être envoyé.</p>
              </div>

              <span class="inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-2 text-xs font-bold text-violet-700">
                <span>📨</span>
                <span>Envoi sécurisé</span>
              </span>
            </div>

            <div *ngIf="success" class="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              ✅ {{ success }}
            </div>

            <div *ngIf="error" class="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
              ❌ {{ error }}
            </div>

            <form class="grid gap-4 md:grid-cols-2" (ngSubmit)="send()">
              <input
                [(ngModel)]="form.dossierId"
                name="dossierId"
                type="number"
                placeholder="ID dossier"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-400"
                required
              />

              <input
                [(ngModel)]="form.recipientName"
                name="recipientName"
                placeholder="Nom du client"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-400"
                required
              />

              <input
                [(ngModel)]="form.recipientEmail"
                name="recipientEmail"
                type="email"
                placeholder="Email du client"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-400"
                required
              />

              <input
                [(ngModel)]="form.subject"
                name="subject"
                placeholder="Sujet"
                class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-400"
                required
              />

              <textarea
                [(ngModel)]="form.message"
                name="message"
                rows="8"
                placeholder="Message"
                class="md:col-span-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-400"
                required
              ></textarea>

              <div class="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  [disabled]="sending"
                  class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-50"
                >
                  <span>🚀</span>
                  <span>{{ sending ? 'Envoi...' : 'Envoyer notification' }}</span>
                </button>
              </div>
            </form>
          </section>

          <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div class="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 class="text-2xl font-black text-slate-900">👁️ Aperçu intelligent</h2>
                <p class="text-sm text-slate-500">Prévisualisation du message avant envoi.</p>
              </div>
              <span class="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-700">Preview</span>
            </div>

            <div class="rounded-[26px] border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5">
              <div class="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p class="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Destinataire</p>
                  <p class="mt-1 text-sm font-semibold text-slate-800">
                    {{ form.recipientName || 'Nom client' }}
                    <span class="font-normal text-slate-500">· {{ form.recipientEmail || 'email@client.com' }}</span>
                  </p>
                </div>

                <span class="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                  Dossier #{{ form.dossierId || '...' }}
                </span>
              </div>

              <div class="rounded-2xl border border-slate-200 bg-white p-4">
                <p class="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Sujet</p>
                <p class="mt-2 text-base font-black text-slate-900">{{ form.subject || 'Sujet de notification' }}</p>

                <div class="mt-4 border-t border-slate-100 pt-4">
                  <p class="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Message</p>
                  <p class="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                    {{ form.message || defaultPreviewMessage }}
                  </p>
                </div>
              </div>

              <div class="mt-4 rounded-2xl bg-violet-50 p-4">
                <p class="text-sm font-bold text-violet-800">💡 Recommandation</p>
                <p class="mt-2 text-sm leading-6 text-violet-700">
                  Utilise un sujet court, un message structuré et mentionne clairement l’évolution du dossier pour une communication professionnelle.
                </p>
              </div>
            </div>
          </section>
        </div>

        <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 class="text-2xl font-black text-slate-900">🕓 Historique des messages</h2>
              <p class="text-sm text-slate-500">Charge et filtre les notifications déjà envoyées pour assurer la traçabilité.</p>
            </div>

            <span class="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-700">
              <span>📚</span>
              <span>Journal client</span>
            </span>
          </div>

          <div class="grid gap-4 lg:grid-cols-[0.95fr_1fr_0.8fr_0.8fr_auto]">
            <input
              [(ngModel)]="historyDossierId"
              name="historyDossierId"
              type="number"
              placeholder="ID dossier pour charger l’historique"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            />

            <input
              [(ngModel)]="searchTerm"
              name="searchTerm"
              placeholder="Rechercher destinataire, sujet, message..."
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            />

            <select
              [(ngModel)]="statusFilter"
              name="statusFilter"
              class="rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-cyan-400"
            >
              <option value="ALL">Tous statuts</option>
              <option value="SENT">Envoyés</option>
              <option value="FAILED">Échecs</option>
            </select>

            <button
              type="button"
              (click)="clearHistoryFilters()"
              class="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
            >
              Effacer filtres
            </button>

            <button
              type="button"
              (click)="loadHistory()"
              [disabled]="historyLoading"
              class="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {{ historyLoading ? 'Chargement...' : 'Charger' }}
            </button>
          </div>

          <div class="mt-6 space-y-4">
            <div
              *ngFor="let item of filteredHistory"
              class="rounded-[26px] border border-slate-200 bg-slate-50 p-5 transition hover:bg-white hover:shadow-sm"
            >
              <div class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="rounded-full px-2.5 py-1 text-[11px] font-bold" [ngClass]="statusBadgeClass(item.sent)">
                      {{ item.sent ? 'Envoyé' : 'Échec' }}
                    </span>

                    <span class="rounded-full bg-cyan-100 px-2.5 py-1 text-[11px] font-bold text-cyan-700">
                      Dossier #{{ item.dossierId }}
                    </span>

                    <p class="text-base font-black text-slate-900">{{ item.subject }}</p>
                  </div>

                  <p class="mt-2 text-sm text-slate-600">
                    À : <span class="font-semibold text-slate-800">{{ item.recipientName }}</span>
                    <span class="text-slate-500">({{ item.recipientEmail }})</span>
                  </p>

                  <p class="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                    {{ item.message }}
                  </p>

                  <div class="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span *ngIf="item.sentByName">🧑 Envoyé par : {{ item.sentByName }}</span>
                    <span *ngIf="item.createdAt">🕒 Créé le : {{ item.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                    <span *ngIf="item.sentAt">📤 Envoyé le : {{ item.sentAt | date:'dd/MM/yyyy HH:mm' }}</span>
                  </div>
                </div>

                <div class="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
                  <p class="font-bold text-slate-700">Signal qualité</p>
                  <p class="mt-1">{{ communicationHint(item) }}</p>
                </div>
              </div>
            </div>

            <div *ngIf="filteredHistory.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              Aucun message trouvé pour les filtres actuels.
            </div>
          </div>
        </section>

        <div class="flex flex-wrap justify-between gap-3">
          <a
            routerLink="/dashboard"
            class="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <span>⬅️</span>
            <span>Retour dashboard</span>
          </a>

          <button
            type="button"
            (click)="refreshHistory()"
            class="inline-flex items-center justify-center gap-2 rounded-2xl border border-cyan-300 bg-cyan-50 px-6 py-3 text-sm font-bold text-cyan-700 shadow-sm transition hover:bg-cyan-100"
          >
            <span>📡</span>
            <span>Rafraîchir le hub</span>
          </button>
        </div>
      </div>
    </div>
  `
})
export class ClientNotificationPageComponent implements OnInit {
  private readonly notificationService = inject(ClientNotificationService);

  sending = false;
  historyLoading = false;
  success = '';
  error = '';

  historyDossierId: number | null = null;
  searchTerm = '';
  statusFilter: NotificationStatusFilter = 'ALL';

  history: ClientNotification[] = [];

  form: ClientNotification = {
    dossierId: 0,
    recipientName: '',
    recipientEmail: '',
    subject: '',
    message: ''
  };

  readonly defaultPreviewMessage =
    'Bonjour,\n\nNous vous informons qu’une mise à jour a été effectuée sur votre dossier.\n\nCordialement,\nLe cabinet';

  ngOnInit(): void {}

  get filteredHistory(): ClientNotification[] {
    const q = this.searchTerm.trim().toLowerCase();

    return (this.history || []).filter(item => {
      const matchesSearch = !q || [
        item.subject,
        item.message,
        item.recipientName,
        item.recipientEmail,
        item.sentByName
      ].some(value => (value || '').toLowerCase().includes(q));

      const matchesStatus =
        this.statusFilter === 'ALL' ||
        (this.statusFilter === 'SENT' && item.sent === true) ||
        (this.statusFilter === 'FAILED' && item.sent === false);

      return matchesSearch && matchesStatus;
    });
  }

  get sentCount(): number {
    return this.history.filter(item => item.sent).length;
  }

  get failedCount(): number {
    return this.history.filter(item => !item.sent).length;
  }

  get todayCount(): number {
    const today = new Date().toDateString();
    return this.history.filter(item => item.createdAt && new Date(item.createdAt).toDateString() === today).length;
  }

  send(): void {
    this.success = '';
    this.error = '';

    if (!this.form.dossierId || this.form.dossierId <= 0) {
      this.error = 'L’ID dossier est obligatoire.';
      return;
    }

    if (!this.form.recipientName?.trim() || !this.form.recipientEmail?.trim() || !this.form.subject?.trim() || !this.form.message?.trim()) {
      this.error = 'Tous les champs de notification sont obligatoires.';
      return;
    }

    this.sending = true;

    this.notificationService.send(this.form).subscribe({
      next: (res: ClientNotification) => {
        this.success = res?.sent
          ? 'Notification envoyée avec succès.'
          : 'Notification enregistrée, mais l’envoi email a échoué.';
        this.sending = false;

        if (this.historyDossierId === this.form.dossierId) {
          this.loadHistory();
        }

        this.resetForm();
      },
      error: (err: { error?: { message?: string } }) => {
        this.error = err?.error?.message || 'Erreur lors de l’envoi de la notification.';
        this.sending = false;
      }
    });
  }

  loadHistory(): void {
    this.success = '';
    this.error = '';

    if (!this.historyDossierId || this.historyDossierId <= 0) {
      this.error = 'Saisis un ID dossier valide pour charger l’historique.';
      return;
    }

    this.historyLoading = true;

    this.notificationService.getHistory(this.historyDossierId).subscribe({
      next: (res: ClientNotification[]) => {
        this.history = res || [];
        this.historyLoading = false;
      },
      error: (err: unknown) => {
        console.error(err);
        this.error = 'Erreur lors du chargement de l’historique.';
        this.history = [];
        this.historyLoading = false;
      }
    });
  }

  refreshHistory(): void {
    if (this.historyDossierId && this.historyDossierId > 0) {
      this.loadHistory();
    }
  }

  clearHistoryFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'ALL';
  }

  resetForm(): void {
    this.form = {
      dossierId: 0,
      recipientName: '',
      recipientEmail: '',
      subject: '',
      message: ''
    };
  }

  statusBadgeClass(sent?: boolean): string {
    return sent
      ? 'bg-emerald-100 text-emerald-700'
      : 'bg-rose-100 text-rose-700';
  }

  communicationHint(item: ClientNotification): string {
    if (item.sent) return 'Transmission validée et historisée.';
    return 'À vérifier : message enregistré sans confirmation d’envoi.';
  }
}