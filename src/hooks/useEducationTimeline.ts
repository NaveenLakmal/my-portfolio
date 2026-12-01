import type { RefObject } from 'react';
import { useVerticalTimeline } from './useVerticalTimeline';

interface UseEducationTimelineOptions {
  sectionRef: RefObject<HTMLElement | null>;
  timelineRef: RefObject<HTMLDivElement | null>;
  lineFillRef: RefObject<HTMLDivElement | null>;
}

/**
 * Drives the Education vertical timeline using the shared GSAP ScrollTrigger hook.
 */
export function useEducationTimeline(options: UseEducationTimelineOptions) {
  useVerticalTimeline({ ...options, prefix: 'edu' });
}
