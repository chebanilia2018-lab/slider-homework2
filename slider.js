export class Slider {
  constructor({ containerId, images, options = {} }) {
    this.container = document.getElementById(containerId);
    if (!this.container) throw new Error('Slider container not found');

    this.images = images;
    this.currentIndex = 0;

    this.settings = {
      width: options.width || 900,
      autoplay: options.autoplay || false,
      delay: options.delay || 3000,
      showDots: options.showDots !== false
    };

    this.timer = null;
    this.startX = 0;
    this.isDragging = false;

    this.buildSlider();
    this.initEvents();

    if (this.settings.autoplay) {
      this.startAutoplay();
    }
  }

  buildSlider() {
    this.container.classList.add('slider');

    this.container.innerHTML = `
      <div class="slider-window">
        <div class="slider-track"></div>
      </div>
      <button class="slider-btn left">‹</button>
      <button class="slider-btn right">›</button>
      <div class="slider-dots"></div>
      <div class="play-container">
        <button class="play-btn play"><span class="icon"></span></button>
      </div>
    `;

    this.track = this.container.querySelector('.slider-track');
    this.leftBtn = this.container.querySelector('.left');
    this.rightBtn = this.container.querySelector('.right');
    this.dotsContainer = this.container.querySelector('.slider-dots');
    this.playBtn = this.container.querySelector('.play-btn');

    this.images.forEach(src => {
      const img = document.createElement('img');
      img.src = src;
      this.track.appendChild(img);
    });

    if (this.settings.showDots) {
      this.createDots();
    }
  }

  createDots() {
    this.dots = [];
    this.images.forEach((_, index) => {
      const dot = document.createElement('div');
      dot.className = 'dot';
      dot.addEventListener('click', () => {
        this.currentIndex = index;
        this.updatePosition();
      });
      this.dotsContainer.appendChild(dot);
      this.dots.push(dot);
    });
    this.updateDots();
  }

  initEvents() {
    this.leftBtn.addEventListener('click', () => this.prev());
    this.rightBtn.addEventListener('click', () => this.next());

    this.playBtn.addEventListener('click', () => this.togglePlay());

    // Автопауза при наведении мыши
    this.container.addEventListener('mouseenter', () => this.pauseOnHover());
    this.container.addEventListener('mouseleave', () => this.resumeAfterHover());

    this.track.addEventListener('touchstart', e => this.onTouchStart(e), { passive: true });
    this.track.addEventListener('touchmove', e => this.onTouchMove(e), { passive: true });
    this.track.addEventListener('touchend', e => this.onTouchEnd(e));
  }

  prev() {
    this.currentIndex--;
    if (this.currentIndex < 0) this.currentIndex = this.images.length - 1;
    this.updatePosition();
  }

  next() {
    this.currentIndex++;
    if (this.currentIndex >= this.images.length) this.currentIndex = 0;
    this.updatePosition();
  }

  updatePosition() {
    this.track.style.transform = `translateX(${-this.currentIndex * this.settings.width}px)`;
    this.updateDots();
  }

  updateDots() {
    if (!this.dots) return;
    this.dots.forEach(dot => dot.classList.remove('active'));
    this.dots[this.currentIndex].classList.add('active');
  }

  startAutoplay() {
    if (!this.settings.autoplay || this.timer) return;
    this.timer = setInterval(() => this.next(), this.settings.delay);
    this.playBtn.classList.remove('play');
    this.playBtn.classList.add('pause');
  }

  stopAutoplay() {
    clearInterval(this.timer);
    this.timer = null;
    this.playBtn.classList.remove('pause');
    this.playBtn.classList.add('play');
  }

  togglePlay() {
    if (this.timer) {
      this.stopAutoplay();
    } else {
      this.startAutoplay();
    }
  }

  pauseOnHover() {
    // Только если сейчас играет
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  resumeAfterHover() {
    // Только если включено автопрогортание из настроек и кнопка Play активна
    if (this.settings.autoplay && this.playBtn.classList.contains('pause')) {
      this.startAutoplay();
    }
  }

  onTouchStart(e) {
    this.startX = e.touches[0].clientX;
    this.isDragging = true;
    if (this.timer) this.stopAutoplay();
  }

  onTouchMove(e) {
    if (!this.isDragging) return;
    const diff = e.touches[0].clientX - this.startX;
    this.track.style.transform = `translateX(${-this.currentIndex * this.settings.width + diff}px)`;
  }

  onTouchEnd(e) {
    if (!this.isDragging) return;
    const diff = e.changedTouches[0].clientX - this.startX;
    this.isDragging = false;

    if (Math.abs(diff) > 80) diff < 0 ? this.next() : this.prev();
    else this.updatePosition();
  }
}
