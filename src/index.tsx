import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import RoastLabel from './components/RoastLabel';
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
    <div className="flex flex-col p-2 gap-2 mx-auto w-full lg:w-4xl max-w-4xl h-screen text-gray-600">
      <RouteComponent />
    </div>
  </React.StrictMode>,
);
