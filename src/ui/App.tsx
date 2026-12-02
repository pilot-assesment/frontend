import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { routeObjects } from './routes';
import { Providers } from './Providers';
const router = createBrowserRouter(routeObjects);
export default function App() { return <Providers><RouterProvider router={router}/></Providers>; }
