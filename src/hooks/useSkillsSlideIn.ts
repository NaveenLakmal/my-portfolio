import { useLayoutEffect, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const NAVBAR_HEIGHT = 72;
const STAGE_VERTICAL_PADDING = 48;
const CARD_SELECTOR = '[data-slide-card]';

interface UseSkillsSlideInOptions {
  sectionRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  glowRef: RefObject<HTMLDivElement | null>;
}

/**
 * Recreates the pinned "services" reveal from the reference recording:
 * the left column stays fixed while each card on the right slides in
 * horizontally (clipped at the column edge) and brightens, one after the other,
 * as the user scrolls vertically. A lime glow grows from the bottom, and when
 * the last card has landed the pin releases and normal scrolling resumes.
 *
 * - Desktop (>= 1024px) with enough viewport height: pinned, scrubbed sequence.
 * - Desktop that is too short, tablet, mobile: each card slides in as it
 *   scrolls into view (no pin, so nothing is ever cut off).
 * - prefers-reduced-motion: no animation at all.
 */
export function useSkillsSlideIn({
  sectionRef,
  contentRef,
  glowRef,
}: UseSkillsSlideInOptions) {
  const [canPin, setCanPin] = useState(true);

  // Only pin when the whole stage genuinely fits below the sticky navbar.
  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return undefined;

    const check = () => {
      const available =
        window.innerHeight - NAVBAR_HEIGHT - STAGE_VERTICAL_PADDING;
      setCanPin(content.offsetHeight <= available);
    };

    check();
    const observer = new ResizeObserver(check);
    observer.observe(content);
    window.addEventListener('resize', check);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', check);
    };
  }, [contentRef]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return undefined;

      const cards = gsap.utils.toArray<HTMLElement>(CARD_SELECTOR, section);
      if (cards.length === 0) return undefined;

      const glow = glowRef.current;
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop:
            '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
          compact:
            '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const { desktop } = context.conditions as { desktop: boolean };

          if (desktop && canPin) {
            const stagger = 0.8;
            const cardDuration = 1.2;
            const sequenceLength = (cards.length - 1) * stagger + cardDuration;

            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: `top ${NAVBAR_HEIGHT}px`,
                end: () => `+=${Math.round(window.innerHeight * 0.5 * cards.length)}`,
                pin: true,
                scrub: 0.8,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });

            cards.forEach((card, index) => {
              timeline.fromTo(
                card,
                { xPercent: 110, opacity: 0.2 },
                {
                  xPercent: 0,
                  opacity: 1,
                  duration: cardDuration,
                  ease: 'power2.out',
                },
                index * stagger,
              );
            });

            if (glow) {
              timeline.fromTo(
                glow,
                { opacity: 0 },
                { opacity: 1, duration: sequenceLength, ease: 'none' },
                0,
              );
            }

            // Short hold so the last card rests before the pin releases.
            timeline.to({}, { duration: 0.4 });
            return undefined;
          }

          // Unpinned: each card slides in from the right as it enters the viewport.
          cards.forEach((card) => {
            gsap.fromTo(
              card,
              { xPercent: 70, opacity: 0.2 },
              {
                xPercent: 0,
                opacity: 1,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 94%',
                  end: 'top 62%',
                  scrub: 0.6,
                },
              },
            );
          });

          if (glow) {
            gsap.fromTo(
              glow,
              { opacity: 0 },
              {
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: section,
                  start: 'top 60%',
                  end: 'bottom bottom',
                  scrub: 0.6,
                },
              },
            );
          }

          return undefined;
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [canPin], revertOnUpdate: true },
  );

  return { canPin };
}
