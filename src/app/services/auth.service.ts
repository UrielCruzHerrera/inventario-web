import { Injectable, inject } from '@angular/core';
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, authState, updateProfile } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { sendPasswordResetEmail } from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);

  // Observable que dice si el usuario está logueado o no
  user$: Observable<any> = authState(this.auth);

  // Registrar nuevo maestro
  async register(email: string, password: string, name: string) {
    const credential = await createUserWithEmailAndPassword(this.auth, email, password);
    // Actualizamos el perfil para guardar el nombre
    await updateProfile(credential.user, { displayName: name });
    return credential.user;
  }

  // Iniciar sesión
  login(email: string, password: string) {
    return signInWithEmailAndPassword(this.auth, email, password);
  }

  // Cerrar sesión
  logout() {
    return signOut(this.auth);
  }

  // Recuperar contraseña
  resetPassword(email: string) {
    return sendPasswordResetEmail(this.auth, email);
  }
}