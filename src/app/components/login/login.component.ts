import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email = '';
  password = '';
  errorMessage = '';
  
  private authService = inject(AuthService);
  private router = inject(Router);

  async onSubmit() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor, llena todos los campos';
      return;
    }

    try {
      await this.authService.login(this.email, this.password);
      this.router.navigate(['/dashboard']); // Si todo sale bien, va al dashboard
    } catch (error: any) {
      // Traducir errores comunes de Firebase
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        this.errorMessage = 'Correo o contraseña incorrectos';
      } else {
        this.errorMessage = 'Error al iniciar sesión: ' + error.message;
      }
    }
  }

    async onForgotPassword() {
    if (!this.email) {
      this.errorMessage = 'Por favor, ingresa tu correo electrónico primero para enviarte el enlace.';
      return;
    }

    try {
      await this.authService.resetPassword(this.email);
      this.errorMessage = ''; // Limpiamos errores previos
      // Usamos alert para que sea rápido, o podrías usar una variable para mostrar un mensaje en el HTML
      alert(`📧 Se ha enviado un correo a ${this.email} con las instrucciones para restablecer tu contraseña.`);
    } catch (error: any) {
      if (error.code === 'auth/user-not-found') {
        this.errorMessage = 'No existe una cuenta con este correo.';
      } else {
        this.errorMessage = 'Error al enviar el correo: ' + error.message;
      }
    }
  }
}