(function () {
  'use strict';

  const DEFAULT_OPEN_CARD_ID = 2;

  const cardsData = [
    {
      id: 1,
      text: 'Lorem, ipsum dolor sit amet consectetur adipisicing elit. Labore nihil corporis suscipit soluta dolorem id consectetur, tenetur nesciunt ducimus maiores sequi veritatis nostrum, esse eaque delectus ea laboriosam repellendus.',
    },
    {
      id: 2,
      text: 'Lorem, ipsum dolor sit amet consectetur adipisicing elit. Labore nihil corporis suscipit soluta dolorem id consectetur, tenetur nesciunt ducimus maiores sequi veritatis nostrum, esse eaque delectus ea laboriosam repellendus.',
    },
    {
      id: 3,
      text: 'Lorem, ipsum dolor sit amet consectetur adipisicing elit. Labore nihil corporis suscipit soluta dolorem id consectetur, tenetur nesciunt ducimus maiores sequi veritatis nostrum, esse eaque delectus ea laboriosam repellendus.',
    },
  ];

  function getCardData(card) {
    const id = Number.parseInt(card.id.replace('card-', ''), 10);
    return cardsData.find((c) => c.id === id);
  }

  function updateCardUi(card, opened) {
    const data = getCardData(card);
    const p = card.querySelector('.text-content p');
    const btn = card.querySelector('button');
    if (!p || !btn) return;

    if (opened && data) {
      p.textContent = data.text;
      btn.textContent = 'Fechar';
      btn.classList.remove('btn-closed');
      btn.classList.add('btn-opened');
      btn.setAttribute('aria-expanded', 'true');
    } else {
      p.textContent = '?';
      btn.textContent = 'Abrir';
      btn.classList.remove('btn-opened');
      btn.classList.add('btn-closed');
      btn.setAttribute('aria-expanded', 'false');
    }
  }

  function toggleCard(card, container) {
    const wasOpen = card.classList.contains('card-opened');

    container.querySelectorAll('.card').forEach((c) => {
      c.classList.remove('card-opened');
      updateCardUi(c, false);
    });

    if (!wasOpen) {
      card.classList.add('card-opened');
      updateCardUi(card, true);
    }
  }

  function renderCards() {
    const container = document.querySelector('.cards-content-item');
    if (!container) return;

    container.innerHTML = cardsData
      .map(
        (card) => `
    <div id="card-${card.id}" class="card${card.id === DEFAULT_OPEN_CARD_ID ? ' card-opened' : ''}">
      <div class="text-content">
        <p>?</p>
      </div>
      <button type="button" class="btn btn-closed" aria-expanded="${card.id === DEFAULT_OPEN_CARD_ID ? 'true' : 'false'}">Abrir</button>
    </div>
  `
      )
      .join('');

    container.querySelectorAll('.card').forEach((card) => {
      updateCardUi(card, card.classList.contains('card-opened'));
      const btn = card.querySelector('button');
      if (!btn) return;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleCard(card, container);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderCards);
  } else {
    renderCards();
  }
})();
