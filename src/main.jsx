import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './app/App.jsx';

// [Topic 1] React takes over this ONE <div id="root"> and renders the entire app into it.
// StrictMode (development only) double-invokes renders/effects to reveal impure code and
// missing effect cleanups.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
