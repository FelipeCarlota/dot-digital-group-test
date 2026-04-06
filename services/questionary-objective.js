(function () {
  'use strict';

  const { getSessionStorageJson, saveSessionStorageJson, applyQuestionFeedbackMessageUi } =
    window.questionFeedbackShared;

  const questionaryObjective = {
    id: 1,
    title: 'Atividade Objetiva',
    description:
      'It is a long established fact that a reader will be distracted by the readable content of a page.',
    alternatives: [
      {
        id: 1,
        title: 'Alternativa 1',
        description:
          'A) Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        correct: true,
      },
      {
        id: 2,
        title: 'Item 2',
        description:
          'B) Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        correct: false,
      },
      {
        id: 3,
        title: 'Item 3',
        description:
          'C) Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        correct: false,
      },
      {
        id: 4,
        title: 'Item 4',
        description:
          'D) Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
        correct: false,
      },
    ],
  };

  const SESSION_KEY = `questionary-objective:${questionaryObjective.id}`;
  const INPUT_NAME = 'questionary-objective-alternative';

  function normalizeState(o) {
    if (o == null || typeof o !== 'object') {
      return { selectedId: null, feedback: 'none', hasSubmitted: false };
    }
    const feedback =
      o.feedback === 'wrong' || o.feedback === 'correct' ? o.feedback : 'none';
    const hasSubmitted =
      Boolean(o.hasSubmitted) || feedback === 'wrong' || feedback === 'correct';
    return {
      selectedId: o.selectedId != null && o.selectedId !== '' ? String(o.selectedId) : null,
      feedback,
      hasSubmitted,
    };
  }

  function getState() {
    return getSessionStorageJson(
      SESSION_KEY,
      normalizeState,
      (raw) => ({ selectedId: raw, feedback: 'none', hasSubmitted: false })
    );
  }

  function saveState(next) {
    saveSessionStorageJson(SESSION_KEY, normalizeState(next));
  }

  function getSelectedIdFromDom(root) {
    const checked = root.querySelector(
      `input[type="checkbox"][name="${INPUT_NAME}"]:checked`
    );
    return checked ? String(checked.value) : null;
  }

  function renderQuestionaryObjective() {
    const root = document.querySelector('#questionary');
    const questionaryContentItemsElement = root?.querySelector('.questionary-content-items');
    if (!questionaryContentItemsElement || !root) return;

    questionaryContentItemsElement.innerHTML = questionaryObjective.alternatives
      .map(
        (alternative) => `
      <label class="questionary-content-item-text">
        <input type="checkbox" name="${INPUT_NAME}" id="alternative-${alternative.id}" value="${alternative.id}" />
        <span>${alternative.description}</span>
      </label>
  `
      )
      .join('');

    bindCheckboxGroupAsRadio(questionaryContentItemsElement, INPUT_NAME, root);
    bindQuestionaryButtons(root);
    applyUIState(root, getState());
  }

  function applyUIState(root, state) {
    const feedback = state.feedback || 'none';
    applyQuestionFeedbackMessageUi(root, feedback);

    const btnRespond = root.querySelector('.btn-questionary-respond');
    const btnChange = root.querySelector('.btn-questionary-change');
    const boxes = root.querySelectorAll(
      `input[type="checkbox"][name="${INPUT_NAME}"]`
    );

    const hasSelection = getSelectedIdFromDom(root) != null;
    const showFeedback = feedback !== 'none';

    if (btnRespond) btnRespond.disabled = showFeedback || !hasSelection;
    if (btnChange) btnChange.disabled = feedback !== 'wrong';

    boxes.forEach((box) => {
      box.disabled = showFeedback;
    });
  }

  function bindQuestionaryButtons(root) {
    const btnRespond = root.querySelector('.btn-questionary-respond');
    const btnChange = root.querySelector('.btn-questionary-change');

    btnRespond?.addEventListener('click', () => {
      const selectedId = getSelectedIdFromDom(root);
      if (!selectedId) return;

      const alt = questionaryObjective.alternatives.find((a) => String(a.id) === String(selectedId));
      if (!alt) return;

      const feedback = alt.correct ? 'correct' : 'wrong';
      saveState({
        ...getState(),
        selectedId,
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
  }

  /**
   * Tecnicamente, para escolha única, radio é o que os leitores de ecrã anunciam corretamente, no entanto, para fidelidade ao layout de referência, vamos usar checkboxes. Apenas uma opção pode ficar marcada
   * (comportamento equivalente a um grupo radio).
   */
  function bindCheckboxGroupAsRadio(container, name, root) {
    const boxes = container.querySelectorAll(`input[type="checkbox"][name="${name}"]`);

    function syncSelectedState() {
      container.querySelectorAll('.questionary-content-item-text').forEach((row) => {
        row.classList.remove('selected');
      });
      boxes.forEach((box) => {
        if (box.checked) {
          box.closest('.questionary-content-item-text')?.classList.add('selected');
        }
      });
    }

    function persistSelectionAfterFirstSubmit() {
      const state = getState();
      if (!state.hasSubmitted) return;
      if (state.feedback !== 'none') return;

      const checked = container.querySelector(`input[type="checkbox"][name="${name}"]:checked`);
      saveState({
        ...state,
        selectedId: checked ? String(checked.value) : null,
      });
    }

    function restoreSelection() {
      const state = getState();
      const stored = state.selectedId;
      if (stored == null || stored === '') return;
      if (!state.hasSubmitted && state.feedback === 'none') return;

      const match = [...boxes].find((box) => box.value === stored);
      if (!match) {
        saveState({ ...state, selectedId: null });
        return;
      }

      boxes.forEach((box) => {
        box.checked = box === match;
      });
      syncSelectedState();
    }

    boxes.forEach((box) => {
      box.addEventListener('change', () => {
        if (box.checked) {
          boxes.forEach((other) => {
            if (other !== box) other.checked = false;
          });
        }
        syncSelectedState();
        persistSelectionAfterFirstSubmit();
        applyUIState(root, getState());
      });
    });

    restoreSelection();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderQuestionaryObjective);
  } else {
    renderQuestionaryObjective();
  }
})();
