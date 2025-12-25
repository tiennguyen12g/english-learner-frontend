/**
 * React 19 Compatibility Polyfill for react-quill
 * 
 * React 19 removed ReactDOM.findDOMNode, which react-quill still uses.
 * This polyfill provides a compatibility layer.
 * 
 * Import this file at the top of main.tsx BEFORE other imports.
 */

import ReactDOM from 'react-dom';

// Only add polyfill if findDOMNode is missing (React 19+)
if (!(ReactDOM as any).findDOMNode) {
  (ReactDOM as any).findDOMNode = function(componentOrElement: any): Element | Text | null {
    if (!componentOrElement) return null;
    
    // If it's already a DOM element, return it
    if (componentOrElement.nodeType === 1 || componentOrElement.nodeType === 3) {
      return componentOrElement;
    }
    
    // Try to get from ref (React 19+ pattern)
    if (componentOrElement.current) {
      return componentOrElement.current;
    }
    
    // Try to get from stateNode (React internal)
    if (componentOrElement.stateNode) {
      return componentOrElement.stateNode;
    }
    
    // Try to get from _reactInternalFiber (React 18+)
    if (componentOrElement._reactInternalFiber) {
      let fiber = componentOrElement._reactInternalFiber;
      while (fiber) {
        if (fiber.stateNode && (fiber.stateNode.nodeType === 1 || fiber.stateNode.nodeType === 3)) {
          return fiber.stateNode;
        }
        fiber = fiber.return;
      }
    }
    
    // Try to get from _reactInternalInstance (React 16-17)
    if (componentOrElement._reactInternalInstance) {
      let instance = componentOrElement._reactInternalInstance;
      while (instance) {
        if (instance._hostNode) {
          return instance._hostNode;
        }
        instance = instance._return;
      }
    }
    
    return null;
  };
  
  console.log('✅ React 19 findDOMNode polyfill loaded');
}

