import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react';

const STAGGER_STEP_MS = 70;
const MAX_AUTO_STAGGER = 8;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * One shared IntersectionObserver for the whole app. Elements that become
 * visible in the same observer batch are staggered automatically (top→bottom,
 * left→right). Each element is unobserved immediately after it reveals, so it
 * never re-hides.
 */
const callbacks = new WeakMap();
let sharedObserver = null;

function getObserver() {
  if (sharedObserver) return sharedObserver;
  sharedObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort(
          (a, b) =>
            a.boundingClientRect.top - b.boundingClientRect.top ||
            a.boundingClientRect.left - b.boundingClientRect.left
        );

      visible.forEach((entry, index) => {
        const cb = callbacks.get(entry.target);
        sharedObserver.unobserve(entry.target);
        callbacks.delete(entry.target);
        cb?.(Math.min(index, MAX_AUTO_STAGGER) * STAGGER_STEP_MS);
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );
  return sharedObserver;
}

/**
 * Hook returning { ref, className, style } to spread on any element.
 * - `delay` (ms): explicit delay; when omitted, batch auto-stagger is used.
 * - `variant`: 'up' | 'scale'
 */
export function useReveal({ delay, variant = 'up', enabled = true } = {}) {
  const ref = useRef(null);
  const [state, setState] = useState(() => ({
    visible:
      !enabled ||
      typeof IntersectionObserver === 'undefined' ||
      prefersReducedMotion(),
    autoDelay: 0,
  }));

  useEffect(() => {
    const node = ref.current;
    if (state.visible || !node) return undefined;

    callbacks.set(node, (autoDelay) => setState({ visible: true, autoDelay }));
    const observer = getObserver();
    observer.observe(node);

    return () => {
      observer.unobserve(node);
      callbacks.delete(node);
    };
  }, [state.visible]);

  const animationClass = variant === 'scale' ? 'animate-reveal-scale' : 'animate-reveal-up';
  const effectiveDelay = delay ?? state.autoDelay;

  return {
    ref,
    className: state.visible
      ? enabled && !prefersReducedMotion()
        ? animationClass
        : ''
      : 'reveal-hidden',
    style: state.visible && effectiveDelay ? { animationDelay: `${effectiveDelay}ms` } : undefined,
  };
}

/**
 * Scroll-reveal wrapper.
 * <Reveal delay={100} variant="scale" as="section" className="...">...</Reveal>
 */
export function Reveal({
  as: Tag = 'div',
  delay,
  variant = 'up',
  className = '',
  style,
  children,
  ...rest
}) {
  const reveal = useReveal({ delay, variant });

  return (
    <Tag
      ref={reveal.ref}
      className={`${reveal.className} ${className}`.trim()}
      style={{ ...reveal.style, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Staggers each direct child with an index-based delay.
 * <StaggerGroup className="grid ..." step={80}><Card/><Card/></StaggerGroup>
 */
export function StaggerGroup({
  as: Tag = 'div',
  step = 80,
  baseDelay = 0,
  variant = 'up',
  className = '',
  children,
  ...rest
}) {
  const items = Children.toArray(children);

  return (
    <Tag className={className} {...rest}>
      {items.map((child, index) => (
        <Reveal
          key={isValidElement(child) && child.key != null ? child.key : index}
          delay={baseDelay + index * step}
          variant={variant}
        >
          {isValidElement(child) ? cloneElement(child) : child}
        </Reveal>
      ))}
    </Tag>
  );
}
