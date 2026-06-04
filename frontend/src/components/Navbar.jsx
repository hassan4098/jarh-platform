import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-emerald-800 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold">
            منصة الجرح والتعديل
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-emerald-200 transition">الرئيسية</Link>
            {user ? (
              <>
                <Link to="/add-book" className="hover:text-emerald-200 transition">إضافة كتاب</Link>
                <Link to="/dashboard" className="hover:text-emerald-200 transition">لوحة التحكم</Link>
                <button onClick={logout} className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm transition">
                  تسجيل خروج
                </button>
                <span className="text-sm text-emerald-200">{user.username}</span>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-emerald-200 transition">دخول</Link>
                <Link to="/register" className="bg-emerald-600 hover:bg-emerald-700 px-3 py-1 rounded text-sm transition">تسجيل</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
