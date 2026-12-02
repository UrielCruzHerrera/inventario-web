import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData, addDoc, query, where, deleteDoc, doc, updateDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Item } from '../models/item.model';


@Injectable({
  providedIn: 'root'
})
export class ItemService {
  private firestore = inject(Firestore);

  // Obtener los items SOLO del profesor logueado
  getItemsByOwner(ownerId: string): Observable<Item[]> {
    const itemsRef = collection(this.firestore, 'items');
    // Consulta: Donde el campo 'ownerId' sea igual al ID del usuario
    const q = query(itemsRef, where('ownerId', '==', ownerId));
    
    return collectionData(q, { idField: 'id' }) as Observable<Item[]>;
  }

  // Guardar un nuevo item
  addItem(item: Item) {
    const itemsRef = collection(this.firestore, 'items');
    return addDoc(itemsRef, item);
  }

  // Eliminar un item
  deleteItem(itemId: string) {
    const itemDocRef = doc(this.firestore, `items/${itemId}`);
    return deleteDoc(itemDocRef);
  }

  // Método para actualizar
  updateItem(itemId: string, item: Partial<Item>) {
    const itemDocRef = doc(this.firestore, `items/${itemId}`);
    return updateDoc(itemDocRef, item);
  }
}