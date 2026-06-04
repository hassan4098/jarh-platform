import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function BookAccordion({ book }) {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(null);

  const sections = [
    { key: 'general_approach', label: 'المنهج العام للمؤلف' },
    { key: 'jarh_taadil_phrases', label: 'عبارات الجرح والتعديل المميزة' },
    { key: 'sources_references', label: 'المصادر والمراجع' },
    { key: 'additional_notes', label: 'ملاحظات إضافية' },
  ];

  const toggleSection = (key) => {
    setActiveSection(activeSection === key ? null : key);
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition text-right"
      >
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{book.title}</h3>
          <p className="text-sm text-gray-600">{book.author} {book.author_death_year ? `(${book.author_death_year} هـ)` : ''}</p>
        </div>
        <span className={`transform transition-transform ${open ? 'rotate-180' : ''}`}>▼</span>
      </button>

      {open && (
        <div className="px-6 pb-4 border-t border-gray-100">
          {sections.map((section) => (
            book[section.key] ? (
              <div key={section.key} className="border-b border-gray-100 last:border-0">
                <button
                  onClick={() => toggleSection(section.key)}
                  className="w-full py-3 flex items-center justify-between text-right text-gray-700 hover:text-emerald-700 transition"
                >
                  <span className="font-medium">{section.label}</span>
                  <span className={`transform transition-transform text-sm ${activeSection === section.key ? 'rotate-180' : ''}`}>▼</span>
                </button>
                {activeSection === section.key && (
                  <div className="pb-3 pr-4 text-gray-600 text-sm whitespace-pre-wrap">
                    {book[section.key]}
                  </div>
                )}
              </div>
            ) : null
          ))}
          <Link to={`/books/${book.id}`} className="inline-block mt-3 text-emerald-600 hover:text-emerald-800 text-sm">
            عرض التفاصيل الكاملة →
          </Link>
        </div>
      )}
    </div>
  );
}
