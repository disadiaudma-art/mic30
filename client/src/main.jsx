import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import '@fontsource/anek-malayalam/400.css';
import '@fontsource/anek-malayalam/600.css';
import '@fontsource/anek-malayalam/800.css';
import App from './App.jsx';
import Admin from './Admin.jsx';
import './styles.css';

const isAdmin = location.pathname.startsWith('/admin');

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user">{isAdmin ? <Admin /> : <App />}</MotionConfig>,
);
