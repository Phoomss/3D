import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import ModelViewer from "./ModelViewer"; // import component 3D ของคุณ
import Model3D from "./Model3D";

const product = {
  id: 5,
  name: "FA 200",
  description:
    "The most popular Latch Type clamp is supplied with latch plate. Dipped red vinyl handle grip provided for secure holding purpose. Stainless steel model also available.",
  image: "/products/FA200.jpg",
  category: "Latch Type Clamp",
  specs: {
    inch: {
      HoldingCapacity: "450 lbs",
      DrawingMovement: "1.5 in",
      Weight: "1.8 lbs",
    },
    metric: {
      HoldingCapacity: "2000 N",
      DrawingMovement: "38 mm",
      Weight: "0.8 kg",
    },
  },
};

export default function App() {
  const [unit, setUnit] = useState("inch");
  const [show3D, setShow3D] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 relative">
      {/* Back Button */}
      <button
        onClick={() => alert("Go back!")}
        className="flex items-center text-gray-600 hover:text-red-500 mb-8"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Back to Products
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Product Image */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden relative">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-[400px] object-cover"
          />
          {/* 3D Model Button */}
          <button
            onClick={() => setShow3D(true)}
            className="absolute bottom-4 right-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500"
          >
            View 3D Model
          </button>
        </div>

        {/* Product Info */}
        <div className="flex flex-col justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-3">
              {product.name}
            </h1>
            <p className="text-gray-600 leading-relaxed mb-6">
              {product.description}
            </p>
            <p className="text-sm text-gray-400 mb-5">
              Category: {product.category}
            </p>

            {/* Unit Switch */}
            <div className="flex space-x-4 mb-5">
              <button
                className={`px-4 py-2 rounded-lg ${
                  unit === "inch"
                    ? "bg-red-500 text-white"
                    : "bg-gray-200 text-gray-600"
                }`}
                onClick={() => setUnit("inch")}
              >
                Inch
              </button>
              <button
                className={`px-4 py-2 rounded-lg ${
                  unit === "metric"
                    ? "bg-red-500 text-white"
                    : "bg-gray-200 text-gray-600"
                }`}
                onClick={() => setUnit("metric")}
              >
                Metric
              </button>
            </div>

            {/* Specifications */}
            <div className="bg-gray-50 p-4 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-700 mb-3">
                Specifications ({unit === "inch" ? "Inch" : "Metric"})
              </h2>
              <ul className="space-y-2 text-gray-600">
                {Object.entries(product.specs[unit]).map(([key, value]) => (
                  <li key={key}>
                    {key}: {value}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Model Modal */}
      {show3D && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="relative w-full max-w-5xl h-[600px] bg-gray-900 rounded-xl shadow-lg">
            <button
              onClick={() => setShow3D(false)}
              className="absolute top-4 right-4 px-3 py-1 bg-red-500 rounded text-white hover:bg-red-600 z-10"
            >
              Close
            </button>
            <Model3D/>
          </div>
        </div>
      )}
    </div>
  );
}
