"use client";

import { useState, useMemo } from "react";
import type { FormEvent } from "react";

export default function Home() {

  const [weight, setWeight] = useState(80);
    const [consumedProtein, setConsumedProtein] = useState(85);
    const [description, setDescription] = useState("");
    const [image, setImage] = useState<File | null>(null);
  
    const proteinFactor = 2;
  
    const targetProtein = useMemo(
      () => Math.round(weight * proteinFactor),
      [weight]
    );
  
    const remainingProtein = Math.max(
      0,
      targetProtein - consumedProtein
    );
  
    const progress = Math.min(
      100,
      (consumedProtein / targetProtein) * 100
    );
  
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
  
      if (!image) {
        alert("Debes seleccionar una foto.");
        return;
      }
  
      // TODO:
      // Enviar imagen + descripción al backend
      console.log({
        image,
        description,
      });
  
      // Simulación temporal
      const detectedProtein = 35;
  
      setConsumedProtein(
        (prev) => prev + detectedProtein
      );
  
      setDescription("");
    };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-6">
          ProteinCounter
        </h1>

        {/* Dashboard */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">
            Resumen diario
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">
                Peso (kg)
              </label>

              <input
                type="number"
                value={weight}
                min="1"
                onChange={(e) =>
                  setWeight(Number(e.target.value))
                }
                className="w-full border rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Objetivo diario
              </label>

              <div className="border rounded-lg p-2 bg-slate-50">
                {targetProtein} g
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex justify-between">
              <span>Consumido hoy</span>
              <strong>{consumedProtein} g</strong>
            </div>

            <div className="flex justify-between">
              <span>Restante</span>
              <strong>{remainingProtein} g</strong>
            </div>

            <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden">
              <div
                className="h-full bg-green-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="text-sm text-slate-600">
              {consumedProtein} / {targetProtein} g
            </div>
          </div>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">
            Analizar comida
          </h2>

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm mb-2">
                Foto del plato *
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImage(e.target.files?.[0] || null)
                }
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Descripción (opcional)
              </label>

              <textarea
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                rows={4}
                placeholder="Ej: pechuga de pollo con arroz"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-black text-white rounded-lg py-3 font-medium"
            >
              Analizar comida
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
