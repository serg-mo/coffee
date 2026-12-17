import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Beans from './components/Beans';
import Roaster from './components/Roaster';
import { BeanProvider } from './contexts/BeanContext';

export default function App() {
  return (
    <div className="mx-auto p-2 print:h-[6in] print:w-[4in] print:overflow-hidden lg:w-4xl max-w-4xl text-gray-600 [font-size:clamp(9px,2vw,14px)]">
      <Routes>
        <Route
          path="/"
          element={
            <BeanProvider>
              <Beans />
            </BeanProvider>
          }
        />
        <Route path="/roaster/:sku" element={<Roaster />} />
      </Routes>
    </div>
  );
}
