"use client";

import "./globals.css";
import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";

export default function Home() {

    const router = useRouter();
    const [weight, setWeight] = useState(0);
    const [consumedProtein, setConsumedProtein] = useState(0);
    const [description, setDescription] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const [proteinFactor, setProteinFactor] = useState(0);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
      const settings = localStorage.getItem("protein-settings");

      if (settings) {
        const data = JSON.parse(settings);

        setWeight(data.weight ?? 80);
        setProteinFactor(data.proteinFactor ?? 2);
      }

      const daily = localStorage.getItem("protein-daily");

      if (daily) {
        const data = JSON.parse(daily);

        const today = new Date()
          .toISOString()
          .split("T")[0];

        if (data.date === today) {
          setConsumedProtein(data.consumedProtein ?? 0);
        }
      }

      setLoaded(true);
    }, []);


    useEffect(() => {

      if (!loaded) return;

      localStorage.setItem(
        "protein-settings",
        JSON.stringify({
          weight,
          proteinFactor,
        })
      );

      const today = new Date()
        .toISOString()
        .split("T")[0];

      localStorage.setItem(
        "protein-daily",
        JSON.stringify({
          date: today,
          consumedProtein,
        })
      );

    }, [weight, proteinFactor, consumedProtein, loaded]);


    
  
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
  
      const formData = new FormData();

      formData.append("image", image);
      formData.append("description", description);

      const response = await fetch(
        "/api/analyze-food",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();
  
      setConsumedProtein(
        (prev) => prev + data.protein
      );
  
      setDescription("");
    };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold">
            ProteinCounter
          </h1>
          <button
            onClick={() => router.push("/edit")}
            className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            Edit user data
          </button>
        </div>

        {/* Dashboard */}
        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">
            Resumen diario
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm mb-2">
                Peso (kg)
              </label>

              <div className="p-2">
                {weight} kg
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2">
                Proteína (g/kg)
              </label>

              <div className="p-2">
                {proteinFactor} g/kg
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2">
                Objetivo diario (g)
              </label>

              <div className="p-2">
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
                Foto del plato (obligatorio)
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setImage(e.target.files?.[0] || null)
                }
                className="w-full border rounded-lg p-2 cursor-pointer"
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
