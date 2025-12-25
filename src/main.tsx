// @ts-ignore or // @ts-expect-error: 
// IMPORTANT: Import polyfill FIRST for React 19 compatibility

import './utils/react19-polyfill';
import { createRoot } from 'react-dom/client'
import './index.css'
import "@tnbt/react-favorit-style/styles.css";
import "@tnbt/quill-editor/styles"; // Import editor CSS
import App from './App.tsx'
import { BrowserRouter } from "react-router-dom";
createRoot(document.getElementById('root')!).render(
  <BrowserRouter basename="/english-learner/">
    <App />
  </BrowserRouter>,
)
