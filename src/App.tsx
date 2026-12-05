import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import Roaster from './components/Roaster';
import Label from './components/Label';

export default function App() {
  return (
    <div className="flex flex-col p-2 gap-2 mx-auto w-full lg:w-4xl max-w-4xl text-gray-600">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/roaster/:name" element={<Roaster />} />
        <Route path="/label/:name" element={<Label />} />
      </Routes>
    </div>
  );
}
