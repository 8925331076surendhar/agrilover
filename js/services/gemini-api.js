/**
 * Service: Gemini API Integration
 * Handles image analysis requests to Google Gemini 1.5 Flash
 */

window.GeminiService = {
    /**
     * Analyze an image using Gemini
     * Includes auto-retry logic if the configured model is not found (404)
     * @param {File} imageFile - The image file to analyze
     * @returns {Promise<Object>} - The structured analysis result
     */
    analyzeImage: async function (imageFile) {
        if (!window.CONFIG || !window.CONFIG.GEMINI_API_KEY) {
            throw new Error("API Key not found in CONFIG");
        }

        try {
            const base64Image = await this.fileToBase64(imageFile);

            // Specialized Prompt for Paddy/Rice Agriculture
            const prompt = `
                Act as an expert Agronomist specializing in Paddy (Rice) Farming.
                Analyze this image carefully.
                
                1. Identify if showing: "Paddy Disease", "Pest Attack", "Nutrient Deficiency", "Healthy Crop", or "Unknown/Not Crop".
                2. If problem found, specifically identify: "Brown Spot", "Blast", "Leaf Blight", "Stem Borer", "Hispa", etc.
                
                Provide output in strict JSON:
                {
                    "type": "Disease" | "Pest" | "Healthy" | "Other",
                    "name": "Specific Diagnosis Name",
                    "severity": "Low" | "Medium" | "High",
                    "problem": "Brief description of the issue (e.g., Fungal infection causing spots)",
                    "solution": "Specific pesticide/treatment (e.g., Spray Tricyclazole 75 WP)",
                    "confidence": 0-100
                }
            `;

            const requestBody = {
                contents: [{
                    parts: [
                        { text: prompt },
                        {
                            inline_data: {
                                mime_type: imageFile.type,
                                data: base64Image
                            }
                        }
                    ]
                }],
                generationConfig: {
                    response_mime_type: "application/json"
                }
            };

            // Attempt 1: Use Configured URL
            let currentUrl = window.CONFIG.GEMINI_API_URL;
            let response = await fetch(`${currentUrl}?key=${window.CONFIG.GEMINI_API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            });

            // If 404 (Model not found), try to auto-discover a working model
            if (response.status === 404) {
                console.warn("🔻 Model not found. Attempting auto-discovery...");
                const newModelUrl = await this.findValidModel();

                if (newModelUrl) {
                    console.log(`✅ Switching to detected model: ${newModelUrl}`);
                    window.CONFIG.GEMINI_API_URL = newModelUrl; // Update for future calls

                    // Retry with new URL
                    response = await fetch(`${newModelUrl}?key=${window.CONFIG.GEMINI_API_KEY}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(requestBody)
                    });
                }
            }

            if (!response.ok) {
                const errContext = await response.text();

                // Special handling for Quota Exceeded
                if (response.status === 429) {
                    throw { status: 429, message: "Quota Exceeded" };
                }

                throw new Error(`Gemini API Error: ${response.status} - ${errContext}`);
            }

            const data = await response.json();

            // Handle cases where model refuses to answer (Safety blocks)
            if (!data.candidates || !data.candidates[0].content) {
                throw new Error("Gemini declined to analyze this image (Safety/Policy).");
            }

            const textResponse = data.candidates[0].content.parts[0].text;
            return JSON.parse(textResponse);

        } catch (error) {
            console.error("Gemini Analysis Failed:", error);
            throw error;
        }
    },

    /**
     * Auto-discover a valid model for this API key
     */
    findValidModel: async function () {
        try {
            const key = window.CONFIG.GEMINI_API_KEY;
            const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;

            const response = await fetch(listUrl);
            if (!response.ok) return null;

            const data = await response.json();

            // Find first model that supports 'generateContent'
            // Prefer 'flash' or 'pro' if available
            const validModels = data.models.filter(m =>
                m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")
            );

            if (validModels.length === 0) return null;

            // Priority Selection: Flash > Pro > Any
            let bestModel = validModels.find(m => m.name.includes('flash')) ||
                validModels.find(m => m.name.includes('pro')) ||
                validModels[0];

            // Construct generateContent URL
            // name example: "models/gemini-1.5-flash"
            return `https://generativelanguage.googleapis.com/v1beta/${bestModel.name}:generateContent`;

        } catch (e) {
            console.error("Auto-discovery failed:", e);
            return null;
        }
    },

    /**
     * Helper to convert File to Base64 (minus header)
     */
    fileToBase64: function (file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
                const base64String = reader.result.split(',')[1];
                resolve(base64String);
            };
            reader.onerror = (error) => reject(error);
        });
    }
};
