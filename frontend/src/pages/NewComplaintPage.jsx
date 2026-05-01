import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintsAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function NewComplaintPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: '', category_id: '', description: '', address: '', ward: '', latitude: '', longitude: '' });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => { complaintsAPI.getCategories().then(({ data }) => setCategories(data?.results || data || [])).catch(()=>{}); }, []);

  const getLocation = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    toast.loading('Fetching location...', { id: 'geo' });
    navigator.geolocation.getCurrentPosition(
      (pos) => { setForm((f) => ({ ...f, latitude: pos.coords.latitude, longitude: pos.coords.longitude })); toast.success('Location acquired', { id: 'geo' }); },
      (err) => { toast.error(err.message, { id: 'geo' }); },
      { enableHighAccuracy: true }
    );
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) { setPhoto(file); setPhotoPreview(URL.createObjectURL(file)); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      if (photo) fd.append('photo', photo);
      await complaintsAPI.create(fd);
      toast.success('Issue reported successfully!');
      navigate('/complaints');
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed to submit complaint'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight">Report an Issue</h2>
        <p className="text-slate-400 mt-1">Help us improve your neighborhood.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute -top-10 -left-10 text-[120px] font-bold text-white/[0.03] leading-none pointer-events-none select-none z-0">01</div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">info</span> Issue Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Title *</label>
                <input required className="glass-input w-full" placeholder="e.g. Broken street light on Main St" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Category *</label>
                <select required className="glass-input w-full [&>option]:bg-dark-900" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                  <option value="">Select Category</option>
                  {Array.isArray(categories) && categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Ward No.</label>
                <input className="glass-input w-full" placeholder="e.g. 14" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Description *</label>
                <textarea required className="glass-input w-full h-32 resize-none" placeholder="Provide detailed information..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
          </div>
        </section>

        <section className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute -top-10 -left-10 text-[120px] font-bold text-white/[0.03] leading-none pointer-events-none select-none z-0">02</div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">location_on</span> Location</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Address / Landmark *</label>
                <input required className="glass-input w-full" placeholder="Enter exact location..." value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="bg-dark-900/50 p-5 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center gap-6 justify-between">
                <div>
                  <h4 className="font-semibold text-slate-200 mb-1">GPS Coordinates</h4>
                  <p className="text-sm text-slate-400">Pinpoint accuracy helps crews find the issue faster.</p>
                  {form.latitude && form.longitude && <p className="text-xs font-mono text-primary mt-2 bg-primary/10 inline-block px-2 py-1 rounded">{form.latitude}, {form.longitude}</p>}
                </div>
                <button type="button" onClick={getLocation} className="btn-glass flex items-center gap-2 whitespace-nowrap"><span className="material-symbols-outlined text-[18px]">my_location</span> Get Location</button>
              </div>
            </div>
          </div>
        </section>

        <section className="glass-panel p-6 md:p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute -top-10 -left-10 text-[120px] font-bold text-white/[0.03] leading-none pointer-events-none select-none z-0">03</div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><span className="material-symbols-outlined text-primary">add_a_photo</span> Photo Evidence</h3>
            <div className="border-2 border-dashed border-white/10 hover:border-primary/50 transition-colors bg-dark-900/50 rounded-2xl p-8 text-center relative group">
              <input type="file" accept="image/*" onChange={handlePhotoChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
              {photoPreview ? (
                <div className="flex flex-col items-center">
                  <img src={photoPreview} alt="Preview" className="max-h-48 rounded-xl shadow-lg mb-4 border border-white/10" />
                  <p className="text-sm text-primary font-medium">Click or drag to change image</p>
                </div>
              ) : (
                <div className="flex flex-col items-center text-slate-400 group-hover:text-primary transition-colors">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4"><span className="material-symbols-outlined text-3xl">cloud_upload</span></div>
                  <p className="font-semibold text-slate-200 mb-1">Upload Photo</p>
                  <p className="text-sm">Drag & drop or click to browse</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="flex justify-end pt-4">
          <button type="submit" disabled={loading} className="btn-primary py-4 px-10 text-lg w-full md:w-auto shadow-glow-primary">
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
}
