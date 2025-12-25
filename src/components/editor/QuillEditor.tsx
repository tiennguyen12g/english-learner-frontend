/**
 * Quill Editor Component
 * A React wrapper for Quill rich text editor
 */

import React, { useEffect, useRef, useImperativeHandle, forwardRef, useState } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import './QuillEditor.css';
import ImageResize from './ImageResizeModule'; // Import image resize module

export interface QuillEditorRef {
  getContent: () => string;
  setContent: (content: string) => void;
  getText: () => string;
  getHTML: () => string;
}

interface QuillEditorProps {
  value?: string;
  onChange?: (content: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  theme?: 'snow' | 'bubble';
  modules?: any;
  formats?: string[];
  className?: string;
}

const QuillEditor = forwardRef<QuillEditorRef, QuillEditorProps>(
  (
    {
      value = '',
      onChange,
      placeholder = 'Start writing...',
      readOnly = false,
      theme = 'snow',
      modules,
      formats,
      className = '',
    },
    ref
  ) => {
    const editorRef = useRef<HTMLDivElement>(null);
    const quillRef = useRef<Quill | null>(null);
    const [isReady, setIsReady] = useState(false);

    // Default modules configuration
    const defaultModules = {
      toolbar: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ script: 'sub' }, { script: 'super' }],
        [{ indent: '-1' }, { indent: '+1' }],
        [{ direction: 'rtl' }],
        [{ color: [] }, { background: [] }],
        [{ font: [] }],
        [{ align: [] }],
        ['link', 'image', 'video'],
        ['clean'],
      ],
      clipboard: {
        matchVisual: false,
      },
      imageResize: {
        modules: ['Resize', 'DisplaySize', 'Toolbar'],
      },
    };

    // Default formats
    const defaultFormats = [
      'header',
      'bold',
      'italic',
      'underline',
      'strike',
      'list',
      'script',
      'indent',
      'direction',
      'color',
      'background',
      'font',
      'align',
      'link',
      'image',
      'video',
    ];

    useEffect(() => {
      if (!editorRef.current) return;

      // Initialize Quill
      const quill = new Quill(editorRef.current, {
        theme: theme,
        modules: modules || defaultModules,
        formats: formats || defaultFormats,
        placeholder: placeholder,
        readOnly: readOnly,
      });

      quillRef.current = quill;
      setIsReady(true);

      // Custom image handler to fix range errors
      const toolbar = quill.getModule('toolbar') as any;
      if (toolbar && typeof toolbar.addHandler === 'function') {
        toolbar.addHandler('image', () => {
          const input = document.createElement('input');
          input.setAttribute('type', 'file');
          input.setAttribute('accept', 'image/*');
          input.click();

          input.onchange = () => {
            const file = input.files?.[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = (e) => {
                const imageUrl = e.target?.result as string;
                if (imageUrl) {
                  try {
                    // Get current selection - handle null/undefined safely
                    let index = 0;
                    try {
                      const range = quill.getSelection(true);
                      index = range ? range.index : quill.getLength();
                    } catch (err) {
                      // If getSelection fails, use length
                      index = quill.getLength();
                    }
                    
                    // Ensure index is valid
                    const length = quill.getLength();
                    if (index < 0 || index > length) {
                      index = length;
                    }
                    
                    // Insert image at current position
                    quill.insertEmbed(index, 'image', imageUrl, 'user');
                    
                    // Move cursor after image - with proper range validation
                    setTimeout(() => {
                      try {
                        const newLength = quill.getLength();
                        if (newLength > 0) {
                          // Set selection after image (index + 1, but ensure it's valid)
                          const safeIndex = Math.min(index + 1, newLength - 1);
                          if (safeIndex >= 0 && safeIndex < newLength) {
                            quill.setSelection(safeIndex, 0, 'silent');
                          } else {
                            // Fallback to end
                            quill.setSelection(newLength - 1, 0, 'silent');
                          }
                        }
                      } catch (err) {
                        // Silently ignore selection errors - image is already inserted
                        console.warn('Could not set selection after image insert:', err);
                      }
                    }, 10);
                  } catch (error) {
                    console.error('Error inserting image:', error);
                  }
                }
              };
              reader.readAsDataURL(file);
            }
          };
        });
      }

      // Set initial content
      if (value) {
        quill.root.innerHTML = value;
      }

      // Handle content changes
      quill.on('text-change', () => {
        const content = quill.root.innerHTML;
        onChange?.(content);
      });

      // ImageResize module is already registered and will handle image clicks automatically

      // Cleanup
      return () => {
        if (quill) {
          quill.off('text-change');
        }
      };
    }, [theme, placeholder, readOnly]);

    // Update content when value prop changes
    useEffect(() => {
      if (quillRef.current && value !== undefined) {
        const currentContent = quillRef.current.root.innerHTML;
        if (currentContent !== value) {
          quillRef.current.root.innerHTML = value;
        }
      }
    }, [value]);

    // Update readOnly state
    useEffect(() => {
      if (quillRef.current) {
        quillRef.current.enable(!readOnly);
      }
    }, [readOnly]);

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
      getContent: () => {
        return quillRef.current?.root.innerHTML || '';
      },
      setContent: (content: string) => {
        if (quillRef.current) {
          quillRef.current.root.innerHTML = content;
        }
      },
      getText: () => {
        return quillRef.current?.getText() || '';
      },
      getHTML: () => {
        return quillRef.current?.root.innerHTML || '';
      },
    }));

    return (
      <div className={`quill-editor-wrapper ${className}`}>
        <div ref={editorRef} className="quill-editor" />
      </div>
    );
  }
);

QuillEditor.displayName = 'QuillEditor';

export default QuillEditor;
