import React from 'react';
import { createRoot } from 'react-dom/client';
import ImageUpload from './ImageUpload.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ImageUpload />
  </React.StrictMode>,
);
