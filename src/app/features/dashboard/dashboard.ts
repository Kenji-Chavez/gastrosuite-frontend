import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Auth } from '../../core/services/auth';
import { RestauranteService } from '../../core/services/restaurante-service';
import { ReservaService } from '../../core/services/reserva-service';
import { Restaurante } from '../../core/models/restaurante';
import { Reserva } from '../../core/models/reserva';
import { Mesa } from '../../core/models/mesa';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private auth = inject(Auth);
  private restauranteService = inject(RestauranteService);
  private reservaService = inject(ReservaService);

  // Ambos son computed del servicio Auth: se actualizan solos
  username = this.auth.username;
  isAdmin = this.auth.esAdmin;

  restaurantes = signal<Restaurante[]>([]);
  misReservas = signal<Reserva[]>([]);
  todasLasReservas = signal<Reserva[]>([]);
  cargando = signal<boolean>(true);

  mostrarModal = signal<boolean>(false);
  mesaSeleccionada = signal<Mesa | null>(null);

  mensajeAlerta = signal<{ texto: string; tipo: 'success' | 'danger' } | null>(null);

  reservaForm = new FormGroup({
    fechaReserva: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    cantidadPersonas: new FormControl<number>(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)]
    })
  });

  ngOnInit(): void {
    if (this.isAdmin()) {
      this.cargarDatosAdmin();
    } else {
      this.cargarDatosCliente();
    }
  }

  mostrarNotificacion(texto: string, tipo: 'success' | 'danger') {
    this.mensajeAlerta.set({ texto, tipo });
    setTimeout(() => {
      this.mensajeAlerta.set(null);
    }, 4000);
  }

  cargarDatosCliente() {
    this.cargando.set(true);
    this.restauranteService.getRestaurantes().subscribe({
      next: (data) => this.restaurantes.set(data),
      error: (err) => console.error('Error al cargar restaurantes:', err)
    });

    this.reservaService.getMisReservas().subscribe({
      next: (data) => {
        this.misReservas.set(data);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al cargar reservas:', err);
        this.cargando.set(false);
      }
    });
  }

  cargarDatosAdmin() {
    this.cargando.set(true);
    this.restauranteService.getRestaurantes().subscribe({
      next: (data) => this.restaurantes.set(data),
      error: (err) => console.error('Error al cargar restaurantes del admin:', err)
    });

    this.reservaService.getMisReservas().subscribe({
      next: (data) => {
        this.todasLasReservas.set(data);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al cargar reservas de administración:', err);
        this.cargando.set(false);
      }
    });
  }

  formatearFecha(fechaStr: string): string {
    if (!fechaStr) return '';
    try {
      const fecha = new Date(fechaStr);
      return fecha.toLocaleString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return fechaStr;
    }
  }

  abrirModalReserva(mesa: Mesa) {
    this.mesaSeleccionada.set(mesa);
    this.reservaForm.patchValue({ fechaReserva: '', cantidadPersonas: 1 });
    this.reservaForm.get('cantidadPersonas')?.setValidators([
      Validators.required,
      Validators.min(1),
      Validators.max(mesa.capacidad)
    ]);
    this.reservaForm.get('cantidadPersonas')?.updateValueAndValidity();
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
    this.mesaSeleccionada.set(null);
  }

  confirmarReserva() {
    if (this.reservaForm.invalid) {
      this.reservaForm.markAllAsTouched();
      return;
    }

    const mesa = this.mesaSeleccionada();
    if (!mesa) return;

    const { fechaReserva, cantidadPersonas } = this.reservaForm.value;
    const nuevaReserva: Reserva = {
      mesa: mesa,
      usuario: { username: this.username(), activo: true },
      fechaReserva: fechaReserva!,
      cantidadPersonas: Number(cantidadPersonas),
      estado: false // Nace en false (Pendiente de aprobación)
    };

    this.reservaService.crearReserva(nuevaReserva).subscribe({
      next: () => {
        this.mostrarNotificacion('¡Solicitud de reserva enviada! Pendiente de aprobación.', 'success');
        this.cerrarModal();
        this.cargarDatosCliente();
      },
      error: (err) => {
        console.error('Error al crear reserva:', err);
        this.mostrarNotificacion('No se pudo completar la reserva. Verifica los datos.', 'danger');
      }
    });
  }

  aprobarReserva(idReserva: number | undefined) {
    if (!idReserva) return;
    this.reservaService.confirmarReserva(idReserva).subscribe({
      next: () => {
        this.mostrarNotificacion('¡Reserva confirmada correctamente!', 'success');
        this.cargarDatosAdmin();
      },
      error: (err) => {
        console.error('Error al confirmar reserva:', err);
        this.mostrarNotificacion('No se pudo confirmar la reserva. Revisa los permisos.', 'danger');
      }
    });
  }

  cancelarReserva(idReserva: number | undefined) {
    if (!idReserva) return;

    // El modal de Bootstrap ya hizo la confirmación
    this.reservaService.cancelarReserva(idReserva).subscribe({
      next: () => {
        this.mostrarNotificacion('Reserva cancelada con éxito.', 'success');
        if (this.isAdmin()) {
          this.cargarDatosAdmin();
        } else {
          this.cargarDatosCliente();
        }
      },
      error: (err) => {
        console.error('Error al cancelar la reserva:', err);
        this.mostrarNotificacion('No se pudo cancelar la reserva.', 'danger');
      }
    });
  }

  // ID de la reserva a cancelar (lo guarda el modal de confirmación)
  reservaIdSeleccionada: number | null = null;

  abrirModalCancelar(id: number) {
    this.reservaIdSeleccionada = id;
  }

  ejecutarCancelacion() {
    if (this.reservaIdSeleccionada !== null) {
      this.cancelarReserva(this.reservaIdSeleccionada);
      this.reservaIdSeleccionada = null;
    }
  }
}