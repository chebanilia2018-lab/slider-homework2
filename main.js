import { Slider } from './slider.js';

new Slider({
  containerId: 'Slider-Homework2',
  images: [
    'img/1.jpg',
    'img/2.jpg',
    'img/3.jpg',
    'img/4.jpg'
  ],
  options: {
    autoplay: true,
    delay: 3000,
    showDots: true
  }
});

