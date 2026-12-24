import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Beans from './components/Beans';
import Roaster from './components/Roaster';
import { BeanProvider } from './contexts/BeanContext';
import PrintToggle from './components/PrintToggle';
import { RoasterProfilesProvider } from './contexts/RoasterProfilesContext';

export default function App() {
  const [isPrint, setIsPrint] = useState(false);

  const className = `relative mx-auto text-gray-600 [font-size:clamp(9px,2vw,14px)]`;

  return (
    <div className={className}>
      <PrintToggle isPrint={isPrint} setIsPrint={setIsPrint} />

      <Routes>
        <Route
          path="/"
          element={
            <BeanProvider>
              <Beans isPrint={isPrint} />
            </BeanProvider>
          }
        />
        <Route
          path="/roaster/:sku?"
          element={
            <RoasterProfilesProvider>
              <Roaster isPrint={isPrint} />
            </RoasterProfilesProvider>
          }
        />
      </Routes>
    </div>
  );
}
