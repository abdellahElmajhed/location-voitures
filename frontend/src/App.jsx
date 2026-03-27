import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Cars from './pages/Cars';
import CarDetails from './pages/CarDetails';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Dashboard from './pages/admin/Dashboard';
import AddCar from './pages/admin/AddCar';
import EditCar from './pages/admin/EditCar';
import AdminCars from './pages/admin/AdminCars';
import Stats from './pages/admin/Stats';
import Admins from './pages/admin/Admins';
import Notifications from './pages/admin/Notifications';
import AdminSidebar from './components/AdminSidebar';

function PublicLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-100 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="animate-fade-in">{children}</div>
      </main>
      <Footer />
    </div>
  );
}

function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col lg:flex-row">
        <AdminSidebar />
        <main className="min-h-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div className="animate-fade-in">{children}</div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/cars" element={<PublicLayout><Cars /></PublicLayout>} />
      <Route path="/cars/:id" element={<PublicLayout><CarDetails /></PublicLayout>} />
      <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
      <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
      <Route path="/login" element={<PublicLayout><Login /></PublicLayout>} />
      <Route path="/signup" element={<PublicLayout><SignUp /></PublicLayout>} />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute>
            <AdminLayout><Dashboard /></AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/cars"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminLayout><AdminCars /></AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/add-car"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminLayout><AddCar /></AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/edit-car/:id"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminLayout><EditCar /></AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/stats"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminLayout><Stats /></AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/admins"
        element={
          <ProtectedRoute roles={['super_admin']}>
            <AdminLayout><Admins /></AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminLayout><Notifications /></AdminLayout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
