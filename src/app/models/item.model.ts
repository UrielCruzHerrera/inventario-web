export interface Item {
  id?: string;
  ownerId: string;
  photos: string[];
  
  // Datos de la hoja de resguardo
  numActivo: string;
  numResguardo: string;
  descripcionBien: string;
  marca: string;
  modelo: string;
  serie: string;
  claveAreaFisica: string;
  nombreAreaFisica: string;
  estadoFisico: string;
  tipoActivo: string;
  tipoPersonal: string;
  
  // Datos del sistema
  barcode: string;
  createdAt: number;
  status: 'active' | 'maintenance' | 'disposed'; // Podemos mantener esto para el estado lógico
}