import React, { Suspense, useRef, useState, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { RotateCcw, RotateCw, Download, Eye, Grid3X3, Box, Move3D } from "lucide-react";
import ModelViewer from "./ModelViewer";

export default function Model3D() {
  const [showGrid, setShowGrid] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [viewMode, setViewMode] = useState('3d');
  const [modelRotation, setModelRotation] = useState({ x: 0, y: 0, z: 0 });
  const [cameraResetFn, setCameraResetFn] = useState(null);
  const [loading, setLoading] = useState(true); // loader state
  const canvasRef = useRef();

  // 5-second loader
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const rotateModel = (axis, direction) => {
    const step = Math.PI / 6; 
    setModelRotation(prev => ({ ...prev, [axis]: prev[axis] + (direction * step) }));
  };

  const resetRotation = () => setModelRotation({ x: 0, y: 0, z: 0 });

  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'model-screenshot.png';
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  return (
    <div className="w-full h-screen bg-white relative overflow-hidden">
      
      {/* Header */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20 bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl text-center shadow-md">
        <h1 className="text-red-600 text-xl sm:text-2xl font-bold">Toggle Clamp Form C</h1>
        <p className="text-gray-700 text-sm sm:text-base">Vertical series • AL756 - 1520</p>
      </div>

      {/* 3D Canvas */}
      <Canvas
        ref={canvasRef}
        camera={{ position: [4, 4, 4], fov: 50 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        className="w-full h-full"
      >
        {/* Lights for bright, true colors */}
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 5, 5]} intensity={0.6} />
        <directionalLight position={[-5, 5, -5]} intensity={0.4} />

        {loading ? (
          <Html center>
            <div className="bg-white/80 px-6 py-4 rounded shadow-md flex flex-col items-center gap-3">
              <p className="text-gray-800 font-medium">Loading 3D Model...</p>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-red-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
          </Html>
        ) : (
          <Suspense fallback={null}>
            <ModelViewer 
              showGrid={showGrid}
              showAnnotations={showAnnotations}
              showDimensions={showDimensions}
              viewMode={viewMode}
              modelRotation={modelRotation}
              onCameraReset={setCameraResetFn}
            />
          </Suspense>
        )}
      </Canvas>

      {/* Left Panel */}
      <div className="absolute top-24 left-4 z-10 flex flex-col gap-4 p-4 bg-white/90 backdrop-blur-md rounded-2xl shadow-lg transition-all duration-300">
        
        {/* Display Toggles */}
        <div className="flex flex-col gap-2 sm:flex-row">
          {[{
            label: 'Grid', icon: Grid3X3, state: showGrid, setter: setShowGrid
          }, {
            label: 'Dimensions', icon: Box, state: showDimensions, setter: setShowDimensions
          }, {
            label: 'Annotations', icon: Eye, state: showAnnotations, setter: setShowAnnotations
          }].map(({label, icon: Icon, state, setter}) => (
            <button 
              key={label}
              onClick={() => setter(!state)}
              className={`p-3 rounded-xl transition-all duration-300 ${state ? 'bg-red-500 text-white hover:bg-red-400' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'} hover:scale-105`}
              title={label}
            >
              <Icon size={20} />
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-2">
          <button onClick={downloadImage} className="p-3 bg-red-600 hover:bg-red-500 rounded-xl text-white transition-all duration-300 hover:scale-105" title="Download Screenshot">
            <Download size={20} />
          </button>
          <button onClick={() => cameraResetFn && cameraResetFn()} className="p-3 bg-orange-500 hover:bg-orange-400 rounded-xl text-white transition-all duration-300 hover:scale-105" title="Reset Camera">
            <Move3D size={20} />
          </button>
        </div>

        {/* Rotation Controls */}
        <div className="grid grid-cols-3 gap-2 mt-2">
          <button onClick={() => rotateModel('y', -1)} className="p-3 bg-red-500 hover:bg-red-400 rounded-xl text-white transition-all duration-300 hover:scale-105"><RotateCcw size={18} /></button>
          <button onClick={() => rotateModel('x', -1)} className="p-3 bg-red-500 hover:bg-red-400 rounded-xl text-white transition-all duration-300 hover:scale-105">↑</button>
          <button onClick={() => rotateModel('y', 1)} className="p-3 bg-red-500 hover:bg-red-400 rounded-xl text-white transition-all duration-300 hover:scale-105"><RotateCw size={18} /></button>
          <button onClick={() => rotateModel('z', -1)} className="p-3 bg-red-500 hover:bg-red-400 rounded-xl text-white transition-all duration-300 hover:scale-105">↺</button>
          <button onClick={() => rotateModel('x', 1)} className="p-3 bg-red-500 hover:bg-red-400 rounded-xl text-white transition-all duration-300 hover:scale-105">↓</button>
          <button onClick={() => rotateModel('z', 1)} className="p-3 bg-red-500 hover:bg-red-400 rounded-xl text-white transition-all duration-300 hover:scale-105">↻</button>
        </div>
        <button onClick={resetRotation} className="w-full p-2 bg-red-600 hover:bg-red-500 rounded-xl text-white font-bold transition-all duration-300 text-sm mt-2 hover:scale-105">Reset Rotation</button>
      </div>

      {/* Right Panel (View Modes) */}
      <div className="absolute top-24 right-4 z-10 p-3 bg-white/90 backdrop-blur-md rounded-2xl shadow-lg text-xs text-gray-800 flex flex-col gap-2 sm:gap-3 transition-all duration-300">
        <div className="grid grid-cols-2 gap-2">
          {['front','right','top','3d'].map(mode => (
            <button 
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`p-2 rounded-xl transition-all duration-300 hover:scale-105 ${viewMode===mode ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
            >
              {mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Info */}
      <div className="absolute bottom-4 right-4 text-red-600 text-xs sm:text-sm font-medium">©2025 powered by CADENAS</div>
    </div>
  );
}
