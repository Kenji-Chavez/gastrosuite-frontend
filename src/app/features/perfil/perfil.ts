import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { UsuarioService } from '../../core/services/usuario-service';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css'
})
export class Perfil implements OnInit {

  private usuarioService = inject(UsuarioService);
  private auth = inject(Auth);
  private router = inject(Router);

  cargando = signal(true);
  guardando = signal(false);
  tieneRestaurante = signal(false);
  usernameOriginal = signal('');
  mensaje = signal<{ texto: string; tipo: 'success' | 'danger' } | null>(null);

  form = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)]
    }),

    passwordNueva: new FormControl('', {
      nonNullable: true,
      validators: [Validators.minLength(3)]
    }),

    restaurante: new FormGroup({
      nombre: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required]
      }),
      direccion: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required]
      }),
      telefono: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required]
      })
    })
  });

  ngOnInit(): void {
    this.usuarioService.getPerfil().subscribe({
      next: (perfil) => {
        this.usernameOriginal.set(perfil.username);
        this.form.patchValue({
          username: perfil.username,
          restaurante: perfil.restaurante ?? undefined
        });

        if (perfil.restaurante) {
          this.tieneRestaurante.set(true);
        } else {
          // Cliente sin restaurante: se desactiva el grupo para que no valide
          this.form.controls.restaurante.disable();
        }
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al cargar el perfil:', err);
        this.mostrarMensaje('No se pudo cargar tu perfil.', 'danger');
        this.cargando.set(false);
      }
    });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();

    const usernameCambio = v.username.trim() !== this.usernameOriginal();

    this.guardando.set(true);

    this.usuarioService.actualizarPerfil({
      username: v.username.trim(),
      password: v.passwordNueva.trim() || undefined,
      restaurante: this.tieneRestaurante()
        ? {
          nombre: v.restaurante.nombre.trim(),
          direccion: v.restaurante.direccion.trim(),
          telefono: v.restaurante.telefono.trim()
        }
        : undefined
    }).subscribe({
      next: () => {
        this.guardando.set(false);

        if (usernameCambio) {
          this.auth.logout();
          this.router.navigate(['/login']);
          return;
        }

        this.form.patchValue({
          passwordNueva: ''
        });

        this.mostrarMensaje(
          'Perfil actualizado correctamente.',
          'success'
        );
      },
      error: (err) => {
        console.error('Error al actualizar perfil:', err);
        this.guardando.set(false);

        this.mostrarMensaje(
          err.error?.mensaje || 'No se pudo actualizar el perfil.',
          'danger'
        );
      }
    });
  }

  mostrarMensaje(texto: string, tipo: 'success' | 'danger') {
    this.mensaje.set({ texto, tipo });
    setTimeout(() => this.mensaje.set(null), 4000);
  }
}