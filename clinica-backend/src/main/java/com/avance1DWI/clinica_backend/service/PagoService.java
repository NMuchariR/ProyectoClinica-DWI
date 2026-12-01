package com.avance1DWI.clinica_backend.service;

import com.avance1DWI.clinica_backend.dto.PagoResponse;
import com.avance1DWI.clinica_backend.entity.Pago;
import com.avance1DWI.clinica_backend.entity.Reserva;
import com.avance1DWI.clinica_backend.entity.Usuario;
import com.avance1DWI.clinica_backend.enums.EstadoPago;
import com.avance1DWI.clinica_backend.enums.EstadoReserva;
import com.avance1DWI.clinica_backend.enums.MetodoPago;
import com.avance1DWI.clinica_backend.exception.RecursoNoEncontradoException;
import com.avance1DWI.clinica_backend.exception.ReglaNegocioException;
import com.avance1DWI.clinica_backend.repository.PagoRepository;
import com.avance1DWI.clinica_backend.repository.ReservaRepository;
import com.avance1DWI.clinica_backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class PagoService {

    private final PagoRepository pagoRepository;
    private final ReservaRepository reservaRepository;
    private final UsuarioRepository usuarioRepository;
    private final NotificacionService notificacionService;

    public PagoService(PagoRepository pagoRepository,
                       ReservaRepository reservaRepository,
                       UsuarioRepository usuarioRepository,
                       NotificacionService notificacionService) {
        this.pagoRepository = pagoRepository;
        this.reservaRepository = reservaRepository;
        this.usuarioRepository = usuarioRepository;
        this.notificacionService = notificacionService;
    }

    @Transactional
    public void crearParaReserva(Reserva reserva) {
        pagoRepository.save(new Pago(reserva, reserva.getServicio().getPrecio(), EstadoPago.PENDIENTE));
    }

    @Transactional
    public void sincronizarMonto(Reserva reserva) {
        pagoRepository.findByReservaId(reserva.getId()).ifPresent(pago -> {
            BigDecimal precio = reserva.getServicio().getPrecio();
            if (pago.getMonto().compareTo(precio) == 0) {
                return;
            }
            if (pago.getEstado() == EstadoPago.PAGADO) {
                throw new ReglaNegocioException(
                        "No se puede cambiar el servicio de una cita ya pagada. Anula el pago primero");
            }
            pago.setMonto(precio);
            pagoRepository.save(pago);
        });
    }

    @Transactional
    public void anularPorCancelacion(Reserva reserva, String quien) {
        pagoRepository.findByReservaId(reserva.getId()).ifPresent(pago -> {
            if (pago.getEstado() == EstadoPago.PAGADO) {
                pago.cerrar(EstadoPago.REEMBOLSADO, "Cita cancelada", quien);
            } else if (pago.getEstado() == EstadoPago.PENDIENTE) {
                pago.cerrar(EstadoPago.ANULADO, "Cita cancelada", quien);
            }
            pagoRepository.save(pago);
        });
    }

    @Transactional
    public void anularPorNoAsistencia(Reserva reserva, String quien) {
        pagoRepository.findByReservaId(reserva.getId()).ifPresent(pago -> {
            if (pago.getEstado() == EstadoPago.PENDIENTE) {
                pago.cerrar(EstadoPago.ANULADO, "El paciente no asistió", quien);
                pagoRepository.save(pago);
            }
        });
    }

    @Transactional
    public PagoResponse registrarPago(Long pagoId, MetodoPago metodo, String correoPaciente) {
        Pago pago = buscarConBloqueo(pagoId);
        boolean esPaciente = correoPaciente != null;

        if (esPaciente && !pago.getReserva().getUsuario().getCorreo().equals(correoPaciente)) {
            throw new RecursoNoEncontradoException("Pago no encontrado");
        }
        if (esPaciente && metodo == MetodoPago.EFECTIVO) {
            throw new ReglaNegocioException("El pago en efectivo se registra en la clínica");
        }
        if (pago.getReserva().getEstado() == EstadoReserva.CANCELADA) {
            throw new ReglaNegocioException("No se puede pagar una cita cancelada");
        }
        if (pago.getReserva().getEstado() == EstadoReserva.NO_ASISTIO) {
            throw new ReglaNegocioException("No se puede pagar una cita marcada como No asistió");
        }
        if (pago.getEstado() == EstadoPago.PAGADO) {
            throw new ReglaNegocioException("Este pago ya fue registrado");
        }
        if (pago.getEstado() == EstadoPago.REEMBOLSADO) {
            throw new ReglaNegocioException("Este pago ya fue reembolsado");
        }

        pago.setMetodo(metodo);
        pago.setEstado(EstadoPago.PAGADO);
        pago.setFechaPago(LocalDateTime.now());

        Reserva reserva = pago.getReserva();
        String monto = String.format(Locale.US, "S/ %.2f", pago.getMonto());
        if (esPaciente) {
            notificacionService.notificarAdministradores("Pago recibido",
                    reserva.getUsuario().getNombre() + " " + reserva.getUsuario().getApellido()
                            + " pagó " + monto + " de " + reserva.getServicio().getNombre()
                            + " (" + etiqueta(metodo) + ").");
        } else {
            notificacionService.notificarUsuario(reserva.getUsuario(), "Pago registrado",
                    "La clínica registró tu pago de " + monto + " (" + etiqueta(metodo)
                            + "). Ya puedes ver tu comprobante en Mis pagos.");
        }

        return convertir(pagoRepository.save(pago));
    }

    @Transactional
    public PagoResponse anular(Long pagoId, String motivo, String correoAdmin) {
        Pago pago = buscarConBloqueo(pagoId);

        if (pago.getEstado() != EstadoPago.PAGADO) {
            throw new ReglaNegocioException("Solo se pueden anular pagos que ya fueron registrados");
        }

        pago.cerrar(EstadoPago.ANULADO, motivo, correoAdmin);

        Reserva reserva = pago.getReserva();
        notificacionService.notificarUsuario(reserva.getUsuario(), "Pago anulado",
                "Se anuló tu pago COMP-" + String.format("%06d", pago.getId()) + " de "
                        + reserva.getServicio().getNombre() + ". Motivo: " + motivo);

        return convertir(pagoRepository.save(pago));
    }

    @Transactional(readOnly = true)
    public List<PagoResponse> listarTodos() {
        return pagoRepository.findAllByOrderByReservaFechaHoraDesc().stream()
                .map(this::convertir)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PagoResponse> listarMios(String correo) {
        Usuario usuario = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));

        return pagoRepository.findByReservaUsuarioIdOrderByReservaFechaHoraDesc(usuario.getId())
                .stream()
                .map(this::convertir)
                .toList();
    }

    @Transactional
    public void generarPagosFaltantes() {
        reservaRepository.findAll().stream()
                .filter(reserva -> !pagoRepository.existsByReservaId(reserva.getId()))
                .forEach(reserva -> pagoRepository.save(new Pago(
                        reserva,
                        reserva.getServicio().getPrecio(),
                        reserva.getEstado() == EstadoReserva.CANCELADA
                                ? EstadoPago.ANULADO
                                : EstadoPago.PENDIENTE)));
    }

    private Pago buscar(Long id) {
        return pagoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pago no encontrado"));
    }

    private Pago buscarConBloqueo(Long id) {
        return pagoRepository.buscarPorIdConBloqueo(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pago no encontrado"));
    }

    private String etiqueta(MetodoPago metodo) {
        String nombre = metodo.name();
        return nombre.charAt(0) + nombre.substring(1).toLowerCase();
    }

    private PagoResponse convertir(Pago p) {
        Reserva r = p.getReserva();
        return new PagoResponse(
                p.getId(),
                r.getId(),
                "COMP-" + String.format("%06d", p.getId()),
                r.getUsuario().getNombre() + " " + r.getUsuario().getApellido(),
                r.getUsuario().getCorreo(),
                r.getServicio().getNombre(),
                r.getMedico() == null ? "Sin médico asignado" : r.getMedico().getNombre(),
                r.getSede(),
                r.getFechaHora(),
                r.getEstado().name(),
                p.getMonto(),
                p.getMetodo() == null ? null : p.getMetodo().name(),
                p.getEstado().name(),
                p.getFechaPago(),
                p.getMotivoAnulacion(),
                p.getFechaAnulacion(),
                p.getAnuladoPor()
        );
    }
}