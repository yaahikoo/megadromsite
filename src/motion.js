import gsap from "gsap";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const motionQuery = "(prefers-reduced-motion: no-preference)";
const timing = { duration: 0.78, ease: "power2.out", clearProps: "transform,opacity" };

export function intro() {
  gsap.matchMedia().add(motionQuery, () => {
    gsap.timeline({ defaults: timing })
      .from(".pin-content", { y: 14, scale: 0.82, opacity: 0, stagger: 0.085 }, 0)
      .from(".pin-label", { y: 6, opacity: 0, stagger: 0.085 }, 0.15)
      .from(".map-controls", { x: 10, opacity: 0 }, 0.18);
  });
}

export function animatePanel(panel) {
  const scroller = panel.querySelector(".details-scroll");
  const media = gsap.matchMedia();
  media.add(motionQuery, () => {
    const timeline = gsap.timeline({ defaults: timing })
      .from(".hero-image", { scale: 1.08, duration: 1.25 }, 0)
      .from(".hero-copy > *", { y: 14, opacity: 0, stagger: 0.08 }, 0.12)
      .from(".club-stats > div", { y: 10, opacity: 0, stagger: 0.07 }, 0.22);
    const reveals = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const tween = gsap.from(target, { ...timing, y: 16, opacity: 0,
          delay: timeline.time() < 0.3 ? 0.24 : 0 });
        reveals.add(tween);
      }
    }, { root: scroller, threshold: 0.06 });
    scroller.querySelectorAll(".zone-card, .club-gallery button, .contacts-section, .section-heading")
      .forEach(element => observer.observe(element));
    return () => {
      observer.disconnect();
      reveals.forEach(tween => tween.revert());
    };
  }, panel);
  media.add(motionQuery + " and (hover: hover) and (pointer: fine)", () => {
    const lenis = new Lenis({
      wrapper: scroller, content: scroller.firstElementChild, lerp: 0.115,
      smoothWheel: true, syncTouch: false, overscroll: false,
    });
    const tick = seconds => lenis.raf(seconds * 1000);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  });
  panel.addEventListener("close", () => media.revert(), { once: true });
}

export function changePhoto(view, photo, direction) {
  const previous = view.lastElementChild;
  const image = new Image();
  image.alt = photo.alt;
  image.src = photo.src;
  if (direction) image.style.opacity = "0";
  view.replaceChildren(previous, image);
  if (!direction || !window.matchMedia(motionQuery).matches) {
    previous.remove();
    return;
  }
  image.decode().catch(() => {}).then(() => {
    if (image !== view.lastElementChild) return;
    gsap.killTweensOf(previous);
    gsap.to(previous, { opacity: 0, duration: 0.44, onComplete: () => previous.remove() });
    gsap.fromTo(image, { x: direction * 16, opacity: 0 }, { ...timing, x: 0, opacity: 1, duration: 0.56 });
  });
}
