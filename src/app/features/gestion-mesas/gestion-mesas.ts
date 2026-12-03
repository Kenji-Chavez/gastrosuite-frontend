import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MesaService } from '../../core/services/mesa-service';
import { Mesa } from '../../core/models/mesa';

@Component({
  selector: 'app-gestion-mesas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './gestion-mesas.html',
  styleUrl: './gestion-mesas.css'
})
export class GestionMesas implements OnInit {

  private mesaService = inject(MesaService);

  mesas = signal<Mesa[]>([]);
  mensajeAlerta = signal<{ texto: string; tipo: 'success' | 'danger' } | null>(null);

  mesaEnEdicionId: number | null = null;
  mesaAEliminar: Mesa | null = null; // Almacena la mesa seleccionada para el modal de eliminar

  restauranteIdAdmin: number = Number(localStorage.getItem('idRestaurante')) || 0;

  mesaForm = new FormGroup({
    numero: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    capacidad: new FormControl(2, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    estado: new FormControl(true, { nonNullable: true })
  });

  ngOnInit(): void {
    // Blindaje estricto: Si el ID es 0 o no existe, bloqueamos la carga
    if (!this.restauranteIdAdmin) {
      this.mostrarNotificacion('Error: No se encontró un restaurante asociado a este administrador.', 'danger');
      return;
    }
    this.cargarMesas();
  }

  cargarMesas(): void {
    // Solo trae las mesas del restaurante del admin actual
    this.mesaService.getMesasPorRestaurante(this.restauranteIdAdmin).subscribe({
      next: (data) => this.mesas.set(data),
      error: (err) => {
        console.error('Error al cargar las mesas:', err);
        this.mostrarNotificacion('No se pudieron cargar las mesas.', 'danger');
      }
    });
  }

  private mostrarNotificacion(texto: string, tipo: 'success' | 'danger'): void {
    this.mensajeAlerta.set({ texto, tipo });
    setTimeout(() => this.mensajeAlerta.set(null), 4000);
  }

  abrirModalCrear(): void {
    this.mesaEnEdicionId = null;
    this.mesaForm.reset({ numero: 1, capacidad: 2, estado: true });
  }

  abrirModalEditar(mesa: Mesa): void {
    this.mesaEnEdicionId = mesa.idMesa ?? null;
    this.mesaForm.setValue({
      numero: mesa.numero,
      capacidad: mesa.capacidad,
      estado: mesa.estado
    });
  }

  // Prepara la mesa que se va a eliminar y abre su modal propio
  prepararEliminacion(mesa: Mesa): void {
    this.mesaAEliminar = mesa;
  }

  guardarMesa(): void {
    if (this.mesaForm.invalid) return;

    const formValues = this.mesaForm.getRawValue();
    const datosMesa: Mesa = {
      numero: formValues.numero,
      capacidad: formValues.capacidad,
      estado: formValues.estado,
      restaurante: {
        idRestaurante: this.restauranteIdAdmin
      }
    };

    if (this.mesaEnEdicionId === null) {
      this.mesaService.crearMesa(datosMesa).subscribe({
        next: () => {
          this.mostrarNotificacion('Mesa creada con éxito.', 'success');
          this.cargarMesas();
        },
        error: () => this.mostrarNotificacion('No se pudo crear la mesa.', 'danger')
      });
    } else {
      this.mesaService.actualizarMesa(this.mesaEnEdicionId, datosMesa).subscribe({
        next: () => {
          this.mostrarNotificacion('Mesa actualizada con éxito.', 'success');
          this.cargarMesas();
        },
        error: () => this.mostrarNotificacion('No se pudo actualizar la mesa.', 'danger')
      });
    }
  }

  confirmarEliminacion(): void {
    if (!this.mesaAEliminar || !this.mesaAEliminar.idMesa) return;

    this.mesaService.eliminarMesa(this.mesaAEliminar.idMesa).subscribe({
      next: () => {
        this.mostrarNotificacion('Mesa eliminada correctamente.', 'success');
        this.mesaAEliminar = null;
        this.cargarMesas();
      },
      error: () => this.mostrarNotificacion('No se pudo eliminar la mesa.', 'danger')
    });
  }
}