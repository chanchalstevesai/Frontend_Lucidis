import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';


export default function MainLayout() {
  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Left Sidebar - fixed */}
      <Sidebar />

      {/* Right side main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}