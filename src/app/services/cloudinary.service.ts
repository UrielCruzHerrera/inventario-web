import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { lastValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CloudinaryService {
  private http = inject(HttpClient);
  
  // URL base de Cloudinary para subidas sin firma
  private cloudName = environment.cloudinary.cloudName;
  private uploadPreset = environment.cloudinary.uploadPreset;
  private uploadUrl = `https://api.cloudinary.com/v1_1/${this.cloudName}/image/upload`;

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', this.uploadPreset);

    try {
      // Hacemos la petición POST a Cloudinary
      const response: any = await lastValueFrom(this.http.post(this.uploadUrl, formData));
      // Cloudinary nos devuelve un objeto con varias URLs, usamos 'secure_url' (https)
      return response.secure_url;
    } catch (error) {
      console.error('Error subiendo imagen a Cloudinary:', error);
      throw new Error('No se pudo subir la imagen');
    }
  }
}