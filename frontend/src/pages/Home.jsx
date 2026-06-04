import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import BookAccordion from '../components/BookAccordion';

export default function Home() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchBooks(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchBooks = async (q = '') => {
    try {
      const params = q ? { search: q } : {};
      const res = await api.get('/books', { params });
      setBooks(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">منصة دراسة مناهج كتب الجرح والتعديل</h1>
        <p className="text-gray-600">منصة متكاملة لدراسة وتحليل مناهج المحدثين في الجرح والتعديل</p>
      </div>

      <div className="max-w-xl mx-auto mb-8">
        <input
          type="text"
          placeholder="ابحث عن كتاب أو مؤلف..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-right"
        />
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-700"></div>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p className="text-2xl mb-2">📚</p>
          <p>لا توجد كتب مضافة بعد</p>
          <Link to="/add-book" className="text-emerald-600 hover:underline mt-2 inline-block">أضف أول كتاب</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {books.map((book) => (
            <BookAccordion key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
