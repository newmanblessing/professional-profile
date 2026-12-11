document.getElementById('year').textContent = new Date().getFullYear();

const navLinks = document.querySelectorAll('nav.sticky a');
const sections = [...document.querySelectorAll('main section')];
const sectionNav = document.querySelector('nav.sticky');

const updateSectionNavHeight = () => {
  if (sectionNav) {
    document.documentElement.style.setProperty('--sticky-nav-height', `${sectionNav.offsetHeight}px`);
  }
};

updateSectionNavHeight();
window.addEventListener('resize', updateSectionNavHeight);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((l) => l.classList.toggle('active',
        l.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

sections.forEach((s) => observer.observe(s));

document.querySelectorAll('nav.sticky a').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const offset = sectionNav ? sectionNav.offsetHeight : 70;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

const momentsGallery = document.querySelector('.moments-gallery');
const momentSlides = momentsGallery ? [...momentsGallery.querySelectorAll('.moment-slide')] : [];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

momentSlides.forEach((slide) => {
  const overlay = document.createElement('span');
  overlay.className = 'moment-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.textContent = slide.querySelector('img').alt;
  slide.append(overlay);
});

if (momentsGallery && momentSlides.length > 1 && !prefersReducedMotion) {
  const clonedSlides = momentSlides.map((slide) => {
    const clone = slide.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    momentsGallery.append(clone);
    return clone;
  });
  const allSlides = [...momentSlides, ...clonedSlides];
  const getCurrentSlideIndex = () => {
    const galleryLeft = momentsGallery.getBoundingClientRect().left;
    return allSlides.reduce((closestIndex, slide, index) => {
      const currentDistance = Math.abs(slide.getBoundingClientRect().left - galleryLeft);
      const closestDistance = Math.abs(allSlides[closestIndex].getBoundingClientRect().left - galleryLeft);
      return currentDistance < closestDistance ? index : closestIndex;
    }, 0);
  };

  window.setInterval(() => {
    if (document.hidden || momentsGallery.matches(':hover') || momentsGallery.contains(document.activeElement)) return;

    const currentIndex = getCurrentSlideIndex();
    if (currentIndex >= momentSlides.length) {
      momentsGallery.scrollLeft -= clonedSlides[0].getBoundingClientRect().left - momentSlides[0].getBoundingClientRect().left;
      return;
    }

    const nextIndex = currentIndex + 1;
    const nextSlide = allSlides[nextIndex];
    const galleryLeft = momentsGallery.getBoundingClientRect().left;
    const left = momentsGallery.scrollLeft + nextSlide.getBoundingClientRect().left - galleryLeft;

    momentsGallery.scrollTo({ left, behavior: 'smooth' });

    if (nextIndex === momentSlides.length) {
      window.setTimeout(() => {
        if (getCurrentSlideIndex() >= momentSlides.length) {
          momentsGallery.scrollLeft -= clonedSlides[0].getBoundingClientRect().left - momentSlides[0].getBoundingClientRect().left;
        }
      }, 700);
    }
  }, 4000);
}