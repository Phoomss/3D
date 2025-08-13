import React, { Suspense, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, useGLTF, Text, Line } from "@react-three/drei";
import * as THREE from "three";
import { 
  RotateCcw, 
  Download, 
  Eye, 
  Grid3X3, 
  Box,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Move3D
} from "lucide-react";

// Toggle Clamp 3D Model from GLTF file
function ToggleClampModel({ rotation }) {
  const meshRef = useRef();
  
  // Load the actual GLTF model
  const { scene, nodes, materials } = useGLTF("/Unnamed1-FA200.gltf");
  
  useEffect(() => {
    if (scene) {
      console.log("✅ Unnamed1-FA200.gltf loaded successfully!");
      console.log("Scene:", scene);
      console.log("Nodes:", nodes ? Object.keys(nodes) : "No nodes");
      console.log("Materials:", materials ? Object.keys(materials) : "No materials");
      
      // Calculate model dimensions
      const box = new THREE.Box3().setFromObject(scene);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      
      console.log("Model dimensions:", {
        width: size.x.toFixed(2),
        height: size.y.toFixed(2),
        depth: size.z.toFixed(2)
      });
      
      // Center the model
      scene.position.copy(center.multiplyScalar(-1));
      
      // Auto-scale based on size
      const maxDimension = Math.max(size.x, size.y, size.z);
      if (maxDimension > 3) {
        const newScale = 2 / maxDimension;
        scene.scale.setScalar(newScale);
        console.log(`Model scaled to: ${newScale.toFixed(3)}`);
      } else if (maxDimension < 0.5) {
        const newScale = 2 / maxDimension;
        scene.scale.setScalar(newScale);
        console.log(`Model scaled up to: ${newScale.toFixed(3)}`);
      }
      
      // Enable shadows and optimize materials
      scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          
          // Enhance material properties for better visibility
          if (child.material) {
            if (child.material.color) {
              // Ensure materials aren't too dark
              const hsl = {};
              child.material.color.getHSL(hsl);
              if (hsl.l < 0.2) {
                child.material.color.setHSL(hsl.h, hsl.s, 0.4);
              }
            }
            child.material.metalness = child.material.metalness || 0.3;
            child.material.roughness = child.material.roughness || 0.4;
          }
        }
      });
    }
  }, [scene, nodes, materials]);
  
  useEffect(() => {
    if (meshRef.current && rotation) {
      meshRef.current.rotation.x = rotation.x;
      meshRef.current.rotation.y = rotation.y;
      meshRef.current.rotation.z = rotation.z;
    }
  }, [rotation]);
  
  if (!scene) {
    return (
      <Html center>
        <div style={{
          color: 'white', 
          background: 'rgba(0,0,0,0.8)', 
          padding: '15px 20px', 
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div style={{fontSize: '16px', marginBottom: '5px'}}>
            🔄 Loading Unnamed1-FA200.gltf
          </div>
          <div style={{fontSize: '12px', opacity: 0.7}}>
            Please wait...
          </div>
        </div>
      </Html>
    );
  }
  
  return (
    <group ref={meshRef}>
      <primitive object={scene} dispose={null} />
    </group>
  );
}

// Annotation component
function Annotation({ position, text, color = "#00ff00" }) {
  return (
    <group position={position}>
      <Html>
        <div className="annotation" style={{
          background: 'rgba(0,0,0,0.8)',
          color: color,
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '12px',
          whiteSpace: 'nowrap',
          border: `1px solid ${color}`,
          pointerEvents: 'none'
        }}>
          {text}
        </div>
      </Html>
    </group>
  );
}

// Dimension lines
function DimensionLine({ start, end, label, offset = [0, 0, 0] }) {
  const points = [
    new THREE.Vector3(...start),
    new THREE.Vector3(...end)
  ];
  
  const midPoint = new THREE.Vector3()
    .addVectors(points[0], points[1])
    .multiplyScalar(0.5)
    .add(new THREE.Vector3(...offset));
  
  return (
    <group>
      <Line
        points={points}
        color="#00ff00"
        lineWidth={2}
        dashed={false}
      />
      <Text
        position={midPoint}
        fontSize={0.1}
        color="#00ff00"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
    </group>
  );
}

// Main viewer component
function ModelViewer({ 
  showGrid, 
  showAnnotations, 
  showDimensions, 
  viewMode, 
  modelRotation,
  onCameraReset 
}) {
  const { camera } = useThree();
  
  useEffect(() => {
    if (onCameraReset) {
      onCameraReset(() => {
        camera.position.set(3, 3, 3);
        camera.lookAt(0, 0, 0);
      });
    }
  }, [camera, onCameraReset]);
  
  useEffect(() => {
    switch(viewMode) {
      case 'front':
        camera.position.set(0, 0, 5);
        camera.lookAt(0, 0, 0);
        break;
      case 'right':
        camera.position.set(5, 0, 0);
        camera.lookAt(0, 0, 0);
        break;
      case 'top':
        camera.position.set(0, 5, 0);
        camera.lookAt(0, 0, 0);
        break;
      case '3d':
        camera.position.set(3, 3, 3);
        camera.lookAt(0, 0, 0);
        break;
    }
  }, [viewMode, camera]);
  
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[-10, 5, -5]} intensity={0.5} />
      
      {/* Grid */}
      {showGrid && (
        <gridHelper args={[10, 20]} position={[0, -2, 0]} />
      )}
      
      {/* Main model */}
      <ToggleClampModel rotation={modelRotation} />
      
      {/* Annotations */}
      {showAnnotations && (
        <>
          <Annotation position={[0.8, 1.5, 0]} text="P=M10" />
          <Annotation position={[0.8, 0.5, 0]} text="D=54" />
          <Annotation position={[-1.2, -0.5, 0]} text="R=60" />
          <Annotation position={[0, -2.2, 0]} text="S=105" />
        </>
      )}
      
      {/* Dimension lines */}
      {showDimensions && (
        <>
          <DimensionLine 
            start={[0.6, 1.8, 0]} 
            end={[0.6, 1.2, 0]} 
            label="P=M10"
            offset={[0.2, 0, 0]}
          />
          <DimensionLine 
            start={[-0.8, -1, 0]} 
            end={[0.8, -1, 0]} 
            label="R=60"
            offset={[0, -0.3, 0]}
          />
        </>
      )}
      
      {/* Coordinate system */}
      <group position={[0, 0, 0]}>
        <Line points={[[0, 0, 0], [1, 0, 0]]} color="red" lineWidth={3} />
        <Line points={[[0, 0, 0], [0, 1, 0]]} color="green" lineWidth={3} />
        <Line points={[[0, 0, 0], [0, 0, 1]]} color="blue" lineWidth={3} />
        <Text position={[1.1, 0, 0]} fontSize={0.1} color="red">X</Text>
        <Text position={[0, 1.1, 0]} fontSize={0.1} color="green">Y</Text>
        <Text position={[0, 0, 1.1]} fontSize={0.1} color="blue">Z</Text>
      </group>
      
      <OrbitControls 
        enableDamping
        dampingFactor={0.05}
        minDistance={2}
        maxDistance={20}
      />
    </>
  );
}

