import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Dashboard() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);

  useEffect(() => {
    api.get('/books').then((res) => {
      setBooks(res.data.filter((b) => b.user_id === user.id));
    }).catch(console.error);
  }, [user]);

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الكتاب؟')) {
      try {
        await api.delete(`/books/${id}`);
        setBooks(books.filter((b) => b.id !== id));
      } catch (err) {
        alert('حدث خطأ أثناء الحذف');
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">مرحباً، {user?.username}</h2>
        <p className="text-gray-600">البريد الإلكتروني: {user?.email}</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800">كتبي</h3>
          <Link to="/add-book" className="bg-emerald-700 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 transition">إضافة كتاب جديد</Link>
        </div>

        {books.length === 0 ? (
          <p className="text-gray-500 text-center py-8">لم تقم بإضافة أي كتب بعد</p>
        ) : (
          <div className="space-y-3">
            {books.map((book) => (
              <div key={book.id} className="flex items-center justify-between bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div>
                  <h4 className="font-semibold text-gray-800">{book.title}</h4>
                  <p className="text-sm text-gray-600">{book.author} {book.author_death_year ? `- ${book.author_death_year} هـ` : ''}</p>
                </div>
                <div className="flex gap-2">
                  <Link to={`/edit-book/${book.id}`} className="bg-amber-500 text-white px-3 py-1 rounded text-sm hover:bg-amber-600 transition">تعديل</Link>
                  <button onClick={() => handleDelete(book.id)} className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition">حذف</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
