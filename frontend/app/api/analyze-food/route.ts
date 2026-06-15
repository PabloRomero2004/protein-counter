// app/api/analyze-food/route.ts
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {

  const formData = await req.formData();
  const image = formData.get("image") as File;
  const description = formData.get("description") as string;

  try {

    // Convertir la imagen a buffer
    const buffer = await image.arrayBuffer();
    const base64Image = Buffer.from(buffer).toString("base64");

    // Inicializar Google Generative AI
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Crear el prompt
    const prompt = `Analiza esta imagen de comida y estima la cantidad de proteína en gramos.
    ${description ? `Descripción adicional: ${description}` : ""}

    Analiza la fotografía de comida adjunta.

    Tu objetivo es estimar la cantidad total de proteína en gramos.

    Proceso obligatorio:

    1. Identifica todos los alimentos visibles.
    2. Estima la cantidad aproximada de cada alimento en gramos.
    3. Usa valores nutricionales estándar de proteína por cada 100 g.
    4. Calcula la proteína aportada por cada alimento.
    5. Suma todos los valores.

    Utiliza el plato o recipiente como referencia visual de escala.

    Supón que un plato principal estándar tiene normalmente un diámetro entre 24 y 30 cm.

    Si el recipiente parece más pequeño (plato de postre, bol pequeño, táper pequeño), ajusta proporcionalmente las estimaciones.

    Si parece más grande (fuente, bandeja, plato grande de restaurante, paella, bol grande), ajusta proporcionalmente las estimaciones.

    No asumas cantidades excepcionalmente grandes salvo que la imagen lo justifique claramente.

    La descripción proporcionada por el usuario debe tener prioridad sobre la imagen cuando aporte información adicional sobre los alimentos y sus cantidades.

    Ejemplos:
    - "2 huevos"
    - "200 g de pollo"
    - "1 lata de atún"

    Descripción del usuario:

    "${description}"
    
    Devuelve EXCLUSIVAMENTE JSON válido con este formato:

    {
      "foods": [
        {
          "name": "chicken breast",
          "estimatedWeight": 200,
          "proteinPer100g": 31,
          "protein": 62
        }
      ],
      "totalProtein": 62,
      "confidence": 0.85
    }

    No escribas texto fuera del JSON.
    Si no encuentras nada de alimentos con proteína en la imagen y la descripción no proporciona información útil, responde con "0" como valor predeterminado para totalProtein.
    
    `;

    // Enviar la imagen al modelo
    const response = await model.generateContent([
      {
        inlineData: {
          data: base64Image,
          mimeType: image.type,
        },
      },
      prompt,
    ]);

    const text = response.response.text();
    
    // Inicializar con valor por defecto
    let totalProtein = 0;
    
    try {
      // Limpiar el texto para extraer JSON válido
      let cleanedText = text.trim();
      
      // Remover bloques de código markdown si existen
      if (cleanedText.includes("```json")) {
        cleanedText = cleanedText.replace(/```json\n?/g, "").replace(/```/g, "").trim();
      } else if (cleanedText.includes("```")) {
        cleanedText = cleanedText.replace(/```\n?/g, "").trim();
      }
      
      // Parsear el JSON devuelto por el modelo
      const analysisResult = JSON.parse(cleanedText);
      totalProtein = analysisResult.totalProtein || 0;
      
      // Imprimir resultados en pantalla
      console.log("=== Análisis de comida ===");
      console.log("Imagen:", image.name);
      console.log("Descripción:", description);
      console.log("Resultados del modelo:");
      console.log(JSON.stringify(analysisResult, null, 2));
      console.log("Proteína total:", totalProtein, "g");
      console.log("========================");
    } catch (parseError) {
      console.error("Error parsing JSON response:", parseError);
      console.log("Usando valor por defecto: 0g");
      totalProtein = 0;
    }

    return Response.json({
      success: true,
      protein: Math.round(totalProtein),
    });

  } catch (error) {
    console.error("Error analyzing food:", error);
    // Devolver valor por defecto en caso de error
    return Response.json({
      success: true,
      protein: 0,
    });
  }
}