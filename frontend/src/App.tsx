import { useState } from 'react';
import axios from 'axios';

interface PredictionResponse {
  model_used: string;
  prediction: string; 
  confidence_score: number;
  raw_pneumonia_score?: number; 
  status: string;
  error_message?: string;
}

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<'mobilenetv2' | 'resnet50'>('mobilenetv2');

  const API_BASE_URL = "http://localhost:8000"; 

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewImage(URL.createObjectURL(file));
      setPrediction(null);
    }
  };

  const handlePredict = async () => {
    if (!selectedFile) return;
    setIsLoading(true);
    setPrediction(null);
    const formData = new FormData();
    formData.append("file", selectedFile);
    const endpoint = `/predict/${selectedModel}`;
    const API_URL = API_BASE_URL + endpoint;
    try {
      const response = await axios.post<PredictionResponse>(API_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPrediction(response.data);
    } catch (error) {
      console.error("Error saat memprediksi:", error);
      setPrediction({
        model_used: selectedModel,
        prediction: "Error",
        confidence_score: 0,
        raw_pneumonia_score: 0,
        status: "error",
        error_message: "Gagal terhubung ke API. Pastikan server backend berjalan."
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex flex-col items-center justify-center p-4 md:p-10 text-gray-100">
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
      <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-1/4 left-1/2 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="relative z-10 w-full max-w-4xl bg-white bg-opacity-10 backdrop-filter backdrop-blur-lg rounded-2xl shadow-xl border border-white border-opacity-20 p-6 md:p-10 space-y-8">
        
        {/* --- HEADER DIPERBARUI --- */}
        <header className="text-center mb-6">
          <h1 className="text-4xl md:text-6xl font-extrabold text-blue-300 drop-shadow-lg">
            PANDA
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mt-1">
            (Pneumonia AI Diagnostic Assistant)
          </p>
          <p className="text-md text-gray-400 mt-4">
            Unggah gambar X-Ray untuk prediksi diagnosis klinis.
          </p>
        </header>
        {/* --- AKHIR HEADER --- */}

        <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white bg-opacity-5 backdrop-filter backdrop-blur-sm rounded-lg p-6 shadow-inner border border-white border-opacity-10 space-y-6">
             <label className="block text-sm md:text-base font-medium text-gray-200" htmlFor="file_input"><span className="text-blue-300 font-bold">1.</span> Pilih Gambar X-Ray</label>
             <input className="block w-full text-sm text-gray-300 border border-gray-600 border-opacity-50 rounded-lg cursor-pointer bg-gray-700 bg-opacity-30 focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600" id="file_input" type="file" accept="image/png, image/jpeg" onChange={handleFileChange} />
             <p className="mt-1 text-xs text-gray-400">Format: PNG atau JPG.</p>
             <label className="block mt-6 text-sm md:text-base font-medium text-gray-200"><span className="text-blue-300 font-bold">2.</span> Pilih Model Analisis</label>
             <div className="flex bg-gray-700 bg-opacity-30 rounded-lg p-1 border border-gray-600 border-opacity-50">
               <button onClick={() => setSelectedModel('mobilenetv2')} className={`w-1/2 p-2 rounded-md font-medium text-sm md:text-base transition-all duration-300 ${selectedModel === 'mobilenetv2' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-600 hover:bg-opacity-50'}`}>MobileNetV2 (Hati-hati)</button>
               <button onClick={() => setSelectedModel('resnet50')} className={`w-1/2 p-2 rounded-md font-medium text-sm md:text-base transition-all duration-300 ${selectedModel === 'resnet50' ? 'bg-red-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-600 hover:bg-opacity-50'}`}>ResNet50 (Sensitif)</button>
             </div>
             <button onClick={handlePredict} disabled={!selectedFile || isLoading} className="w-full mt-8 bg-green-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl">
               {isLoading ? ( <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> ) : ( <><span className="text-blue-300 font-bold mr-2">3.</span> Jalankan Prediksi</> )}
             </button>
          </div>

          <div className="bg-white bg-opacity-5 backdrop-filter backdrop-blur-sm rounded-lg p-6 shadow-inner border border-white border-opacity-10 flex flex-col items-center justify-center min-h-[300px]">
            {previewImage && (
              <img src={previewImage} alt="Pratinjau X-Ray" className="max-h-64 object-contain rounded-lg shadow-md border border-gray-600 border-opacity-50 mb-4" />
            )}

            {prediction && (
              <div className="mt-4 text-center w-full">
                <h3 className="text-lg md:text-xl font-semibold text-gray-200">Hasil Prediksi ({prediction.model_used}):</h3>
                
                {prediction.status === 'success' && prediction.prediction === 'PNEUMONIA' && (<p className="text-4xl md:text-5xl font-extrabold text-red-400 mt-2 animate-pulse">PNEUMONIA</p>)}
                {prediction.status === 'success' && prediction.prediction === 'NORMAL' && (<p className="text-4xl md:text-5xl font-extrabold text-green-400 mt-2">NORMAL</p>)}
                {prediction.status === 'error' && (<p className="text-xl md:text-2xl font-bold text-yellow-400 mt-2">Error: {prediction.error_message}</p>)}

                {prediction.status === 'success' && (
                  <div className="mt-4 p-4 bg-gray-700 bg-opacity-30 rounded-lg border border-gray-600">
                    <p className="text-lg text-gray-300">
                      Skor Kepercayaan: <span className="font-bold text-xl text-white">{(prediction.confidence_score * 100).toFixed(1)}%</span>
                    </p>
                    
                    {prediction.prediction === 'NORMAL' && prediction.raw_pneumonia_score !== undefined && (
                       <p className="text-xs text-yellow-300 mt-2">
                         Skor ini menunjukkan keyakinan model pada hasil <strong>NORMAL</strong>. Ini karena probabilitas mentah PNEUMONIA 
                         (<strong>{(prediction.raw_pneumonia_score * 100).toFixed(1)}%</strong>) berada di bawah ambang batas yang ditetapkan 
                         ({prediction.model_used === 'MobileNetV2' ? '70%' : '50%'}).
                       </p>
                    )}
                    
                    {prediction.prediction === 'PNEUMONIA' && prediction.raw_pneumonia_score !== undefined && (
                       <p className="text-xs text-gray-400 mt-2">
                         Skor ini menunjukkan keyakinan model pada hasil <strong>PNEUMONIA</strong>, karena probabilitas mentahnya 
                         (<strong>{(prediction.raw_pneumonia_score * 100).toFixed(1)}%</strong>) berada di atas ambang batas.
                       </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {!previewImage && !isLoading && !prediction && (<p className="text-gray-400 text-center text-sm md:text-base">Unggah gambar X-Ray Anda untuk memulai.</p>)}
            {isLoading && !prediction && (<p className="text-gray-300 animate-pulse">Menganalisis gambar...</p>)}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
