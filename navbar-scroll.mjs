export function syncNavbarOnScroll({ navbar, windowRef, threshold = 60 }) {
  if (!navbar || !windowRef) return null;

  const update = () => {
    navbar.classList.toggle('scrolled', windowRef.scrollY > threshold);
  };

  windowRef.addEventListener('scroll', update, { passive: true });
  // Browsers restore the scroll position on reload or back navigation
  // without firing a scroll event, so set the initial state right away.
  update();

  return update;
}
