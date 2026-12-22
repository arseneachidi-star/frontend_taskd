
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  fmtDate,
  fmtAmount,
  timeAgo,
  levelLabel,
  thumbFor,
  initials,
  monthYear,
  LEVELS,
  TASK_STATUS,
  OFFER_STATUS,
  APPLICATION_STATUS,
  PAYMENT_STATUS,
  MONTHS,
} from '../lib/format';

describe('US-01 Fonctions de formatage TaskD', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('fmtDate()', () => {
    it('Given une date valide, When fmtDate est appelée, Then la date est affichée en français', () => {
      const result = fmtDate('2026-01-15T12:00:00');


      expect(result).toBe('15 janvier 2026');
    });

    it('Given une date absente, When fmtDate est appelée, Then un tiret est retourné', () => {
      const result = [fmtDate(null), fmtDate(undefined)];


      expect(result).toEqual(['—', '—']);
    });
  });

  describe('fmtAmount()', () => {
    it('Given un montant positif, When fmtAmount est appelée, Then les séparateurs français sont utilisés', () => {
      const result = fmtAmount(45000);


      expect(result).toBe((45000).toLocaleString('fr-FR'));
    });

    it('Given un montant absent, When fmtAmount est appelée, Then un tiret est retourné', () => {
      const result = [fmtAmount(null), fmtAmount(undefined)];


      expect(result).toEqual(['—', '—']);
    });

    it('Given un montant égal à zéro, When fmtAmount est appelée, Then zéro est conservé', () => {
      const result = fmtAmount(0);


      expect(result).toBe('0');
    });
  });

  describe('timeAgo()', () => {
    it('Given une date de moins d’une minute, When timeAgo est appelée, Then À l’instant est affiché', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-16T12:00:00'));
      const result = timeAgo('2026-12-16T11:59:30');


      expect(result).toBe("À l'instant");
    });

    it('Given une date de dix minutes, When timeAgo est appelée, Then les minutes écoulées sont affichées', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-16T12:00:00'));
      const result = timeAgo('2026-12-16T11:50:00');


      expect(result).toBe('Il y a 10 min');
    });

    it('Given une date de trois heures, When timeAgo est appelée, Then les heures écoulées sont affichées', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-16T12:00:00'));
      const result = timeAgo('2026-12-16T09:00:00');


      expect(result).toBe('Il y a 3 h');
    });

    it('Given une date de deux jours, When timeAgo est appelée, Then les jours écoulés sont affichés', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-16T12:00:00'));
      const result = timeAgo('2026-12-14T12:00:00');


      expect(result).toBe('Il y a 2 j');
    });

    it('Given une date future, When timeAgo est appelée, Then À l’instant est affiché', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-16T12:00:00'));
      const result = timeAgo('2026-12-16T13:00:00');


      expect(result).toBe("À l'instant");
    });
  });

  describe('levelLabel()', () => {
    it('Given les niveaux connus, When levelLabel est appelée, Then chaque niveau reçoit son libellé', () => {
      const result = [
        levelLabel('BEGINNER'),
        levelLabel('INTERMEDIATE'),
        levelLabel('CONFIRMED'),
        levelLabel('EXPERT'),
      ];


      expect(result).toEqual(['Débutant', 'Intermédiaire', 'Confirmé', 'Expert']);
    });

    it('Given un niveau inconnu ou absent, When levelLabel est appelée, Then un tiret est retourné', () => {
      const result = [
        levelLabel('UNKNOWN'),
        levelLabel(null),
        levelLabel(undefined),
      ];


      expect(result).toEqual(['—', '—', '—']);
    });

    it('Given la liste des niveaux, When LEVELS est consultée, Then quatre niveaux sont disponibles', () => {
      const result = LEVELS.length;


      expect(result).toBe(4);
    });
  });

  describe('thumbFor()', () => {
    it('Given plusieurs identifiants, When thumbFor est appelée, Then les quatre vignettes sont sélectionnées cycliquement', () => {
      const result = [thumbFor(0), thumbFor(1), thumbFor(2), thumbFor(3), thumbFor(4)];


      expect(result).toEqual([
        '/images/offer-1.jpg',
        '/images/offer-2.jpg',
        '/images/offer-3.jpg',
        '/images/offer-4.jpg',
        '/images/offer-1.jpg',
      ]);
    });
  });

  describe('initials()', () => {
    it('Given un prénom et un nom, When initials est appelée, Then les initiales majuscules sont retournées', () => {
      const result = initials('Arsène', 'Atchidi');


      expect(result).toBe('AA');
    });

    it('Given un seul prénom, When initials est appelée, Then la première lettre est retournée', () => {
      const result = initials('Arsène');


      expect(result).toBe('A');
    });

    it('Given aucun nom, When initials est appelée, Then un point d’interrogation est retourné', () => {
      const result = initials();


      expect(result).toBe('?');
    });
  });

  describe('monthYear()', () => {
    it('Given une date de mars 2024, When monthYear est appelée, Then le mois et l’année sont affichés', () => {
      const result = monthYear('2024-03-01T00:00:00.000Z');


      expect(result).toBe('Mars 2024');
    });

    it('Given une date de janvier 2026, When monthYear est appelée, Then janvier est correctement affiché', () => {
      const result = monthYear('2026-01-15T00:00:00.000Z');


      expect(result).toBe('Janvier 2026');
    });

    it('Given la liste des mois, When MONTHS est consultée, Then douze mois sont disponibles', () => {
      const result = MONTHS.length;


      expect(result).toBe(12);
    });
  });

  describe('Statuts TaskD', () => {
    it('Given les statuts des tâches, When TASK_STATUS est consulté, Then les libellés attendus sont disponibles', () => {
      const result = [
        TASK_STATUS.PUBLISHED,
        TASK_STATUS.IN_PROGRESS,
        TASK_STATUS.VALIDATED,
      ];


      expect(result).toEqual(['Publiée', 'En cours', 'Validée']);
    });

    it('Given les statuts des offres, When OFFER_STATUS est consulté, Then les libellés attendus sont disponibles', () => {
      const result = [
        OFFER_STATUS.OPEN,
        OFFER_STATUS.COMPLETED,
      ];


      expect(result).toEqual(['Ouverte', 'Terminée']);
    });

    it('Given les statuts des candidatures, When APPLICATION_STATUS est consulté, Then les libellés attendus sont disponibles', () => {
      const result = [
        APPLICATION_STATUS.ACCEPTED,
        APPLICATION_STATUS.REFUSED,
      ];


      expect(result).toEqual(['Retenue', 'Refusée']);
    });

    it('Given les statuts des paiements, When PAYMENT_STATUS est consulté, Then les libellés attendus sont disponibles', () => {
      const result = [
        PAYMENT_STATUS.PAID,
        PAYMENT_STATUS.PENDING,
      ];


      expect(result).toEqual(['Payé', 'En attente']);
    });
  });
});
