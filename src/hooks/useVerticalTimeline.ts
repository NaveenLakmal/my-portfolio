import type { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface UseVerticalTimelineOptions {
  sectionRef: RefObject<HTMLElement | null>;
  timelineRef: RefObject<HTMLDivElement | null>;
  lineFillRef: RefObject<HTMLDivElement | null>;
  prefix?: string;
}

/**
 * Shared GSAP ScrollTrigger choreography for vertical timelines (Work Experience & Education):
 * - Scrubs the vertical connecting line progressively as the user scrolls through the section.
 * - Reveals each timeline marker, opposite-side date anchor, card, and internal detail group once
 *   on viewport entry (never re-triggering on scroll-up).
 * - Adapts slide direction for desktop alternating layout vs. mobile/tablet single-column layout.
 * - Respects prefers-reduced-motion automatically via gsap.matchMedia().
 */
export function useVerticalTimeline({
  sectionRef,
  timelineRef,
  lineFillRef,
  prefix = 'timeline',
}: UseVerticalTimelineOptions) {
  useGSAP(
    () => {
      const timelineContainer = timelineRef.current;
      const lineFill = lineFillRef.current;
      if (!timelineContainer) return undefined;

      const items = gsap.utils.toArray<HTMLElement>(
        `[data-${prefix}-item]`,
        timelineContainer,
      );
      if (items.length === 0) return undefined;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const isDesktop = () => window.innerWidth >= 1024;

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

        // Synchronized one-time reveal per milestone (marker + card + meta + staggered inner details)
        items.forEach((item, index) => {
          const marker = item.querySelector<HTMLElement>(
            `[data-${prefix}-marker]`,
          );
          const card = item.querySelector<HTMLElement>(
            `[data-${prefix}-card]`,
          );
          const meta = item.querySelector<HTMLElement>(
            `[data-${prefix}-meta]`,
          );
          const details = item.querySelectorAll<HTMLElement>(
            `[data-${prefix}-stagger]`,
          );

          const isEven = index % 2 === 0;
          const desktopNow = isDesktop();
          const cardOffsetX = desktopNow ? (isEven ? -34 : 34) : 0;
          const metaOffsetX = desktopNow ? (isEven ? 24 : -24) : 0;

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
                y: desktopNow ? 14 : 24,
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

          if (meta && desktopNow) {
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
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef },
  );
}
