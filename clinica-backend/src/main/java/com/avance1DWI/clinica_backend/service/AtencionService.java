package com.avance1DWI.clinica_backend.service;

import com.avance1DWI.clinica_backend.dto.AtencionRequest;
import com.avance1DWI.clinica_backend.dto.AtencionResponse;
import com.avance1DWI.clinica_backend.entity.Atencion;
import com.avance1DWI.clinica_backend.entity.AtencionHistorial;
import com.avance1DWI.clinica_backend.entity.Reserva;
import com.avance1DWI.clinica_backend.entity.Usuario;
import com.avance1DWI.clinica_backend.enums.EstadoPago;
import com.avance1DWI.clinica_backend.enums.EstadoReserva;
import com.avance1DWI.clinica_backend.exception.RecursoNoEncontradoException;
import com.avance1DWI.clinica_backend.exception.ReglaNegocioException;
import com.avance1DWI.clinica_backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AtencionService {

    private final AtencionRepository atencionRepository;
    private final AtencionHistorialRepository historialRepository;
    private final ReservaRepository reservaRepository;
    private final UsuarioRepository usuarioRepository;
    private final PagoRepository pagoRepository;
    private final NotificacionService notificacionService;

    public AtencionService(AtencionRepository atencionRepository,
                           AtencionHistorialRepository historialRepository,
                           ReservaRepository reservaRepository,
                           UsuarioRepository usuarioRepository,
                           PagoRepository pagoRepository,
                           NotificacionService notificacionService) {
        this.atencionRepository = atencionRepository;
        this.historialRepository = historialRepository;
        this.reservaRepository = reservaRepository;
        this.usuarioRepository = usuarioRepository;
        this.pagoRepository = pagoRepository;
        this.notificacionService = notificacionService;
    }

    @Transactional
    public AtencionResponse registrar(Long reservaId, AtencionRequest request) {
        Reserva reserva = reservaRepository.findById(reservaId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Reserva no encontrada"));

        if (reserva.getEstado() == EstadoReserva.CANCELADA) {
            throw new ReglaNegocioException("No se puede registrar una atención en una cita cancelada");
        }
        if (reserva.getEstado() == EstadoReserva.ATENDIDA) {
            throw new ReglaNegocioException("Esta cita ya tiene una atención registrada");
        }
        if (reserva.getEstado() == EstadoReserva.NO_ASISTIO) {
            throw new ReglaNegocioException("No se puede registrar una atención en una cita marcada como No asistió");
        }
        if (reserva.getFechaHora().isAfter(LocalDateTime.now())) {
            throw new ReglaNegocioException("La atención solo se puede registrar desde la hora de la cita");
        }
        if (reserva.getMedico() == null) {
            throw new ReglaNegocioException("La cita no tiene un médico asignado");
        }

        boolean pagada = pagoRepository.findByReservaId(reserva.getId())
                .map(pago -> pago.getEstado() == EstadoPago.PAGADO)
                .orElse(false);
        if (!pagada) {
            throw new ReglaNegocioException("Registra el pago de la cita antes de registrar la atención");
        }

        Atencion atencion = new Atencion(reserva,
                request.getDiagnostico().trim(),
                request.getTratamiento().trim(),
                limpiar(request.getReceta()),
                limpiar(request.getObservaciones()));

        reserva.setEstado(EstadoReserva.ATENDIDA);
        reservaRepository.save(reserva);

        notificacionService.notificarUsuario(reserva.getUsuario(), "Atención registrada",
                "Se registró la atención de tu cita de " + reserva.getServicio().getNombre() + " del "
                        + notificacionService.fecha(reserva.getFechaHora())
                        + ". Ya puedes ver el diagnóstico y la receta en Mi historial.");

        return convertir(atencionRepository.save(atencion));
    }

    @Transactional
    public AtencionResponse actualizar(Long id, AtencionRequest request, String correoAdmin) {
        Atencion atencion = atencionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Atención no encontrada"));

        historialRepository.save(new AtencionHistorial(atencion, correoAdmin));

        atencion.setDiagnostico(request.getDiagnostico().trim());
        atencion.setTratamiento(request.getTratamiento().trim());
        atencion.setReceta(limpiar(request.getReceta()));
        atencion.setObservaciones(limpiar(request.getObservaciones()));
        atencion.marcarActualizada(correoAdmin);

        Reserva reserva = atencion.getReserva();
        notificacionService.notificarUsuario(reserva.getUsuario(), "Atención actualizada",
                "La clínica actualizó el diagnóstico o la receta de tu cita de "
                        + reserva.getServicio().getNombre() + " del "
                        + notificacionService.fecha(reserva.getFechaHora())
                        + ". Revísalo en Mi historial.");

        return convertir(atencionRepository.save(atencion));
    }

    @Transactional(readOnly = true)
    public List<AtencionResponse> listarTodas() {
        return atencionRepository.findAllByOrderByReservaFechaHoraDesc().stream()
                .map(this::convertir)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AtencionResponse> listarMias(String correo) {
        Usuario usuario = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));

        return atencionRepository.findByReservaUsuarioIdOrderByReservaFechaHoraDesc(usuario.getId())
                .stream()
                .map(this::convertir)
                .toList();
    }

    private String limpiar(String texto) {
        return texto == null || texto.isBlank() ? null : texto.trim();
    }

    private AtencionResponse convertir(Atencion a) {
        Reserva r = a.getReserva();
        return new AtencionResponse(
                a.getId(),
                r.getId(),
                r.getUsuario().getNombre() + " " + r.getUsuario().getApellido(),
                r.getUsuario().getCorreo(),
                r.getServicio().getNombre(),
                r.getMedico() == null ? "Sin médico asignado" : r.getMedico().getNombre(),
                r.getMedico() == null ? null : r.getMedico().getEspecialidad(),
                r.getSede(),
                r.getFechaHora(),
                a.getDiagnostico(),
                a.getTratamiento(),
                a.getReceta(),
                a.getObservaciones(),
                a.getFechaRegistro()
        );
    }
}