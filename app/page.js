"use client";
import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Activity, Calendar, User, FileText, Phone, AlertCircle, CheckCircle, Clock, Award, Plus, Search, MessageCircle, Camera, Upload, X, Trash2, Download } from "lucide-react";

export default function Home() {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showImageOptions, setShowImageOptions] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [patientRecords, setPatientRecords] = useState([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [manualEntry, setManualEntry] = useState({
    name: "",
    age: "",
    symptoms: "",
    duration: ""
  });
  
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);

  // Load saved records from localStorage on component mount
  useEffect(() => {
    const savedRecords = localStorage.getItem('patientRecords');
    if (savedRecords) {
      setPatientRecords(JSON.parse(savedRecords));
    }
  }, []);

  // Save records to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('patientRecords', JSON.stringify(patientRecords));
  }, [patientRecords]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startRecording = () => {
    // Check if browser supports speech recognition
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError("Your browser doesn't support speech recognition. Please use Chrome or Edge.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = "hi-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setRecording(true);
      setError(null);
      setTranscript("");
    };

    recognition.onresult = async (e) => {
      const text = e.results[0][0].transcript;
      setTranscript(text);
      setLoading(true);

      try {
        // Call your API endpoint
        const res = await fetch("/api/voice-to-record", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript: text }),
        });

        if (!res.ok) {
          throw new Error(`API error: ${res.status}`);
        }

        const data = await res.json();
        console.log("API Response:", data); // Debug log
        
        // Add timestamp and source to the data
        const newRecord = {
          ...data,
          id: Date.now(),
          timestamp: new Date().toLocaleString(),
          source: "voice",
          transcript: text // Save the original transcript
        };
        
        setResult(newRecord);
        setPatientRecords(prev => [newRecord, ...prev]);
        
      } catch (err) {
        console.error("Error calling API:", err);
        setError("Failed to process voice recording. Please try again.");
      } finally {
        setLoading(false);
        setRecording(false);
      }
    };

    // recognition.onerror = (event) => {
    //   console.error("Speech recognition error:", event.error);
    //   setError(`Speech recognition error: ${event.error}`);
    //   setRecording(false);
    // };

    recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
  
    if (event.error === "no-speech") {
      setError("No speech detected. Please speak clearly into your mic and try again.");
    } else if (event.error === "not-allowed") {
      setError("Microphone blocked. Please allow microphone access in Chrome settings.");
    } else if (event.error === "network") {
      setError("Network error. Check your internet connection.");
    } else {
      setError(`Speech error: ${event.error}. Please try again.`);
    }
    setRecording(false);
    };

    recognition.onend = () => {
      setRecording(false);
    };

    recognition.start();

    // Auto-stop after 10 seconds
    setTimeout(() => {
      recognition.stop();
    }, 10000);
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // You can also use the same API for manual entries
      const symptomsText = `${manualEntry.symptoms} for ${manualEntry.duration}`;
      
      const res = await fetch("/api/voice-to-record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          transcript: `Patient ${manualEntry.name}, age ${manualEntry.age}, has ${symptomsText}` 
        }),
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const data = await res.json();
      
      const newRecord = {
        ...data,
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        source: "manual",
        name: manualEntry.name || data.name,
        age: manualEntry.age || data.age,
        symptoms: manualEntry.symptoms.split(",").map(s => s.trim()).filter(s => s) || data.symptoms,
        duration: manualEntry.duration || data.duration
      };
      
      setResult(newRecord);
      setPatientRecords(prev => [newRecord, ...prev]);
      setShowForm(false);
      setManualEntry({ name: "", age: "", symptoms: "", duration: "" });
      
    } catch (err) {
      console.error("Error creating manual entry:", err);
      setError("Failed to create manual entry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
      setShowImageOptions(false);
      setImagePreview(null);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Failed to access camera. Please check permissions.");
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw video frame to canvas
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Get base64 image data (without the data:image/jpeg;base64 prefix)
      const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      const base64Data = imageDataUrl.split(',')[1];
      
      // Show preview
      setImagePreview(imageDataUrl);
      
      // Analyze the image
      analyzeImage(base64Data, 'camera');
      
      // Stop camera stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      setShowCamera(false);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setImageLoading(true);
      
      // Show preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageDataUrl = e.target.result;
        setImagePreview(imageDataUrl);
        
        // Extract base64 data (remove the data:image/jpeg;base64 prefix)
        const base64Data = imageDataUrl.split(',')[1];
        
        // Analyze image
        analyzeImage(base64Data, 'upload');
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (base64Data, source) => {
    setImageLoading(true);
    setError(null);
    
    try {
      const res = await fetch("/api/analyze-image", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json" 
        },
        body: JSON.stringify({ 
          imageBase64: base64Data 
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `API error: ${res.status}`);
      }

      const imageResult = await res.json();
      console.log("Image Analysis Result:", imageResult);
      
      handleImageResult(imageResult, source);
      
    } catch (err) {
      console.error("Error analyzing image:", err);
      setError("Failed to analyze image: " + err.message);
    } finally {
      setImageLoading(false);
      setShowImageOptions(false);
    }
  };

  const handleImageResult = (imageResult, source) => {
    // Map the API response to our expected format
    const woundData = {
      wound_analysis: imageResult.condition || "Wound detected",
      wound_severity: imageResult.severity || "MILD",
      wound_type: imageResult.wound_type || "Skin condition",
      wound_description: imageResult.condition || "Wound condition detected",
      treatment_recommendations: imageResult.recommendation || "Clean and monitor the wound",
      referral_needed: imageResult.referral_needed || imageResult.severity === "SEVERE",
      severity_level: imageResult.severity
    };

    // Merge image analysis into patient record
    if (result) {
      const updatedResult = {
        ...result,
        ...woundData,
        hasWoundImage: true,
        imageSource: source,
        imagePreview: imagePreview,
        triage: mapSeverityToTriage(imageResult.severity),
        referral: imageResult.referral_needed || imageResult.severity === "SEVERE"
      };
      
      setResult(updatedResult);
      
      // Update the record in patientRecords as well
      setPatientRecords(prev => 
        prev.map(record => 
          record.id === result.id ? updatedResult : record
        )
      );
      
    } else {
      // If no active patient record, create a new one with wound data
      const newRecord = {
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        source: "image",
        imageSource: source,
        name: "Wound Assessment",
        age: "Unknown",
        symptoms: [woundData.wound_type || "Wound/Injury"],
        duration: "Just now",
        language: "N/A",
        triage: mapSeverityToTriage(imageResult.severity),
        referral: imageResult.referral_needed || imageResult.severity === "SEVERE",
        summary: `Wound analysis: ${woundData.wound_analysis}`,
        ...woundData,
        hasWoundImage: true,
        imagePreview: imagePreview
      };
      
      setResult(newRecord);
      setPatientRecords(prev => [newRecord, ...prev]);
    }
  };

  const mapSeverityToTriage = (severity) => {
    switch(severity?.toUpperCase()) {
      case "SEVERE":
        return "HIGH";
      case "MODERATE":
        return "MEDIUM";
      case "MILD":
      default:
        return "LOW";
    }
  };

  const cancelCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
    setImagePreview(null);
  };

  const clearImagePreview = () => {
    setImagePreview(null);
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Clear all records
  const clearAllRecords = () => {
    if (window.confirm('Are you sure you want to delete ALL patient records? This action cannot be undone.')) {
      setPatientRecords([]);
      setResult(null);
      localStorage.removeItem('patientRecords');
      setError(null);
    }
  };

  // Delete single record
  const deleteRecord = (id) => {
    setRecordToDelete(id);
    setShowClearConfirm(true);
  };

  const confirmDelete = () => {
    if (recordToDelete) {
      setPatientRecords(prev => prev.filter(record => record.id !== recordToDelete));
      
      // If the deleted record is currently viewed, clear the result
      if (result && result.id === recordToDelete) {
        setResult(null);
      }
      
      setShowClearConfirm(false);
      setRecordToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowClearConfirm(false);
    setRecordToDelete(null);
  };

  // Export records as JSON
  const exportRecords = () => {
    const dataStr = JSON.stringify(patientRecords, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `medilink-records-${new Date().toISOString().slice(0,10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const triageConfig = {
    LOW: {
      color: "bg-emerald-100 text-emerald-700 border-emerald-300",
      icon: CheckCircle,
      label: "Low Priority"
    },
    MEDIUM: {
      color: "bg-amber-100 text-amber-700 border-amber-300",
      icon: Clock,
      label: "Medium Priority"
    },
    HIGH: {
      color: "bg-rose-100 text-rose-700 border-rose-300",
      icon: AlertCircle,
      label: "High Priority - Urgent"
    },
  };

  const TriageBadge = ({ level }) => {
    const config = triageConfig[level] || triageConfig.LOW;
    const Icon = config.icon;
    return (
      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${config.color} font-semibold`}>
        <Icon size={18} />
        <span>{config.label}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-purple-100 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-xl shadow-md">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  MediLink Pro
                </h1>
                <p className="text-sm text-gray-500">Smart Rural Health Assistant</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-purple-50 rounded-full transition-colors">
                <Search className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-purple-50 rounded-full transition-colors">
                <MessageCircle className="w-5 h-5 text-gray-600" />
              </button>
              <div className="h-8 w-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full shadow-md"></div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto text-rose-500 hover:text-rose-700">×</button>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showClearConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Confirm Deletion</h3>
              <p className="text-gray-600 mb-4">
                Are you sure you want to delete this patient record? This action cannot be undone.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Stats with Clear Options */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: User, label: "Today's Patients", value: patientRecords.length.toString(), color: "blue" },
            { icon: Clock, label: "Critical Cases", value: patientRecords.filter(r => r.triage === "HIGH").length.toString(), color: "rose" },
            { icon: Camera, label: "Wound Images", value: patientRecords.filter(r => r.hasWoundImage).length.toString(), color: "purple" },
            { icon: CheckCircle, label: "Completed", value: patientRecords.filter(r => r.triage !== "HIGH").length.toString(), color: "emerald" },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3">
                <div className={`p-2 bg-${stat.color}-50 rounded-lg`}>
                  <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-xl font-bold text-gray-800">{stat.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Action Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-1">Patient Assessment</h2>
              <p className="text-gray-500 text-sm">Record voice, add manual entry, or analyze wound images</p>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setShowForm(!showForm)}
                disabled={loading || imageLoading}
                className="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors disabled:opacity-50"
              >
                <FileText size={20} />
                Manual Entry
              </button>
              
              <button
                onClick={() => setShowImageOptions(!showImageOptions)}
                disabled={loading || imageLoading}
                className="flex items-center gap-2 px-6 py-3 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-xl font-medium transition-colors disabled:opacity-50"
              >
                <Camera size={20} />
                Wound Analysis
              </button>
              
              <button
                onClick={startRecording}
                disabled={recording || loading || imageLoading}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105 ${
                  recording 
                    ? "bg-rose-500 hover:bg-rose-600 text-white animate-pulse"
                    : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
                } disabled:opacity-50 disabled:hover:scale-100`}
              >
                {recording ? (
                  <>
                    <MicOff size={20} />
                    Recording... (10s)
                  </>
                ) : loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                    Processing
                  </>
                ) : (
                  <>
                    <Mic size={20} />
                    Start Recording
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Hidden canvas for image capture */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Image Options Menu */}
          {showImageOptions && !showCamera && !imagePreview && (
            <div className="mt-6 p-6 bg-gray-50 rounded-xl border border-gray-200">
              <h3 className="font-semibold text-gray-800 mb-4">Wound Image Analysis</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={startCamera}
                  className="p-6 bg-white rounded-xl border-2 border-dashed border-purple-300 hover:border-purple-500 hover:bg-purple-50 transition-all flex flex-col items-center gap-3"
                >
                  <Camera size={32} className="text-purple-600" />
                  <span className="font-medium text-gray-700">Take Photo with Camera</span>
                  <span className="text-sm text-gray-500">Use device camera to capture wound</span>
                </button>
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-6 bg-white rounded-xl border-2 border-dashed border-blue-300 hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center gap-3"
                >
                  <Upload size={32} className="text-blue-600" />
                  <span className="font-medium text-gray-700">Upload Image</span>
                  <span className="text-sm text-gray-500">Select from device gallery</span>
                </button>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                onClick={() => setShowImageOptions(false)}
                className="mt-4 text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Camera View */}
          {showCamera && (
            <div className="mt-6 p-4 bg-gray-900 rounded-xl">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full rounded-lg"
              />
              
              <div className="flex justify-center gap-4 mt-4">
                <button
                  onClick={captureImage}
                  disabled={imageLoading}
                  className="px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50"
                >
                  {imageLoading ? 'Analyzing...' : 'Capture & Analyze'}
                </button>
                <button
                  onClick={cancelCamera}
                  className="px-6 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Image Preview with Loading State */}
          {imagePreview && !showCamera && (
            <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <div className="flex items-start gap-4">
                <img src={imagePreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-2">Image ready for analysis</p>
                  {imageLoading ? (
                    <div className="flex items-center gap-2 text-purple-600">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-purple-600 border-t-transparent" />
                      <span>Analyzing image with AI...</span>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={clearImagePreview}
                        className="text-sm text-rose-600 hover:text-rose-700"
                      >
                        Remove image
                      </button>
                      <button
                        onClick={() => setShowImageOptions(true)}
                        className="text-sm text-blue-600 hover:text-blue-700"
                      >
                        Try another image
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Manual Entry Form */}
          {showForm && (
            <form onSubmit={handleManualSubmit} className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <h3 className="font-semibold text-gray-800 mb-4">Manual Patient Entry</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Patient Name"
                  value={manualEntry.name}
                  onChange={(e) => setManualEntry({...manualEntry, name: e.target.value})}
                  className="p-3 border border-gray-400 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-white text-gray-900 placeholder-gray-500 font-medium w-full"
                  required
                />
                <input
                  type="number"
                  placeholder="Age"
                  value={manualEntry.age}
                  onChange={(e) => setManualEntry({...manualEntry, age: e.target.value})}
                  className="p-3 border border-gray-400 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-white text-gray-900 placeholder-gray-500 font-medium w-full"
                  required
                />
                <input
                  type="text"
                  placeholder="Symptoms (comma separated)"
                  value={manualEntry.symptoms}
                  onChange={(e) => setManualEntry({...manualEntry, symptoms: e.target.value})}
                  className="p-3 border border-gray-400 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-white text-gray-900 placeholder-gray-500 font-medium w-full md:col-span-2"
                  required
                />
                <input
                  type="text"
                  placeholder="Duration (e.g., 3 days)"
                  value={manualEntry.duration}
                  onChange={(e) => setManualEntry({...manualEntry, duration: e.target.value})}
                  className="p-3 border border-gray-400 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none bg-white text-gray-900 placeholder-gray-500 font-medium w-full"
                  required
                />
              </div>
              <div className="flex gap-3 mt-4">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Create Record"}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowForm(false)} 
                  disabled={loading}
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Transcript */}
        {transcript && (
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Mic size={16} className="text-purple-600" />
              <p className="text-sm font-medium text-gray-500">Voice Transcript:</p>
            </div>
            <p className="text-gray-800 italic">"{transcript}"</p>
          </div>
        )}

        {/* Result Card - Current Patient */}
        {result && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-8">
            {/* Header with Triage and Delete Option */}
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <TriageBadge level={result.triage} />
                
                <div className="flex items-center gap-2">
                  {result.triage === "HIGH" && (
                    <div className="flex items-center gap-2 bg-rose-50 text-rose-700 px-4 py-2 rounded-lg border border-rose-200">
                      <Phone size={18} />
                      <span className="text-sm font-medium">Emergency alert</span>
                    </div>
                  )}
                  <button
                    onClick={() => deleteRecord(result.id)}
                    className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete this record"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Patient Info */}
            <div className="p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 rounded-xl shadow-md">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{result.name}</h2>
                  <p className="text-gray-500">{result.age} years • {result.language || "Hindi/English"}</p>
                  <div className="flex gap-2 mt-1">
                    {result.source === "voice" && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">🎤 Voice</span>
                    )}
                    {result.source === "image" && (
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                        📸 {result.imageSource === 'camera' ? 'Camera' : 'Uploaded'} Image
                      </span>
                    )}
                    {result.hasWoundImage && (
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">🏥 Wound Analysis</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Symptoms Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1 flex items-center gap-1">
                    <Activity size={14} /> Symptoms
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.symptoms?.map((symptom, idx) => (
                      <span key={idx} className="px-3 py-1 bg-white border border-gray-200 rounded-full text-sm text-gray-700">
                        {symptom}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1 flex items-center gap-1">
                    <Calendar size={14} /> Duration
                  </p>
                  <p className="text-gray-800 font-medium">{result.duration}</p>
                </div>
              </div>

              {/* Wound Analysis Section */}
              {result.wound_analysis && (
                <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-xl">
                  <h3 className="font-semibold text-purple-800 mb-3 flex items-center gap-2">
                    <Camera size={18} />
                    Wound Analysis Results
                  </h3>
                  
                  {result.imagePreview && (
                    <div className="mb-4">
                      <img 
                        src={result.imagePreview} 
                        alt="Wound" 
                        className="max-w-xs rounded-lg border-2 border-purple-200"
                      />
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-purple-600">Condition</p>
                      <p className="text-gray-800 font-medium">{result.wound_analysis}</p>
                    </div>
                    <div>
                      <p className="text-sm text-purple-600">Severity</p>
                      <p className={`font-medium ${
                        result.wound_severity === "SEVERE" ? "text-rose-600" :
                        result.wound_severity === "MODERATE" ? "text-amber-600" :
                        "text-emerald-600"
                      }`}>
                        {result.wound_severity}
                      </p>
                    </div>
                    {result.wound_type && (
                      <div>
                        <p className="text-sm text-purple-600">Wound Type</p>
                        <p className="text-gray-800 font-medium">{result.wound_type}</p>
                      </div>
                    )}
                  </div>
                  
                  {result.wound_description && (
                    <div className="mt-3">
                      <p className="text-sm text-purple-600">Description</p>
                      <p className="text-gray-700">{result.wound_description}</p>
                    </div>
                  )}
                  
                  {result.treatment_recommendations && (
                    <div className="mt-3">
                      <p className="text-sm text-purple-600">Treatment Recommendations</p>
                      <p className="text-gray-700">{result.treatment_recommendations}</p>
                    </div>
                  )}
                  
                  {result.referral_needed && (
                    <div className="mt-3 p-2 bg-amber-100 rounded-lg">
                      <p className="text-sm text-amber-700 font-medium">
                        ⚠️ Referral to specialist recommended
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Summary */}
              <div className="bg-purple-50 border border-purple-100 rounded-xl p-4 mb-6">
                <p className="text-sm font-medium text-purple-800 mb-1">Clinical Summary</p>
                <p className="text-gray-700">{result.summary}</p>
              </div>

              {/* Referral Status */}
              <div className={`p-4 rounded-xl border ${
                result.referral 
                  ? "bg-amber-50 border-amber-200" 
                  : "bg-emerald-50 border-emerald-200"
              }`}>
                <div className="flex items-center gap-2">
                  {result.referral ? (
                    <AlertCircle size={20} className="text-amber-600" />
                  ) : (
                    <CheckCircle size={20} className="text-emerald-600" />
                  )}
                  <p className={`font-medium ${
                    result.referral ? "text-amber-700" : "text-emerald-700"
                  }`}>
                    {result.referral 
                      ? "⚠️ Specialist referral recommended" 
                      : "✅ Can be managed at primary care"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Records with Clear Options */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Recent Patient Records</h3>
            <div className="flex items-center gap-2">
              {patientRecords.length > 0 && (
                <>
                  <span className="text-sm text-gray-500">{patientRecords.length} total records</span>
                  <button
                    onClick={exportRecords}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Export records"
                  >
                    <Download size={18} />
                  </button>
                  <button
                    onClick={clearAllRecords}
                    className="p-2 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Clear all records"
                  >
                    <Trash2 size={18} />
                  </button>
                </>
              )}
            </div>
          </div>
          
          {patientRecords.length === 0 ? (
            <div className="bg-white rounded-xl p-8 text-center border border-gray-100">
              <div className="inline-block p-4 bg-gray-100 rounded-full mb-3">
                <FileText className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-2">No patient records yet</p>
              <p className="text-sm text-gray-400">Start by recording a voice note, adding a manual entry, or analyzing a wound image</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {patientRecords.map((record) => (
                <div key={record.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative group">
                  <button
                    onClick={() => deleteRecord(record.id)}
                    className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    title="Delete this record"
                  >
                    <Trash2 size={14} />
                  </button>
                  
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                      <User className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{record.name}</p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-gray-500">{record.age} yrs</p>
                        <span className="text-xs text-gray-400">•</span>
                        <p className="text-xs text-gray-500">{record.timestamp}</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                    {record.symptoms?.join(", ")} • {record.duration}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      record.triage === "HIGH" ? "bg-rose-100 text-rose-700" :
                      record.triage === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                      "bg-emerald-100 text-emerald-700"
                    }`}>
                      {record.triage}
                    </span>
                    <div className="flex items-center gap-2">
                      {record.source === "voice" && <Mic size={14} className="text-blue-400" />}
                      {record.hasWoundImage && (
                        <Camera size={14} className={record.imageSource === 'camera' ? 'text-purple-400' : 'text-blue-400'} />
                      )}
                      <button 
                        onClick={() => setResult(record)}
                        className="text-purple-600 text-sm hover:text-purple-700 font-medium"
                      >
                        View →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Add New Record Card */}
              <div 
                onClick={() => setShowForm(true)}
                className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 border border-dashed border-purple-200 flex items-center justify-center hover:from-purple-100 hover:to-blue-100 transition-colors cursor-pointer"
              >
                <Plus className="w-6 h-6 text-purple-600" />
                <span className="ml-2 text-purple-600 font-medium">New Record</span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}