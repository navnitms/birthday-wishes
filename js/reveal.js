// Adds a class to each element the first time it scrolls into view.
export function observeReveal(elements, className, win = window) {
  const reduced = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  if (!win.IntersectionObserver || reduced) {
    elements.forEach((e) => e.classList.add(className));
    return () => {};
  }
  const io = new win.IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add(className);
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.2 },
  );
  elements.forEach((e) => io.observe(e));
  return () => io.disconnect();
}
