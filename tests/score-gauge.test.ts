
import { describe, expect, it } from 'vitest';
import { SAMPLE_QUIZ_QUESTIONS, MOCK_OFFERS } from '../lib/mock-data';

describe('US-02 Vérification des données de démonstration TaskD', () => {
  it('Given les offres de démonstration, When leur structure est vérifiée, Then une offre XOF avec tâches et candidats est disponible', () => {
    const result = {
      hasOffers: MOCK_OFFERS.length > 0,
      currency: MOCK_OFFERS[0]?.currency,
      hasCandidates: (MOCK_OFFERS[0]?.tasks[0]?.candidates.length ?? 0) > 0,
    };


    expect(result).toEqual({
      hasOffers: true,
      currency: 'XOF',
      hasCandidates: true,
    });
  });

  it('Given les questions du quiz, When les bonnes réponses sont recherchées, Then chaque question possède au moins une bonne réponse', () => {
    const result = SAMPLE_QUIZ_QUESTIONS.every((question) =>
      question.options.some((option) => option.isCorrect),
    );


    expect(result).toBe(true);
  });
});