export default function App() {
  const [showGrid, setShowGrid] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [viewMode, setViewMode] = useState('3d');
  const [modelRotation, setModelRotation] = useState({ x: 0, y: 0, z: 0 });
  const [cameraResetFn, setCameraResetFn] = useState(null);
  
  const canvasRef = useRef();
  
  // Rotation controls
  const rotateModel = (axis, direction) => {
    const step = Math.PI / 6; // 30 degrees
    setModelRotation(prev => ({
      ...prev,
      [axis]: prev[axis] + (direction * step)
    }));
  };
  
  const resetRotation = () => {
    setModelRotation({ x: 0, y: 0, z: 0 });
  };
  
  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'toggle-clamp-al756.png';
      link.href = canvas.toDataURL();
      link.click();
    }
  };
  
  return (
    <div className="w-full h-screen bg-gray-900 relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/80 to-transparent p-4">
        <h1 className="text-red-400 text-2xl font-bold mb-1">Toggle clamp Form C</h1>
        <p className="text-gray-400 text-sm mb-2">Toggle clamps - Vertical series</p>
        <div className="flex items-center gap-4">
          <div className="bg-gray-700 px-3 py-1 rounded flex items-center gap-2">
            <span className="text-white text-sm">📄 GLTF Model</span>
          </div>
          <div className="text-white text-lg font-mono">
            <span className="font-bold">AL756</span> - 1520
          </div>
        </div>
      </div>
      
      {/* 3D Canvas */}
      <Canvas
        ref={canvasRef}
        camera={{ 
          position: [4, 4, 4], 
          fov: 50,
          near: 0.1,
          far: 100
        }}
        gl={{ 
          antialias: true, 
          alpha: true,
          preserveDrawingBuffer: true 
        }}
        className="w-full h-full"
      >
        <Suspense fallback={
          <Html center>
            <div className="text-white bg-black/80 px-4 py-2 rounded">
              Loading 3D Model...
            </div>
          </Html>
        }>
          <ModelViewer 
            showGrid={showGrid}
            showAnnotations={showAnnotations}
            showDimensions={showDimensions}
            viewMode={viewMode}
            modelRotation={modelRotation}
            onCameraReset={setCameraResetFn}
          />
        </Suspense>
      </Canvas>
      
      {/* Control Panel */}
      <div className="absolute top-20 left-4 bg-black/80 backdrop-blur-sm rounded-lg p-3 z-10">
        <div className="text-white text-xs mb-2">Display</div>
        <div className="flex gap-2 mb-3">
          <button 
            onClick={() => setShowGrid(!showGrid)}
            className={`p-2 rounded text-white ${showGrid ? 'bg-green-600 hover:bg-green-500' : 'bg-gray-700 hover:bg-gray-600'}`}
            title="Toggle Grid"
          >
            <Grid3X3 size={16} />
          </button>
          <button 
            onClick={() => setShowDimensions(!showDimensions)}
            className={`p-2 rounded text-white ${showDimensions ? 'bg-green-600 hover:bg-green-500' : 'bg-gray-700 hover:bg-gray-600'}`}
            title="Toggle Dimensions"
          >
            <Box size={16} />
          </button>
          <button 
            onClick={() => setShowAnnotations(!showAnnotations)}
            className={`p-2 rounded text-white ${showAnnotations ? 'bg-green-600 hover:bg-green-500' : 'bg-gray-700 hover:bg-gray-600'}`}
            title="Toggle Annotations"
          >
            <Eye size={16} />
          </button>
        </div>
        
        <div className="text-white text-xs mb-2">Actions</div>
        <div className="flex gap-1 mb-3">
          <button 
            onClick={downloadImage}
            className="p-2 bg-blue-600 hover:bg-blue-500 rounded text-white"
            title="Download Screenshot"
          >
            <Download size={16} />
          </button>
          <button 
            onClick={() => cameraResetFn && cameraResetFn()}
            className="p-2 bg-purple-600 hover:bg-purple-500 rounded text-white"
            title="Reset Camera"
          >
            <Move3D size={16} />
          </button>
        </div>
        
        <div className="text-white text-xs mb-2">Model Rotation</div>
        <div className="grid grid-cols-3 gap-1 mb-2">
          <button 
            onClick={() => rotateModel('y', -1)}
            className="p-2 bg-orange-600 hover:bg-orange-500 rounded text-white"
            title="Rotate Left (Y-axis)"
          >
            <RotateCcw size={14} />
          </button>
          <button 
            onClick={() => rotateModel('x', -1)}
            className="p-2 bg-orange-600 hover:bg-orange-500 rounded text-white"
            title="Rotate Up (X-axis)"
          >
            ↑
          </button>
          <button 
            onClick={() => rotateModel('y', 1)}
            className="p-2 bg-orange-600 hover:bg-orange-500 rounded text-white"
            title="Rotate Right (Y-axis)"
          >
            <RotateCw size={14} />
          </button>
          <button 
            onClick={() => rotateModel('z', -1)}
            className="p-2 bg-orange-600 hover:bg-orange-500 rounded text-white"
            title="Roll Left (Z-axis)"
          >
            ↺
          </button>
          <button 
            onClick={() => rotateModel('x', 1)}
            className="p-2 bg-orange-600 hover:bg-orange-500 rounded text-white"
            title="Rotate Down (X-axis)"
          >
            ↓
          </button>
          <button 
            onClick={() => rotateModel('z', 1)}
            className="p-2 bg-orange-600 hover:bg-orange-500 rounded text-white"
            title="Roll Right (Z-axis)"
          >
            ↻
          </button>
        </div>
        <button 
          onClick={resetRotation}
          className="w-full p-2 bg-red-600 hover:bg-red-500 rounded text-white text-xs"
          title="Reset Rotation"
        >
          Reset Rotation
        </button>
      </div>
      
      {/* View Controls */}
      <div className="absolute top-20 right-4 bg-black/80 backdrop-blur-sm rounded-lg p-3 z-10">
        <div className="text-white text-sm mb-2">View</div>
        <div className="grid grid-cols-2 gap-1 text-xs">
          <button 
            onClick={() => setViewMode('front')}
            className={`p-2 rounded text-white ${viewMode === 'front' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            Front
          </button>
          <button 
            onClick={() => setViewMode('right')}
            className={`p-2 rounded text-white ${viewMode === 'right' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            Right
          </button>
          <button 
            onClick={() => setViewMode('top')}
            className={`p-2 rounded text-white ${viewMode === 'top' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            Top
          </button>
          <button 
            onClick={() => setViewMode('3d')}
            className={`p-2 rounded text-white ${viewMode === '3d' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            3D
          </button>
        </div>
      </div>
      
      {/* Bottom Info */}
      <div className="absolute bottom-4 right-4 text-blue-400 text-xs">
        ©2025 powered by CADENAS
      </div>
      
      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-black/60 rounded p-2 text-white text-xs max-w-xs">
        <div className="mb-1">📁 <strong>Model File:</strong> Unnamed1-FA200.gltf</div>
        <div className="mb-2 opacity-70">Check Console (F12) for loading status</div>
        <div className="mb-1">🔧 <strong>Enhanced Features:</strong></div>
        <div className="mb-1">• Model rotation controls (orange buttons)</div>
        <div className="mb-1">• Toggle display elements</div>
        <div className="mb-1">• Multiple camera views</div>
        <div className="mb-2">• Working screenshot download</div>
        <div className="mb-1">🖱️ <strong>Mouse Controls:</strong></div>
        <div>• Left drag: Orbit camera</div>
        <div>• Scroll: Zoom</div>
        <div>• Right drag: Pan</div>
      </div>
    </div>
  );
}