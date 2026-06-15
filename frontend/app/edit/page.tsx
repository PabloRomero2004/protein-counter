"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function EditUserData() {
  const router = useRouter();
  const [weight, setWeight] = useState(0);
  const [proteinFactor, setProteinFactor] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const settings = localStorage.getItem("protein-settings");

    if (settings) {
      const data = JSON.parse(settings);
      setWeight(data.weight ?? 80);
      setProteinFactor(data.proteinFactor ?? 2);
    }

    setLoaded(true);
  }, []);

  const handleSave = () => {
    localStorage.setItem(
      "protein-settings",
      JSON.stringify({
        weight,
        proteinFactor,
      })
    );

    router.push("/");
  };

  if (!loaded) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
        
      <div className="max-w-2xl mx-auto">

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold">
            Edit User Data
          </h1>
          <button
            onClick={() => router.push("/")}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            ← Volver
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6">

          <div className="space-y-6">

            <div>
              <label className="block text-sm font-medium mb-2">
                Peso (kg)
              </label>
              <input
                type="number"
                value={weight}
                min="1"
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Proteína por kg (g/kg)
              </label>
              <input
                type="number"
                value={proteinFactor}
                min="0.1"
                step="0.1"
                onChange={(e) =>
                  setProteinFactor(Number(e.target.value))
                }
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleSave}
                className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                Guardar cambios
              </button>
              <button
                onClick={() => router.push("/")}
                className="flex-1 bg-gray-400 text-white px-4 py-3 rounded-lg hover:bg-gray-500 transition-colors font-medium"
              >
                Cancelar
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
