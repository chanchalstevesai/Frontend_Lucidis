// src/App.tsx
import { RouterProvider } from 'react-router-dom';
import { router } from './router';  // import the object

function App() {
  return <RouterProvider router={router} />;
}

export default App;