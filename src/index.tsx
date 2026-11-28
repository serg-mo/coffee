import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import RoastLabel from './components/RoastLabel';
import RoastShape from './types/RoastShape';
import Roaster from './components/Roaster';

import './index.css';

const RouteComponent = () => {
  const [, route, id] = window.location.pathname.split('/');

  switch (route) {
    case 'label':
      return <RoastLabel id={id} />;

    case 'roaster':
      return <Roaster id={id} />;

    default:
      return <App />;
  }
};

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <RouteComponent />
  </React.StrictMode>,
);
