import React, { useState } from 'react';
import { Shield, MapPin, Wind, Navigation, Info, Volume2, Eye, EyeOff, DownloadCloud } from 'lucide-react';
import ReportForm from './ReportForm';
import { downloadMapTiles } from '../utils/tileDownloader';

const Sidebar = ({ userLocation, riskLevel, emergencySummary, onGetRoute, onSubmitReport, isHighContrast, setIsHighContrast, speakText, gpsStatus }) => {
  const [downloadProgress, setDownloadProgress] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadMap = async () => {
    setIsDownloading(true);
    try {
      await downloadMapTiles((progress) => {
        if (progress.total > 0) {
           const percent = Math.round((progress.current / progress.total) * 100);
           setDownloadProgress({ ...progress, percent });
        }
      });
      alert('Peta Area Banjarnegara berhasil disimpan untuk Peringatan Luring Total!');
    } catch (error) {
      alert('Gagal mengunduh peta. Pastikan memori cukup dan koneksi stabil.');
    } finally {
      setIsDownloading(false);
      setTimeout(() => setDownloadProgress(null), 3000);
    }
  };
  return (
    <aside className={`w-full max-h-[50vh] rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)] md:w-96 md:max-h-none md:h-full md:rounded-none md:shadow-2xl flex flex-col z-[1000] overflow-y-auto border-r ${isHighContrast ? 'bg-black border-gray-800 text-white' : 'bg-white border-gray-100 text-gray-800'}`}>
      {/* Header section with Premium Gradient */}
      <div className="bg-gradient-to-br from-blue-700 to-indigo-900 p-4 md:p-6 text-white shrink-0">
        <div className="flex items-center gap-3 mb-2">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <Shield className="text-white" size={24} />
          </div>
          <h1 className="text-2xl font-black tracking-tight">SafeZone AI</h1>
        </div>
        <p className="text-blue-100 text-sm opacity-90">Kesiapsiagaan Bencana Banjarnegara</p>
      </div>

      <div className="p-4 md:p-6 space-y-6 md:space-y-8">
        {/* Accessibility Controls */}
        <div className={`p-4 rounded-xl flex items-center justify-between border ${isHighContrast ? 'bg-gray-900 border-yellow-500/50' : 'bg-gray-50 border-gray-200'}`}>
          <div className="flex items-center gap-2">
            {isHighContrast ? <Eye size={18} className="text-yellow-400" /> : <EyeOff size={18} className="text-gray-500" />}
            <span className={`text-sm font-bold ${isHighContrast ? 'text-yellow-400' : 'text-gray-700'}`}>Kontras Tinggi</span>
          </div>
          <button 
            onClick={() => setIsHighContrast(!isHighContrast)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${isHighContrast ? 'bg-yellow-500' : 'bg-gray-300'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isHighContrast ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        {/* Status Location Card */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-gray-500 uppercase text-xs font-bold tracking-wider">
            <MapPin size={14} /> Posisi Darurat Anda (GPS)
          </div>
          {userLocation ? (
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-bold px-2 py-1 rounded ${gpsStatus === 'error' ? 'text-orange-800 bg-orange-200' : 'text-blue-800 bg-blue-200'}`}>
                  {gpsStatus === 'error' ? 'MANUAL' : 'TERKUNCI'}
                </span>
              </div>
              <p className="text-gray-700 font-medium">
                Lat: <span className="text-blue-600 tabular-nums">{userLocation.lat.toFixed(6)}</span>
              </p>
              <p className="text-gray-700 font-medium">
                Lng: <span className="text-blue-600 tabular-nums">{userLocation.lng.toFixed(6)}</span>
              </p>
            </div>
          ) : (
            <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl text-orange-700 text-sm animate-pulse flex flex-col items-center">
              <span className="text-2xl mb-1">🛰️</span>
              {gpsStatus === 'error' ? 'Sinyal GPS Gagal. Ketuk sembarang titik pada Peta untuk menentukan lokasi evakuasi Anda secara manual.' : 'Mencari sinyal satelit GPS... Harap tunggu atau pastikan GPS gawai Anda menyala.'}
            </div>
          )}
        </div>

        {/* Risk Level Badge */}
        <div className="space-y-4">
          <div className={`flex items-center gap-2 uppercase text-xs font-bold tracking-wider ${isHighContrast ? 'text-gray-400' : 'text-gray-500'}`}>
            <Wind size={14} /> Tingkat Risiko
          </div>
          <div className={`
            px-5 py-3 rounded-full text-center font-bold text-lg shadow-sm border-2
            ${riskLevel === 'Tinggi' ? (isHighContrast ? 'bg-red-900 text-red-100 border-red-500' : 'bg-red-50 text-red-700 border-red-200') : 
              riskLevel === 'Sedang' ? (isHighContrast ? 'bg-yellow-900 text-yellow-100 border-yellow-500' : 'bg-orange-50 text-orange-700 border-orange-200') : 
              (isHighContrast ? 'bg-green-900 text-green-100 border-green-500' : 'bg-green-50 text-green-700 border-green-200')}
          `}>
            {riskLevel.toUpperCase()}
          </div>
        </div>

        {/* AI Summary Card */}
        <div className="space-y-4">
          <div className={`flex items-center justify-between uppercase text-xs font-bold tracking-wider ${isHighContrast ? 'text-gray-400' : 'text-gray-500'}`}>
            <div className="flex items-center gap-2">
              <Info size={14} /> Panduan AI (Gemini)
            </div>
            {emergencySummary && (
              <button 
                onClick={() => speakText(emergencySummary)}
                className={`p-1.5 rounded-md flex items-center gap-1 transition-colors ${isHighContrast ? 'bg-blue-900 text-blue-100 hover:bg-blue-800' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'}`}
                title="Dengarkan Panduan"
              >
                <Volume2 size={14} /> Dengarkan
              </button>
            )}
          </div>
          <div className={`border p-5 rounded-2xl relative ${isHighContrast ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
             <div className={`absolute -top-3 -left-2 text-white text-[10px] px-2 py-1 rounded font-bold uppercase ${isHighContrast ? 'bg-yellow-600' : 'bg-indigo-600'}`}>AI Response</div>
             <p className={`leading-relaxed italic ${isHighContrast ? 'text-gray-300' : 'text-gray-700'}`}>
               "{emergencySummary || 'Menunggu data lokasi...'}"
             </p>
          </div>
        </div>

        {/* Actions */}
        <button 
          onClick={onGetRoute}
          disabled={!userLocation}
          className={`
            w-full flex items-center justify-center gap-3 py-4 rounded-xl font-black text-lg transition-all transform active:scale-95 shadow-lg
            ${userLocation 
              ? (isHighContrast ? 'bg-yellow-500 text-black hover:bg-yellow-400 hover:shadow-yellow-500/20' : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-200')
              : (isHighContrast ? 'bg-gray-800 text-gray-600 cursor-not-allowed border border-gray-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed')}
          `}
        >
          <Navigation size={20} />
          Cari Rute Evakuasi
        </button>

        <hr className={isHighContrast ? 'border-gray-800' : 'border-gray-200'} />

        {/* Community Report Section */}
        <div className={isHighContrast ? '[&>div]:bg-gray-900 [&>div]:border-gray-700 [&_label]:text-gray-300 [&_select]:bg-gray-800 [&_select]:text-white [&_textarea]:bg-gray-800 [&_textarea]:text-white [&_div.text-gray-500]:text-gray-400 [&_span]:text-gray-400 [&_.bg-red-600]:bg-red-700 [&_.bg-gray-300]:bg-gray-800 [&_.bg-gray-300]:border [&_.bg-gray-300]:border-gray-700' : ''}>
          <ReportForm userLocation={userLocation} onSubmitReport={onSubmitReport} />
        </div>
        
        {/* Offline Precaching Button */}
        <div className={`mt-4 p-4 rounded-xl border ${isHighContrast ? 'bg-gray-900 border-gray-700' : 'bg-indigo-50 border-indigo-100'}`}>
           <h4 className={`text-sm font-bold flex items-center gap-2 mb-2 ${isHighContrast ? 'text-indigo-400' : 'text-indigo-800'}`}>
             <DownloadCloud size={16} /> Mode Peta Luring Total
           </h4>
           <p className={`text-xs mb-3 ${isHighContrast ? 'text-gray-400' : 'text-indigo-600/80'}`}>
             Unduh Kanvas Peta Banjarnegara ke dalam memori peramban secara permanen untuk kesiapsiagaan Kiamat Internet (Blackout).
           </p>
           
           {downloadProgress ? (
             <div className="w-full bg-gray-200 rounded-full h-4 mb-2 overflow-hidden border border-gray-300">
               <div className="bg-indigo-600 h-4 rounded-full transition-all duration-300" style={{ width: `${downloadProgress.percent}%` }}></div>
             </div>
           ) : null}
           
           <button 
             onClick={handleDownloadMap}
             disabled={isDownloading}
             className={`w-full py-2 rounded-lg font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 ${
               isDownloading ? 'bg-gray-300 text-gray-500 cursor-wait' : (isHighContrast ? 'bg-indigo-700 text-white hover:bg-indigo-600' : 'bg-indigo-600 text-white hover:bg-indigo-700')
             }`}
           >
             {isDownloading ? (
               `Mengunduh... ${downloadProgress?.percent || 0}%`
             ) : (
               '⬇️ Unduh Peta Area Banjarnegara (±10MB)'
             )}
           </button>
        </div>
      </div>

      <div className={`mt-auto p-6 text-center text-[10px] font-medium border-t ${isHighContrast ? 'bg-black text-gray-600 border-gray-900' : 'bg-gray-50 text-gray-400 border-gray-100'}`}>
        SAFEZONE AI V1.0 - IDCamp 2025 Submission
      </div>
    </aside>
  );
};

export default Sidebar;
