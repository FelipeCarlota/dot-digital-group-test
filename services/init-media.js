(function () {
  'use strict';

  if (typeof Plyr === 'undefined' || typeof Swiper === 'undefined') {
    return;
  }

  new Plyr('#player');

  new Plyr('#audio-player', {
    controls: [
      'play-large',
      'play',
      'progress',
      'current-time',
      'duration',
      'mute',
      'volume',
    ],
  });

  new Swiper('.image-slider', {
    loop: true,
    speed: 600,
    a11y: {
      enabled: true,
      prevSlideMessage: 'Slide anterior',
      nextSlideMessage: 'Próximo slide',
      paginationBulletMessage: 'Ir para o slide {{index}}',
    },
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
    },
    pagination: {
      el: '.image-slider .swiper-pagination',
      clickable: true,
    },
    navigation: {
      nextEl: '.image-slider .swiper-button-next',
      prevEl: '.image-slider .swiper-button-prev',
    },
  });
})();
