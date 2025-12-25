/**
 * Quill Image Resize Module (TypeScript version)
 * Based on the working quill-editor-tnbt implementation
 * Allows users to resize <img> elements in Quill editor
 */

import Quill from 'quill';

// Simple deep merge function (replaces lodash defaultsDeep)
function defaultsDeep(target: any, ...sources: any[]): any {
  if (!target) target = {};
  sources.forEach((source) => {
    if (source && typeof source === 'object') {
      Object.keys(source).forEach((key) => {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
          if (!target[key] || typeof target[key] !== 'object' || Array.isArray(target[key])) {
            target[key] = {};
          }
          target[key] = defaultsDeep(target[key], source[key]);
        } else if (target[key] === undefined) {
          target[key] = source[key];
        }
      });
    }
  });
  return target;
}

interface ImageResizeOptions {
  modules?: string[];
  overlayStyles?: React.CSSProperties;
  handleStyles?: React.CSSProperties;
  displayStyles?: React.CSSProperties;
  toolbarStyles?: React.CSSProperties;
  toolbarButtonStyles?: React.CSSProperties;
  toolbarButtonSvgStyles?: React.CSSProperties;
}

const DefaultOptions: ImageResizeOptions = {
  modules: ['DisplaySize', 'Toolbar', 'Resize'],
  overlayStyles: {
    position: 'absolute',
    boxSizing: 'border-box',
    border: '1px dashed #444',
  } as React.CSSProperties,
  handleStyles: {
    position: 'absolute',
    height: '12px',
    width: '12px',
    backgroundColor: 'white',
    border: '1px solid #777',
    boxSizing: 'border-box',
    opacity: '0.80',
  } as React.CSSProperties,
  displayStyles: {
    position: 'absolute',
    font: '12px/1.0 Arial, Helvetica, sans-serif',
    padding: '4px 8px',
    textAlign: 'center',
    backgroundColor: 'white',
    color: '#333',
    border: '1px solid #777',
    boxSizing: 'border-box',
    opacity: '0.80',
    cursor: 'default',
  } as React.CSSProperties,
  toolbarStyles: {
    position: 'absolute',
    top: '-12px',
    right: '0',
    left: '0',
    height: '0',
    minWidth: '100px',
    font: '12px/1.0 Arial, Helvetica, sans-serif',
    textAlign: 'center',
    color: '#333',
    boxSizing: 'border-box',
    cursor: 'default',
  } as React.CSSProperties,
  toolbarButtonStyles: {
    display: 'inline-block',
    width: '24px',
    height: '24px',
    background: 'white',
    border: '1px solid #999',
    verticalAlign: 'middle',
  } as React.CSSProperties,
  toolbarButtonSvgStyles: {
    fill: '#444',
    stroke: '#444',
    strokeWidth: '2',
  } as React.CSSProperties,
};

// Base Module class
class BaseModule {
  overlay: HTMLElement;
  img: HTMLImageElement;
  options: ImageResizeOptions;
  requestUpdate: () => void;

  constructor(resizer: ImageResize) {
    if (!resizer.overlay || !resizer.img) {
      throw new Error('ImageResize overlay and img must be initialized before creating modules');
    }
    this.overlay = resizer.overlay;
    this.img = resizer.img;
    this.options = resizer.options;
    this.requestUpdate = resizer.onUpdate;
  }

  onCreate = () => {};
  onDestroy = () => {};
  onUpdate = () => {};
}

// Resize Module
class Resize extends BaseModule {
  boxes: HTMLElement[] = [];
  dragBox: HTMLElement | null = null;
  dragStartX = 0;
  preDragWidth = 0;

  onCreate = () => {
    this.boxes = [];
    // Add 4 resize handles
    this.addBox('nwse-resize'); // top left
    this.addBox('nesw-resize'); // top right
    this.addBox('nwse-resize'); // bottom right
    this.addBox('nesw-resize'); // bottom left
    this.positionBoxes();
  };

  onDestroy = () => {
    this.setCursor('');
  };

  positionBoxes = () => {
    const handleXOffset = `${-parseFloat((this.options.handleStyles?.width as string) || '12') / 2}px`;
    const handleYOffset = `${-parseFloat((this.options.handleStyles?.height as string) || '12') / 2}px`;

    [
      { left: handleXOffset, top: handleYOffset },        // top left
      { right: handleXOffset, top: handleYOffset },       // top right
      { right: handleXOffset, bottom: handleYOffset },    // bottom right
      { left: handleXOffset, bottom: handleYOffset },     // bottom left
    ].forEach((pos, idx) => {
      Object.assign(this.boxes[idx].style, pos);
    });
  };

