import { Outlet } from 'react-router';
import Navbar from './components/layout/Navbar';

export default function Layout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <div>
        <h2>Footer</h2>
      </div>
    </>
  );
}
