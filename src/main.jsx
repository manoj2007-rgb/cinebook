// main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import SeatsPage from './SeatsPage';
import SnacksPage from './SnacksPage';
import PaymentPage from './PaymentPage';
import ConfirmPage from './ConfirmPage';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/*" element={<App />} />
        <Route path="/seats"              element={<SeatsPage />} />
        <Route path="/snacks"             element={<SnacksPage />} />
        <Route path="/payment"            element={<PaymentPage />} />
        <Route path="/confirm/:bookingId" element={<ConfirmPage />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);