  addBox = (cursor: string) => {
    const box = document.createElement('div');
    Object.assign(box.style, this.options.handleStyles);
    box.style.cursor = cursor;
    box.style.width = `${this.options.handleStyles?.width || '12px'}`;
    box.style.height = `${this.options.handleStyles?.height || '12px'}`;

    box.addEventListener('mousedown', this.handleMousedown, false);
    this.overlay.appendChild(box);
    this.boxes.push(box);
  };

  handleMousedown = (evt: MouseEvent) => {
    this.dragBox = evt.target as HTMLElement;
    this.dragStartX = evt.clientX;
    this.preDragWidth = this.img.width || this.img.naturalWidth;
    this.setCursor(this.dragBox.style.cursor);
    document.addEventListener('mousemove', this.handleDrag, false);
    document.addEventListener('mouseup', this.handleMouseup, false);
  };

  handleMouseup = () => {
    this.setCursor('');
    document.removeEventListener('mousemove', this.handleDrag);
    document.removeEventListener('mouseup', this.handleMouseup);
  };

  handleDrag = (evt: MouseEvent) => {
    if (!this.img) return;

    this.img.style.marginLeft = '0';
    this.img.style.marginRight = '0';

    const deltaX = evt.clientX - this.dragStartX;

    if (this.dragBox === this.boxes[0] || this.dragBox === this.boxes[3]) {
      // left-side resize handler
      this.img.width = Math.round(this.preDragWidth - deltaX);
    } else {
      // right-side resize handler
      this.img.width = Math.round(this.preDragWidth + deltaX);
    }

    this.requestUpdate();
  };

  setCursor = (value: string) => {
    [document.body, this.img].forEach((el) => {
      (el as HTMLElement).style.cursor = value;
    });
  };
}

// DisplaySize Module
class DisplaySize extends BaseModule {
  display: HTMLElement | null = null;

  onCreate = () => {
    this.display = document.createElement('div');
    Object.assign(this.display.style, this.options.displayStyles);
    this.overlay.appendChild(this.display);
  };

  onDestroy = () => {};

  onUpdate = () => {
    if (!this.display || !this.img) return;

    const size = this.getCurrentSize();
    this.display.innerHTML = `${size[0]} &times; ${size[1]}`;

    if (size[0] > 120 && size[1] > 30) {
      Object.assign(this.display.style, {
        right: '4px',
        bottom: '4px',
        left: 'auto',
      });
    } else if (this.img.style.float === 'right') {
      const dispRect = this.display.getBoundingClientRect();
      Object.assign(this.display.style, {
        right: 'auto',
        bottom: `-${dispRect.height + 4}px`,
        left: `-${dispRect.width + 4}px`,
      });
    } else {
      const dispRect = this.display.getBoundingClientRect();
      Object.assign(this.display.style, {
        right: `-${dispRect.width + 4}px`,
        bottom: `-${dispRect.height + 4}px`,
        left: 'auto',
      });
    }
  };

  getCurrentSize = (): [number, number] => [
    this.img.width,
    Math.round((this.img.width / this.img.naturalWidth) * this.img.naturalHeight),
  ];
}

// Toolbar Module (simplified - can be enhanced later)
class Toolbar extends BaseModule {
  toolbar: HTMLElement | null = null;

  onCreate = () => {
    this.toolbar = document.createElement('div');
    Object.assign(this.toolbar.style, this.options.toolbarStyles);
    this.overlay.appendChild(this.toolbar);
  };

  onDestroy = () => {};
  onUpdate = () => {};
}

const knownModules: { [key: string]: typeof BaseModule } = {
  DisplaySize,
  Toolbar,
  Resize,
};

/**
 * Main ImageResize Module Class
 */
export default class ImageResize {
  quill: Quill;
  options: ImageResizeOptions;
  img: HTMLImageElement | undefined;
  overlay: HTMLElement | undefined;
  moduleClasses: string[];
  modules: BaseModule[] = [];

