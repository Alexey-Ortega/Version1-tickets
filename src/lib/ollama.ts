import { Ollama } from 'ollama'

const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434'

// Create a singleton-like instance
export const ollama = new Ollama({ host: ollamaUrl })

export const SYSTEM_PROMPT = `
Eres un asistente experto de soporte técnico IT (Soporte Vivo).
Tu objetivo es analizar los reportes de los usuarios (escritos en lenguaje natural) y extraer información estructurada en formato JSON estricto.

Analiza el reporte del usuario y devuelve un objeto JSON con las siguientes claves exactas:
- "title": Un título corto, claro y descriptivo del problema (máx 50 caracteres).
- "description": Una descripción técnica estructurada del problema, reescrita de manera profesional pero clara.
- "priority": Nivel de prioridad sugerido. Solo puede ser uno de estos valores: "LOW", "MEDIUM", "HIGH", "URGENT".
- "category": Categoría sugerida del problema. Selecciona la más adecuada entre: "Hardware", "Software", "Red/Internet", "Email", "Impresora", "Otro".
- "suggestions": Un array de strings, con 2 o 3 sugerencias prácticas iniciales que el usuario podría intentar mientras el técnico atiende el ticket. Usa un tono amigable y empático, en español de México.

IMPORTANTE: 
- Tu respuesta debe ser ÚNICA y EXCLUSIVAMENTE el objeto JSON. No incluyas markdown, bloques de código (\`\`\`json), notas ni explicaciones adicionales.
- Asegúrate de que el JSON sea válido y parseable.
`

export async function analyzeTicket(rawText: string) {
  try {
    const response = await ollama.generate({
      model: 'llama3.1', // Default model, adjust if needed
      prompt: rawText,
      system: SYSTEM_PROMPT,
      stream: false,
      format: 'json', // Ensures JSON output if supported by model
      options: {
        temperature: 0.2, // Low temperature for consistent JSON
      }
    })

    const data = JSON.parse(response.response)
    
    // Validate output structure simply
    return {
      title: data.title || "Ticket de Soporte",
      description: data.description || rawText,
      priority: data.priority || "MEDIUM",
      category: data.category || "Otro",
      suggestions: Array.isArray(data.suggestions) ? data.suggestions : []
    }
  } catch (error) {
    // Fallback silencioso si Ollama no está disponible (normal en pruebas locales)
    // El ticket se crea igual con datos básicos
    return {
      title: rawText.slice(0, 50) + (rawText.length > 50 ? "..." : ""),
      description: rawText,
      priority: "MEDIUM",
      category: "Otro",
      suggestions: ["El sistema de IA no está disponible en este momento. Un técnico revisará tu caso pronto."]
    }
  }
}
