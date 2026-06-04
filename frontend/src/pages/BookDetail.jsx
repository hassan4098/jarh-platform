import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function BookDetail() {
  const [book, setBook] = useState(null);

  useEffect(() => {
    const id = window.location.pathname.split('/').pop();
    api.get(`/books/${id}`).then((res) => setBook(res.data)).catch(console.error);
  }, []);

  if (!book) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-700"></div></div>;

  return (
    <div className="max-w-3xl mx-auto">
      <Link to="/" className="text-emerald-600 hover:underline mb-4 inline-block">&larr; العودة للرئيسية</Link>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">{book.title}</h1>
        <p className="text-gray-600 mb-1">المؤلف: {book.author}</p>
        {book.author_death_year && <p className="text-gray-500 text-sm mb-4">سنة الوفاة: {book.author_death_year} هـ</p>}
        <div className="border-t pt-4 mt-4 space-y-4">
          {book.general_approach && <Section title="المنهج العام للمؤلف" content={book.general_approach} />}
          {book.jarh_taadil_phrases && <Section title="عبارات الجرح والتعديل المميزة" content={book.jarh_taadil_phrases} />}
          {book.sources_references && <Section title="المصادر والمراجع" content={book.sources_references} />}
          {book.additional_notes && <Section title="ملاحظات إضافية" content={book.additional_notes} />}
        </div>
      </div>
    </div>
  );
}

function Section({ title, content }) {
  return (
    <div>
      <h3 className="font-semibold text-gray-700 mb-1">{title}</h3>
      <p className="text-gray-600 whitespace-pre-wrap">{content}</p>
    </div>
  );
}
