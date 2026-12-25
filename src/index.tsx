import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import GlobalStyle from './styles/GlobalStyle';

const container = document.getElementById('root');
if (!container) throw new Error('Portfolio root element is missing');
document.documentElement.classList.add('js');
const root = ReactDOM.createRoot(container);
root.render(
  <React.StrictMode>
    <GlobalStyle />
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
