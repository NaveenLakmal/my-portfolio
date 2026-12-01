import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface UseEducationTimelineOptions {
  sectionRef: RefObject<HTMLElement | null>;
  timelineRef: RefObject<HTMLDivElement | null>;
  lineFillRef: RefObject<HTMLDivElement | null>;
}

/**
 * Drives the Education vertical timeline with GSAP ScrollTrigger:
 * - Scrubs the vertical connecting line progressively as the user scrolls through the section.
 * - Reveals each timeline marker, card, and internal detail group once on viewport entry
 *   (no repeated re-triggering when scrolling back up and down).
 * - Adapts slide direction for desktop alternating layout vs. mobile single-column layout.
 * - Respects prefers-reduced-motion automatically via gsap.matchMedia().
 */
export function useEducationTimeline({
  sectionRef,
  timelineRef,
  lineFillRef,
}: UseEducationTimelineOptions) {
  useGSAP(
    () => {
      const timelineContainer = timelineRef.current;
      const lineFill = lineFillRef.current;
      if (!timelineContainer) return undefined;

      const items = gsap.utils.toArray<HTMLElement>(
        '[data-edu-item]',
        timelineContainer,
      );
      if (items.length === 0) return undefined;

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

          // Progressive neon-lime timeline spine linked smoothly to scroll progress
          if (lineFill) {
            gsap.fromTo(
              lineFill,
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: timelineContainer,
                  start: 'top 76%',
                  end: 'bottom 70%',
                  scrub: 0.55,
                  invalidateOnRefresh: true,
                },
              },
            );
          }

          // Synchronized one-time reveal per milestone (marker + card + staggered inner details)
          items.forEach((item, index) => {
            const marker = item.querySelector<HTMLElement>('[data-edu-marker]');
            const card = item.querySelector<HTMLElement>('[data-edu-card]');
            const meta = item.querySelector<HTMLElement>('[data-edu-meta]');
            const details = item.querySelectorAll<HTMLElement>('[data-edu-stagger]');

            const isEven = index % 2 === 0;
            const cardOffsetX = desktop ? (isEven ? -34 : 34) : 0;
            const metaOffsetX = desktop ? (isEven ? 24 : -24) : 0;

            const itemTl = gsap.timeline({
              scrollTrigger: {
                trigger: item,
                start: 'top 84%',
                once: true,
              },
            });

            if (marker) {
              itemTl.fromTo(
                marker,
                { scale: 0.65, opacity: 0 },
                {
                  scale: 1,
                  opacity: 1,
                  duration: 0.48,
                  ease: 'power3.out',
                },
                0,
              );
            }

            if (card) {
              itemTl.fromTo(
                card,
                {
                  x: cardOffsetX,
                  y: desktop ? 14 : 24,
                  opacity: 0,
                },
                {
                  x: 0,
                  y: 0,
                  opacity: 1,
                  duration: 0.68,
                  ease: 'power3.out',
                },
                0.06,
              );
            }

            if (meta && desktop) {
              itemTl.fromTo(
                meta,
                { x: metaOffsetX, opacity: 0 },
                {
                  x: 0,
                  opacity: 1,
                  duration: 0.55,
                  ease: 'power3.out',
                },
                0.1,
              );
            }

            if (details.length > 0) {
              itemTl.fromTo(
                details,
                { y: 10, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.42,
                  stagger: 0.065,
                  ease: 'power2.out',
                },
                0.22,
              );
            }
          });

          return undefined;
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );
}
