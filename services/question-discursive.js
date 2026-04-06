(function () {
  'use strict';

  const { getSessionStorageJson, saveSessionStorageJson, applyQuestionFeedbackMessageUi } =
    window.questionFeedbackShared;

  const questionDiscursive = {
    id: 1,
    title: 'Atividade Discursiva',
    description:
      'It is a long established fact that a reader will be distracted by the readable content of a page.',
    /**
     * Critério de correção (demo): texto deve conter esta substring (ignora maiúsculas/minúsculas).
     * Ajuste ou substitua por outra regra conforme o enunciado real.
     */
    correctIfContains: 'lorem',
  };

  const SESSION_KEY = `questionary-discursive:${questionDiscursive.id}`;

  function normalizeState(o) {
    if (o == null || typeof o !== 'object') {
      return { answerText: null, feedback: 'none', hasSubmitted: false };
    }
    const feedback =
      o.feedback === 'wrong' || o.feedback === 'correct' ? o.feedback : 'none';
    const hasSubmitted =
      Boolean(o.hasSubmitted) || feedback === 'wrong' || feedback === 'correct';
    const raw = o.answerText;
    const answerText =
      raw != null && String(raw).trim() !== '' ? String(raw) : null;
    return {
      answerText,
      feedback,
      hasSubmitted,
    };
  }

  function getState() {
    return getSessionStorageJson(
      SESSION_KEY,
      normalizeState,
      (raw) => ({ answerText: raw, feedback: 'none', hasSubmitted: false })
    );
  }

  function saveState(next) {
    saveSessionStorageJson(SESSION_KEY, normalizeState(next));
  }

  function getAnswerTextFromDom(root) {
    const ta = root.querySelector('#questionary-discursive-input');
    if (!ta) return null;
    const t = ta.value.trim();
    return t === '' ? null : ta.value;
  }

  function isAnswerCorrect(text) {
    if (text == null || String(text).trim() === '') return false;
    const needle = String(questionDiscursive.correctIfContains || '').trim().toLowerCase();
    if (needle === '') return true;
    return String(text).toLowerCase().includes(needle);
  }

  function applyUIState(root, state) {
    const feedback = state.feedback || 'none';
    applyQuestionFeedbackMessageUi(root, feedback);

    const btnRespond = root.querySelector('.btn-questionary-discursive-submit');
    const btnChange = root.querySelector('.btn-questionary-discursive-change');
    const textarea = root.querySelector('#questionary-discursive-input');

    const hasText = getAnswerTextFromDom(root) != null;
    const showFeedback = feedback !== 'none';

    if (btnRespond) btnRespond.disabled = showFeedback || !hasText;
    if (btnChange) btnChange.disabled = feedback !== 'wrong';

    if (textarea) textarea.disabled = showFeedback;
  }

  function bindQuestionaryDiscursiveButtons(root) {
    const btnRespond = root.querySelector('.btn-questionary-discursive-submit');
    const btnChange = root.querySelector('.btn-questionary-discursive-change');
    const textarea = root.querySelector('#questionary-discursive-input');

    btnRespond?.addEventListener('click', () => {
      const text = getAnswerTextFromDom(root);
      if (!text) return;

      const feedback = isAnswerCorrect(text) ? 'correct' : 'wrong';
      saveState({
        ...getState(),
        answerText: text,
        feedback,
        hasSubmitted: true,
      });
      applyUIState(root, getState());
    });

    btnChange?.addEventListener('click', () => {
      const state = getState();
      saveState({ ...state, feedback: 'none' });
      applyUIState(root, getState());
    });

    function persistTextAfterFirstSubmit() {
      const state = getState();
      if (!state.hasSubmitted) return;
      if (state.feedback !== 'none') return;

      const text = getAnswerTextFromDom(root);
      saveState({
        ...state,
        answerText: text,
      });
    }

    function restoreText() {
      const state = getState();
      const stored = state.answerText;
      if (stored == null || stored === '') return;
      if (!state.hasSubmitted && state.feedback === 'none') return;

      if (textarea) textarea.value = stored;
    }

    textarea?.addEventListener('input', () => {
      persistTextAfterFirstSubmit();
      applyUIState(root, getState());
    });

    restoreText();
  }

  function renderQuestionaryDiscursive() {
    const root = document.querySelector('#questionary-discursive .questionary-discursive');
    if (!root) return;

    bindQuestionaryDiscursiveButtons(root);
    applyUIState(root, getState());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderQuestionaryDiscursive);
  } else {
    renderQuestionaryDiscursive();
  }
})();
