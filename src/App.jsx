import React, { useState, useEffect } from 'react';
import { UserPlus, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { HeaderBanner } from './HeaderBanner';

const GAS_API_URL = import.meta.env.VITE_GAS_API_URL;

export default function App() {
  const [page, setPage] = useState('home'); // 'home', 'register', 'upload'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between">
      {/* Banner Header */}
      <HeaderBanner />

      {/* Main Content */}
      <main className="container mx-auto max-w-lg p-4 grow flex items-center justify-center">
        {page === 'home' && <HomeScreen setPage={setPage} />}
        {page === 'register' && <RegisterForm setPage={setPage} />}
        {page === 'upload' && <UploadReceiptScreen setPage={setPage} />}
      </main>

      {/* Footer */}
      <footer className="text-center p-4 text-xs text-slate-500">
        © 2026 PROJEK ICT PKPDKK. Hak Cipta Terpelihara.
      </footer>
    </div>
  );
}

// ------------------- HOME SCREEN -------------------
function HomeScreen({ setPage }) {
  return (
    <div className="w-full space-y-4 text-center">
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
        <h2 className="text-xl font-bold mb-6 text-slate-700">Sila Pilih Menu</h2>

        <div className="grid gap-4">
          <button
            onClick={() => setPage('register')}
            className="flex items-center justify-center gap-3 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl shadow-md transition-all active:scale-95"
          >
            <UserPlus size={22} />
            DAFTAR PESERTA
          </button>

          <button
            onClick={() => setPage('upload')}
            className="flex items-center justify-center gap-3 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4 rounded-xl shadow-md transition-all active:scale-95"
          >
            <Upload size={22} />
            UPLOAD RESIT
          </button>
        </div>
      </div>
    </div>
  );
}

