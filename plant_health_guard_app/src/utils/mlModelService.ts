export interface MlPredictionItem {
  label: string;
  confidence: number;
}

export interface MlPredictionResponse {
  mode: 'leaf' | 'fruit_veg';
  top_prediction: MlPredictionItem;
  top_3: MlPredictionItem[];
}

const ML_API_URL = (import.meta as any).env?.VITE_ML_API_URL || 'http://localhost:8000';

export async function predictWithKerasModel(
  imageFile: File | Blob,
  mode: 'leaf' | 'fruit_veg' = 'leaf'
): Promise<MlPredictionResponse> {
  const formData = new FormData();
  formData.append('file', imageFile, 'scan.jpg');
  formData.append('mode', mode);

  const response = await fetch(`${ML_API_URL}/predict`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`ML API failed with status ${response.status}`);
  }

  return (await response.json()) as MlPredictionResponse;
}
