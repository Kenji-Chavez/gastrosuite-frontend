import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  private authService = inject(Auth);
  private router = inject(Router);

  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  // Estructura con FormGroup y FormControl
  registerForm = new FormGroup({
    username: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    esDueñoRestaurante: new FormControl(false, { nonNullable: true }),
    restaurante: new FormGroup({
      nombre: new FormControl('', { nonNullable: true }),
      direccion: new FormControl('', { nonNullable: true }),
      telefono: new FormControl('', { nonNullable: true }),
      estado: new FormControl(true, { nonNullable: true })
    })
  });

  get esDuenio(): boolean {
    return this.registerForm.controls.esDueñoRestaurante.value;
  }

  onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    // getRawValue extrae todos los datos incluyendo los anidados del restaurante
    const formValue = this.registerForm.getRawValue();

    const payload: any = {
      username: formValue.username,
      password: formValue.password,
      restaurante: formValue.esDueñoRestaurante ? {
        nombre: formValue.restaurante.nombre,
        direccion: formValue.restaurante.direccion,
        telefono: formValue.restaurante.telefono,
        estado: true
      } : null
    };

    this.authService.register(payload).subscribe({
      next: () => {
        this.successMessage.set('¡Registro exitoso! Redirigiendo al login...');
        this.errorMessage.set('');
        setTimeout(() => this.router.navigate(['/login']), 2000);
      },
      error: (err) => {
        console.error('Error en el registro:', err);
        this.errorMessage.set(err.error?.mensaje || 'Ocurrió un error al registrarse.');
      }
    });
  }
}