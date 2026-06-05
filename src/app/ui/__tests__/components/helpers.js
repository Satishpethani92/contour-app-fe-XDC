import { fireEvent } from '@testing-library/react';

export function triggerAnimationEnd(node) {
  if (Array.isArray(node)) {
    node.forEach(el => {
      fireEvent.animationEnd(el.parentNode);
    });
  } else {
    fireEvent.animationEnd(node.parentNode);
  }

  jest.runAllTimers();
}
