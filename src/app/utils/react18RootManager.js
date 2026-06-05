import { createRoot } from 'react-dom/client';

/**
 * React 18 Root Manager for Imperative Rendering
 *
 * This utility manages React 18 roots for imperative rendering scenarios
 * (modals, overlays, etc.) where we need to render components outside
 * the normal React component tree.
 *
 * Usage:
 * const root = getRootForContainer(container);
 * root.render(<MyComponent />);
 * // Later...
 * unmountRoot(container);
 */

// Store roots in a WeakMap to avoid memory leaks
const rootMap = new WeakMap();

/**
 * Get or create a React 18 root for a container element
 * @param {HTMLElement} container - The DOM element to render into
 * @returns {import('react-dom/client').Root} - The React 18 root
 */
export function getRootForContainer(container) {
  if (!container) {
    throw new Error('Container element is required');
  }

  // Return existing root if available
  let root = rootMap.get(container);

  if (!root) {
    // Create new root and store it
    root = createRoot(container);
    rootMap.set(container, root);
  }

  return root;
}

/**
 * Unmount and clean up a root for a container
 * @param {HTMLElement} container - The DOM element with a root
 */
export function unmountRoot(container) {
  if (!container) {
    return;
  }

  const root = rootMap.get(container);

  if (root) {
    root.unmount();
    rootMap.delete(container);
  }
}

/**
 * Render a React element into a container using React 18 API
 * @param {React.ReactElement} element - The React element to render
 * @param {HTMLElement} container - The DOM element to render into
 */
export function renderIntoContainer(element, container) {
  const root = getRootForContainer(container);
  root.render(element);
}
