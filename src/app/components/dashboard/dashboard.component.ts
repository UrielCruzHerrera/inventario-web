import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ItemService } from '../../services/item.service';
import { CloudinaryService } from '../../services/cloudinary.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Item } from '../../models/item.model';
import { switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private itemService = inject(ItemService);
  private cloudinaryService = inject(CloudinaryService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  items: Item[] = [];
  currentUserUid: string | null = null;

  // Formulario
  isAddingItem = false;
  editingItemId: string | null = null; // Para saber si editamos o creamos
  newItem: Item = this.resetNewItem();
  selectedFiles: File[] = [];
  isSaving = false;

  // Galería
  itemToView: Item | null = null;

  ngOnInit() {
    this.authService.user$.pipe(
      switchMap(user => {
        if (user) {
          this.currentUserUid = user.uid;
          return this.itemService.getItemsByOwner(user.uid);
        }
        return of([]);
      })
    ).subscribe(data => {
      this.items = data;
      this.cdr.detectChanges();
    });
  }

    resetNewItem(): Item {
    return {
      ownerId: '',
      photos: [],
      numActivo: '',
      numResguardo: '',
      descripcionBien: '',
      marca: '',
      modelo: '',
      serie: '',
      claveAreaFisica: '',
      nombreAreaFisica: '',
      estadoFisico: 'Localizado', // Valor por defecto
      tipoActivo: 'Es inventariable', // Valor por defecto
      tipoPersonal: 'Titular', // Valor por defecto
      barcode: '',
      createdAt: Date.now(),
      status: 'active'
    };
  }

  // Actualizamos la validación
  validateForm(): boolean {
    if (!this.newItem.descripcionBien || this.newItem.descripcionBien.trim().length < 3) {
      alert('La descripción del bien es obligatoria (mínimo 3 letras).');
      return false;
    }
    if (!this.newItem.numActivo || !this.newItem.numResguardo) {
      alert('El Número de Activo y el Número de Resguardo son obligatorios.');
      return false;
    }
    if (!this.newItem.marca || !this.newItem.modelo || !this.newItem.serie) {
      alert('La Marca, Modelo y Serie son obligatorios.');
      return false;
    }
    
    const barcodeRegex = /^[a-zA-Z0-9\-]+$/;
    if (!this.newItem.barcode || !barcodeRegex.test(this.newItem.barcode)) {
      alert('El código de barras solo puede contener letras, números y guiones.');
      return false;
    }

    if (!this.editingItemId && this.selectedFiles.length === 0) {
      alert('Por favor, selecciona al menos una foto.');
      return false;
    }
    return true;
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    this.selectedFiles = Array.from(files);
  }



  async saveItem() {
    if (!this.validateForm()) return;

    this.isSaving = true;
    try {
      // Si hay archivos nuevos seleccionados, los subimos
      let photoUrls = this.newItem.photos;
      if (this.selectedFiles.length > 0) {
        const newPhotoUrls: string[] = [];
        for (const file of this.selectedFiles) {
          const url = await this.cloudinaryService.uploadImage(file);
          newPhotoUrls.push(url);
        }
        photoUrls = newPhotoUrls; // Reemplazamos o agregamos
      }

      this.newItem.photos = photoUrls;
      this.newItem.ownerId = this.currentUserUid!;

      if (this.editingItemId) {
        // Actualizar
        await this.itemService.updateItem(this.editingItemId, this.newItem);
      } else {
        // Crear nuevo
        await this.itemService.addItem(this.newItem);
      }

      this.cancelForm();
    } catch (error) {
      console.error(error);
      alert('Error al guardar el item.');
    } finally {
      this.isSaving = false;
    }
  }

  startEdit(item: Item) {
    this.newItem = { ...item }; // Copiamos el item para no modificar la tabla directamente
    this.editingItemId = item.id!;
    this.isAddingItem = true;
    this.selectedFiles = []; // Limpiamos archivos seleccionados previos
  }

  cancelForm() {
    this.newItem = this.resetNewItem();
    this.selectedFiles = [];
    this.isAddingItem = false;
    this.editingItemId = null;
  }

  viewGallery(item: Item) {
    this.itemToView = item;
  }

  closeGallery() {
    this.itemToView = null;
  }

  async deleteItem(itemId: string) {
    if (confirm('¿Seguro que deseas eliminar este bien?')) {
      await this.itemService.deleteItem(itemId);
    }
  }

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}