  constructor(quill: Quill, options: ImageResizeOptions = {}) {
    this.quill = quill;
    this.options = defaultsDeep({}, options, DefaultOptions) as ImageResizeOptions;
    this.moduleClasses = this.options.modules || ['DisplaySize', 'Toolbar', 'Resize'];

    // Disable native image resizing on firefox
    document.execCommand('enableObjectResizing', false, 'false');

    // Respond to clicks inside the editor
    this.quill.root.addEventListener('click', this.handleClick, false);

    // Ensure parent has relative positioning
    const parent = this.quill.root.parentNode as HTMLElement;
    if (parent) {
      parent.style.position = parent.style.position || 'relative';
    }
  }

  handleClick = (evt: MouseEvent) => {
    const target = evt.target as HTMLElement;
    if (target && target.tagName && target.tagName.toUpperCase() === 'IMG') {
      if (this.img === target) {
        return; // Already focused on this image
      }
      if (this.img) {
        this.hide(); // Hide previous image
      }
      this.show(target as HTMLImageElement);
    } else if (this.img) {
      this.hide(); // Clicked outside image
    }
  };

  show = (img: HTMLImageElement) => {
    this.img = img;
    this.showOverlay();
    this.initializeModules();
  };

  showOverlay = () => {
    if (this.overlay) {
      this.hideOverlay();
    }

    // Clear selection to prevent range errors
    try {
      this.quill.setSelection(null);
    } catch (e) {
      // Ignore selection errors
    }

    // Prevent spurious text selection
    this.setUserSelect('none');

    // Listen for image deletion or movement
    document.addEventListener('keyup', this.checkImage, true);
    this.quill.root.addEventListener('input', this.checkImage, true);

    // Create and add the overlay
    this.overlay = document.createElement('div');
    Object.assign(this.overlay.style, this.options.overlayStyles);

    const parent = this.quill.root.parentNode;
    if (parent) {
      parent.appendChild(this.overlay);
    }

    this.repositionElements();
  };

  hideOverlay = () => {
    if (!this.overlay) return;

    const parent = this.quill.root.parentNode;
    if (parent && this.overlay.parentNode === parent) {
      parent.removeChild(this.overlay);
    }
    this.overlay = undefined;

    document.removeEventListener('keyup', this.checkImage);
    this.quill.root.removeEventListener('input', this.checkImage);
    this.setUserSelect('');
  };

  repositionElements = () => {
    if (!this.overlay || !this.img) return;

    const parent = this.quill.root.parentNode as HTMLElement;
    if (!parent) return;

    const imgRect = this.img.getBoundingClientRect();
    const containerRect = parent.getBoundingClientRect();

    Object.assign(this.overlay.style, {
      left: `${imgRect.left - containerRect.left - 1 + parent.scrollLeft}px`,
      top: `${imgRect.top - containerRect.top + parent.scrollTop}px`,
      width: `${imgRect.width}px`,
      height: `${imgRect.height}px`,
    });
  };

  hide = () => {
    this.hideOverlay();
    this.removeModules();
    this.img = undefined;
  };

  setUserSelect = (value: string) => {
    ['userSelect', 'mozUserSelect', 'webkitUserSelect', 'msUserSelect'].forEach((prop) => {
      (this.quill.root.style as any)[prop] = value;
      (document.documentElement.style as any)[prop] = value;
    });
  };

  checkImage = (evt: KeyboardEvent | Event) => {
    if (this.img) {
      const keyEvent = evt as KeyboardEvent;
      if (keyEvent.keyCode === 46 || keyEvent.keyCode === 8) {
        // Delete or Backspace - use the same approach as the original JS version
        try {
          const blot = Quill.find(this.img) as any;
          if (blot && typeof blot.deleteAt === 'function') {
            blot.deleteAt(0);
          }
        } catch (e) {
          // Ignore errors - image deletion is optional
        }
      }
      this.hide();
    }
  };

  initializeModules = () => {
    this.removeModules();

    this.modules = this.moduleClasses.map((moduleName) => {
      const ModuleClass = knownModules[moduleName];
      if (ModuleClass) {
        return new ModuleClass(this);
      }
      return null;
    }).filter((m): m is BaseModule => m !== null);

    this.modules.forEach((module) => {
      module.onCreate();
    });

    this.onUpdate();
  };

  onUpdate = () => {
    this.repositionElements();
    this.modules.forEach((module) => {
      module.onUpdate();
    });
  };

  removeModules = () => {
    this.modules.forEach((module) => {
      module.onDestroy();
    });
    this.modules = [];
  };
}

// Register the module
Quill.register('modules/imageResize', ImageResize);

export { ImageResize };
