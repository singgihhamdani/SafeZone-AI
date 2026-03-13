import React, { useState } from 'react';
import { AlertCircle, MapPin, Send, Camera } from 'lucide-react';

const ReportForm = ({ userLocation, onSubmitReport }) => {
  const [reportType, setReportType] = useState('Tanah Longsor');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userLocation) {
      alert('Silakan tentukan lokasi Anda di peta terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    let base64Image = null;

    if (imageFile) {
      try {
        base64Image = await convertToBase64(imageFile);
      } catch (err) {
        console.error("Failed to convert image", err);
        alert("Gagal memproses gambar. Coba lagi.");
        setIsSubmitting(false);
        return;
      }
    }

    const reportData = {
      report_type: reportType,
      description: description,
      latitude: userLocation.lat,
      longitude: userLocation.lng,
      photo: base64Image
    };

    // Assuming onSubmitReport handles the async promise
    await onSubmitReport(reportData);
    
    // Reset form
    setDescription(''); 
    setImageFile(null);
    setIsSubmitting(false);
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-lg border border-red-100 mt-6 animate-in slide-in-from-bottom duration-500">
      <div className="flex items-center gap-2 text-red-600 mb-3">
        <AlertCircle size={20} />
        <h3 className="font-bold text-lg">Laporkan Bahaya</h3>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Jenis Kejadian
          </label>
          <select 
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all outline-none"
          >
            <option>Tanah Longsor</option>
            <option>Banjir</option>
            <option>Jalan Terputus</option>
            <option>Jembatan Rusak</option>
            <option>Pohon Tumbang</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Keterangan Singkat
          </label>
          <textarea 
            required
            placeholder="Contoh: Jalan Melati tertutup longsoran tanah..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg h-24 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bukti Foto Visual (Opsi Kamera)
          </label>
          <div className="flex items-center gap-3">
            <label className="flex items-center justify-center p-3 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors flex-1">
              <Camera size={20} className="text-gray-500 mr-2" />
              <span className="text-sm text-gray-600 font-medium">Buka Kamera / Galeri</span>
              <input 
                type="file" 
                accept="image/*" 
                capture="environment" // Suggests mobile devices to open back camera
                onChange={handleImageChange}
                className="hidden" 
              />
            </label>
            {imageFile && (
              <div className="text-xs text-green-600 font-bold bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                Foto Siap: {imageFile.name.substring(0, 10)}...
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500 py-1">
          <MapPin size={16} />
          {userLocation ? (
            <span>Lokasi: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}</span>
          ) : (
            <span className="text-red-400 italic font-medium">Klik peta untuk menentukan titik lokasi</span>
          )}
        </div>

        <button 
          type="submit"
          disabled={!userLocation || isSubmitting}
          className={`w-full py-3 flex items-center justify-center gap-2 rounded-lg font-bold text-white transition-all transform active:scale-95 ${
            userLocation && !isSubmitting
              ? 'bg-red-600 hover:bg-red-700 shadow-md' 
              : 'bg-gray-400 cursor-not-allowed'
          }`}
        >
          {isSubmitting ? (
             <div className="flex items-center gap-2 animate-pulse">
               <Camera size={18} /> Menganalisis Foto dengan AI...
             </div>
          ) : (
             <>
               <Send size={18} /> Kirim Laporan
             </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ReportForm;
