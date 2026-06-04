import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

const FIELD_TYPES = [
  { value: 'text', label: 'نص قصير' },
  { value: 'textarea', label: 'نص طويل' },
  { value: 'number', label: 'رقم' },
  { value: 'date', label: 'تاريخ' },
  { value: 'select', label: 'قائمة متعددة الخيارات' },
];

export default function EditBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', author: '', author_death_year: '',
    general_approach: '', jarh_taadil_phrases: '',
    sources_references: '', additional_notes: '',
  });
  const [customFields, setCustomFields] = useState([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/books/${id}`).then((res) => {
      const b = res.data;
      setForm({
        title: b.title, author: b.author, author_death_year: b.author_death_year || '',
        general_approach: b.general_approach || '', jarh_taadil_phrases: b.jarh_taadil_phrases || '',
        sources_references: b.sources_references || '', additional_notes: b.additional_notes || '',
      });
      if (b.custom_fields) setCustomFields(b.custom_fields.map((f) => ({ ...f, field_value: f.field_value || '' })));
    }).catch(() => navigate('/'));
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addCustomField = () => {
    setCustomFields([...customFields, { field_name: '', field_type: 'text', field_value: '', is_required: false }]);
  };

  const removeCustomField = (index) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const updateCustomField = (index, key, value) => {
    const updated = [...customFields];
    updated[index][key] = value;
    setCustomFields(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const field_definitions = customFields.map((f) => ({
        field_name: f.field_name,
        field_type: f.field_type,
        is_required: f.is_required,
      }));
      await api.put(`/books/${id}`, { ...form, author_death_year: form.author_death_year ? Number(form.author_death_year) : null, custom_fields: customFields, field_definitions });
      setSuccess('تم تحديث الكتاب بنجاح!');
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'حدث خطأ أثناء التحديث');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">تعديل الكتاب</h2>
      {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">{success}</div>}
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-4">
        <h3 className="font-semibold text-gray-700 border-b pb-2">الحقول الأساسية (اختيارية)</h3>
        <div>
          <label className="block text-gray-700 mb-1">اسم الكتاب</label>
          <input type="text" name="title" value={form.title} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
        <div>
          <label className="block text-gray-700 mb-1">اسم المؤلف</label>
          <input type="text" name="author" value={form.author} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>
        <div>
          <label className="block text-gray-700 mb-1">سنة وفاة المؤلف</label>
          <input type="number" name="author_death_year" value={form.author_death_year} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        </div>

        <h3 className="font-semibold text-gray-700 border-b pb-2 pt-4">الحقول الإضافية (اختيارية)</h3>
        <div>
          <label className="block text-gray-700 mb-1">المنهج العام للمؤلف</label>
          <textarea name="general_approach" value={form.general_approach} onChange={handleChange} rows="3" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
        </div>
        <div>
          <label className="block text-gray-700 mb-1">عبارات الجرح والتعديل المميزة</label>
          <textarea name="jarh_taadil_phrases" value={form.jarh_taadil_phrases} onChange={handleChange} rows="3" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
        </div>
        <div>
          <label className="block text-gray-700 mb-1">المصادر والمراجع</label>
          <textarea name="sources_references" value={form.sources_references} onChange={handleChange} rows="3" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
        </div>
        <div>
          <label className="block text-gray-700 mb-1">ملاحظات إضافية</label>
          <textarea name="additional_notes" value={form.additional_notes} onChange={handleChange} rows="3" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-semibold text-gray-700 mb-3">الحقول المخصصة</h3>
          {customFields.map((field, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg mb-3 border border-gray-200">
              <div className="flex gap-2 mb-2">
                <input type="text" placeholder="اسم الحقل" value={field.field_name} onChange={(e) => updateCustomField(index, 'field_name', e.target.value)} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <select value={field.field_type} onChange={(e) => updateCustomField(index, 'field_type', e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <button type="button" onClick={() => removeCustomField(index)} className="text-red-500 hover:text-red-700 px-2">✕</button>
              </div>
              {field.field_type === 'textarea' ? (
                <textarea placeholder="قيمة الحقل" value={field.field_value} onChange={(e) => updateCustomField(index, 'field_value', e.target.value)} rows="2" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"></textarea>
              ) : (
                <input type={field.field_type === 'number' ? 'number' : field.field_type === 'date' ? 'date' : 'text'} placeholder="قيمة الحقل" value={field.field_value} onChange={(e) => updateCustomField(index, 'field_value', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              )}
              <label className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                <input type="checkbox" checked={field.is_required} onChange={(e) => updateCustomField(index, 'is_required', e.target.checked)} />
                حقل إلزامي
              </label>
            </div>
          ))}
          <button type="button" onClick={addCustomField} className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-200 transition">
            + إضافة حقل مخصص
          </button>
        </div>

        <button type="submit" className="w-full bg-emerald-700 text-white py-3 rounded-lg hover:bg-emerald-800 transition font-semibold mt-4">
          تحديث الكتاب
        </button>
      </form>
    </div>
  );
}