// ------------------- FORM PENDAFTARAN -------------------
function RegisterForm({ setPage }) {
  const [formData, setFormData] = useState({
    nama: '',
    no_ic: '',
    email: '',
    no_tel: '',
    jawatan: '',
    kategori: 'BERKUMPULAN', // 'BERKUMPULAN' or 'INDIVIDU'
    kumpulanMode: 'NEW',     // 'NEW', 'EXISTING', 'NONE'
    kumpulanName: '',
    receipt_base64: '',
    receipt_name: ''
  });

  const [existingGroups, setExistingGroups] = useState([]);
  const [icError, setIcError] = useState('');
  const [loading, setLoading] = useState(false);
  const [captchaNum, setCaptchaNum] = useState({ a: 0, b: 0 });
  const [captchaInput, setCaptchaInput] = useState('');
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    generateCaptcha();
    fetchExistingGroups();
  }, []);

  const generateCaptcha = () => {
    setCaptchaNum({
      a: Math.floor(Math.random() * 10) + 1,
      b: Math.floor(Math.random() * 10) + 1
    });
    setCaptchaInput('');
  };

  const fetchExistingGroups = async () => {
    try {
      const res = await fetch(GAS_API_URL);
      const data = await res.json();
      if (data.groups) setExistingGroups(data.groups);
    } catch (e) {
      console.error("Gagal mengambil senarai kumpulan:", e);
    }
  };

  const handleICBlur = async () => {
    if (!formData.no_ic) return;
    try {
      const res = await fetch(GAS_API_URL, {
        method: 'POST',
        body: JSON.stringify({ action: 'check_ic', no_ic: formData.no_ic })
      });
      const data = await res.json();
      if (data.exists) {
        setIcError("No. IC ini telah pun berdaftar!");
      } else {
        setIcError('');
      }
    } catch (e) {
      console.error("Gagal menyemak No. IC:", e);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({
          ...formData,
          receipt_base64: reader.result,
          receipt_name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (icError) return alert("No. IC telah berdaftar!");

    // Validate Kumpulan selection when Berkumpulan is active
    if (formData.kategori === 'BERKUMPULAN') {
      if ((formData.kumpulanMode === 'NEW' || formData.kumpulanMode === 'EXISTING') && !formData.kumpulanName.trim()) {
        return alert("Sila masukkan atau pilih Nama Kumpulan!");
      }
    }

    if (parseInt(captchaInput) !== captchaNum.a + captchaNum.b) {
      alert("Soalan keselamatan (Captcha) salah!");
      generateCaptcha();
      return;
    }

    setLoading(true);

    let finalKumpulan = "INDIVIDU";
    if (formData.kategori === 'BERKUMPULAN') {
      if (formData.kumpulanMode === 'NEW' || formData.kumpulanMode === 'EXISTING') {
        finalKumpulan = formData.kumpulanName.trim();
      } else {
        finalKumpulan = "RANDOM";
      }
    }

    const payload = {
      action: 'register',
      nama: formData.nama,
      no_ic: formData.no_ic,
      email: formData.email,
      no_tel: formData.no_tel,
      jawatan: formData.jawatan,
      kategori: formData.kategori,
      kumpulan: finalKumpulan,
      receipt_base64: formData.receipt_base64,
      receipt_name: formData.receipt_name
    };

    try {
      const res = await fetch(GAS_API_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setMsg({ type: 'success', text: `Pendaftaran Berjaya! Status: ${data.status}` });
      } else {
        setMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      setMsg({ type: 'error', text: "Ralat sambungan server." });
    } finally {
      setLoading(false);
    }
  };

  if (msg?.type === 'success') {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-lg text-center w-full space-y-4">
        <CheckCircle className="mx-auto text-emerald-500" size={60} />
        <h3 className="text-2xl font-bold text-slate-800">Tahniah!</h3>
        <p className="text-slate-600">{msg.text}</p>
        <button
          onClick={() => setPage('home')}
          className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl mt-4"
        >
          Kembali ke Utama
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg w-full space-y-4">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold text-slate-800">Borang Pendaftaran</h2>
        <button onClick={() => setPage('home')} className="text-sm text-slate-500 underline">Kembali</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        {/* NO IC */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">NO. KAD PENGENALAN *</label>
          <input
            type="text"
            required
            placeholder="Contoh: 950101085544"
            className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.no_ic}
            onChange={(e) => setFormData({ ...formData, no_ic: e.target.value })}
            onBlur={handleICBlur}
          />
          {icError && <p className="text-red-500 text-xs mt-1 font-semibold">{icError}</p>}
        </div>

        {/* NAMA */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">NAMA PENUH *</label>
          <input
            type="text"
            required
            placeholder="Nama seperti IC"
            className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.nama}
            onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
          />
        </div>

        {/* EMAIL & TEL */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">EMAIL *</label>
            <input
              type="email"
              required
              className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">NO. TELEFON *</label>
            <input
              type="tel"
              required
              placeholder="0123456789"
              className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={formData.no_tel}
              onChange={(e) => setFormData({ ...formData, no_tel: e.target.value })}
            />
          </div>
        </div>

        {/* JAWATAN */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">JAWATAN *</label>
          <input
            type="text"
            required
            placeholder="Contoh: Pegawai Pergigian / PPK"
            className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
            value={formData.jawatan}
            onChange={(e) => setFormData({ ...formData, jawatan: e.target.value })}
          />
        </div>

        {/* KATEGORI PENYERTAAN */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-2">
            KATEGORI PENYERTAAN *
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, kategori: 'BERKUMPULAN' })}
              className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                formData.kategori === 'BERKUMPULAN'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              BERKUMPULAN (3 Orang)
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, kategori: 'INDIVIDU' })}
              className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                formData.kategori === 'INDIVIDU'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              INDIVIDU
            </button>
          </div>
        </div>

        {/* CONDITIONAL KUMPULAN SECTION */}
        {formData.kategori === 'BERKUMPULAN' ? (
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              PILIHAN KUMPULAN *
            </label>
            <div className="space-y-2">
              <select
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                value={formData.kumpulanMode}
                onChange={(e) => setFormData({ ...formData, kumpulanMode: e.target.value, kumpulanName: '' })}
              >
                <option value="NEW">Cipta Kumpulan Baharu</option>
                <option value="EXISTING">Sertai Kumpulan Sedia Ada (Max 3 Orang)</option>
                <option value="NONE">Tiada Kumpulan (Agihan Rawak oleh Urusetia)</option>
              </select>

              {formData.kumpulanMode === 'NEW' && (
                <input
                  type="text"
                  required
                  placeholder="Masukkan Nama Kumpulan Baharu"
                  className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  value={formData.kumpulanName}
                  onChange={(e) => setFormData({ ...formData, kumpulanName: e.target.value })}
                />
              )}

              {formData.kumpulanMode === 'EXISTING' && (
                <select
                  required
                  className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
                  value={formData.kumpulanName}
                  onChange={(e) => setFormData({ ...formData, kumpulanName: e.target.value })}
                >
                  <option value="">-- Pilih Kumpulan Sedia Ada --</option>
                  {existingGroups.map((grp) => (
                    <option key={grp} value={grp}>{grp}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
        ) : (
          <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700">
            ℹ️ Anda mendaftar di bawah kategori <strong>Individu</strong>. Anda tidak perlu memilih nama kumpulan.
          </div>
        )}

        {/* RESIT (OPTIONAL ON FORM SUBMIT) */}
        <div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 mb-3 text-center flex flex-col items-center">
            <p className="text-xs font-semibold text-slate-600 mb-2">
              Sila imbas QR di bawah untuk membuat bayaran:
            </p>
            <img 
              src="/QR_MAI.jpeg" 
              alt="QR Code Bayaran" 
              className="w-48 h-48 object-contain rounded-md shadow-inner mb-1"
            />
          </div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            MUAT NAIK RESIT (PILIHAN)
          </label>
          <input
            type="file"
            accept="image/*,application/pdf"
            className="w-full p-2 border rounded-xl text-xs"
            onChange={handleFileUpload}
          />
          <p className="text-[10px] text-slate-400 mt-1">
            * Jika dimuat naik, status menjadi <strong>PAID</strong>. Jika tidak, status <strong>PENDING PAYMENT</strong>.
          </p>
        </div>

        {/* CAPTCHA */}
        <div className="bg-slate-100 p-3 rounded-xl flex items-center justify-between">
          <span className="text-sm font-bold text-slate-700">
            CAPTCHA: {captchaNum.a} + {captchaNum.b} = ?
          </span>
          <input
            type="number"
            required
            className="w-20 p-2 border rounded-lg text-center font-bold"
            value={captchaInput}
            onChange={(e) => setCaptchaInput(e.target.value)}
          />
        </div>

        {msg?.type === 'error' && (
          <div className="p-3 bg-red-100 text-red-700 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle size={16} />
            {msg.text}
          </div>
        )}

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={loading || !!icError}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-xl shadow-md transition-all"
        >
          {loading ? "Sila tunggu..." : "HANTAR PENDAFTARAN"}
        </button>
      </form>
    </div>
  );
}

// ------------------- UPLOAD RESIT SCREEN -------------------
function UploadReceiptScreen({ setPage }) {
  const [noIC, setNoIC] = useState('');
  const [fileData, setFileData] = useState({ base64: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [redirectCountdown, setRedirectCountdown] = useState(null);

  // Auto-redirect to home 3 seconds after successful upload
  useEffect(() => {
    if (statusMsg?.type === 'success') {
      setRedirectCountdown(3);

      const timer = setInterval(() => {
        setRedirectCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setPage('home');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [statusMsg, setPage]);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFileData({ base64: reader.result, name: file.name });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitReceipt = async (e) => {
    e.preventDefault();
    if (!fileData.base64) return alert("Sila pilih fail resit!");

    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch(GAS_API_URL, {
        method: 'POST',
        body: JSON.stringify({
          action: 'upload_receipt',
          no_ic: noIC,
          receipt_base64: fileData.base64,
          receipt_name: fileData.name
        })
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg({ type: 'success', text: data.message });
      } else {
        setStatusMsg({ type: 'error', text: data.message });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: "Gagal menghubungi server." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg w-full space-y-6 text-center">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Muat Naik Resit</h2>
        <button onClick={() => setPage('home')} className="text-sm text-slate-500 underline">Kembali</button>
      </div>

      {/* QR Code Pembayaran */}
      <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-300 flex flex-col items-center">
        <img 
          src="/QR_MAI.jpeg" 
          alt="QR Code DuitNow / Bayaran" 
          className="w-48 h-48 object-contain rounded-lg shadow-sm mb-2"
        />
        <p className="text-xs font-bold text-slate-600">Scan QR DuitNow Untuk Bayaran</p>
      </div>

      <form onSubmit={handleSubmitReceipt} className="space-y-4 text-left">
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">NO. KAD PENGENALAN *</label>
          <input
            type="text"
            required
            placeholder="Masukkan No. IC pendaftaran"
            className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
            value={noIC}
            onChange={(e) => setNoIC(e.target.value)}
            disabled={statusMsg?.type === 'success'}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">FAIL RESIT *</label>
          <input
            type="file"
            required
            accept="image/*,application/pdf"
            className="w-full p-2 border rounded-xl text-xs"
            onChange={handleFile}
            disabled={statusMsg?.type === 'success'}
          />
        </div>

        {statusMsg && (
          <div className={`p-3 rounded-xl text-xs flex flex-col gap-1 ${
            statusMsg.type === 'success' 
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle size={16} />
              {statusMsg.text}
            </div>
            {redirectCountdown !== null && (
              <p className="text-[11px] text-emerald-700 font-medium mt-1">
                Akan kembali ke Halaman Utama dalam <strong>{redirectCountdown}</strong> saat...
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || statusMsg?.type === 'success'}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-xl shadow-md transition-all"
        >
          {loading ? "Memuat Naik..." : "HANTAR RESIT"}
        </button>
      </form>
    </div>
  );
}