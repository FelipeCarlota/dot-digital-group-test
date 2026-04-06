(function (global) {
  'use strict';

  /**
   * @param {string} key
   * @param {function(object|null): object} normalizeState
   * @param {function(string): object} legacyFromRaw
   */
  function getSessionStorageJson(key, normalizeState, legacyFromRaw) {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw == null || raw === '') {
        return normalizeState(null);
      }
      if (raw.startsWith('{')) {
        return normalizeState(JSON.parse(raw));
      }
      return normalizeState(legacyFromRaw(raw));
    } catch {
      return normalizeState(null);
    }
  }

  function saveSessionStorageJson(key, value) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* sessionStorage indisponível */
    }
  }

  function applyQuestionFeedbackMessageUi(root, feedback) {
    const feedbackVal = feedback === 'wrong' || feedback === 'correct' ? feedback : 'none';
    const wrongEl = root.querySelector('.show-wrong-answer-message');
    const correctEl = root.querySelector('.show-correct-answer-message');
    const messageContainer = root.querySelector('.message-container');
    wrongEl?.classList.toggle('is-visible', feedbackVal === 'wrong');
    correctEl?.classList.toggle('is-visible', feedbackVal === 'correct');
    messageContainer?.classList.toggle('message-container--visible', feedbackVal !== 'none');
    messageContainer?.classList.toggle('bg-wrong-answer-message', feedbackVal === 'wrong');
    messageContainer?.classList.toggle('bg-correct-answer-message', feedbackVal === 'correct');
    return feedbackVal;
  }

  global.questionFeedbackShared = {
    getSessionStorageJson,
    saveSessionStorageJson,
    applyQuestionFeedbackMessageUi,
  };
})(typeof window !== 'undefined' ? window : this);
