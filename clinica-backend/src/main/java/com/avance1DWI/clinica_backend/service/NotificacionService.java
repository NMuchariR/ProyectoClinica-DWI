package com.avance1DWI.clinica_backend.service;

import com.avance1DWI.clinica_backend.dto.AvisoRequest;
import com.avance1DWI.clinica_backend.dto.NotificacionResponse;
import com.avance1DWI.clinica_backend.entity.Notificacion;
import com.avance1DWI.clinica_backend.entity.Usuario;
import com.avance1DWI.clinica_backend.enums.Rol;
import com.avance1DWI.clinica_backend.exception.RecursoNoEncontradoException;
import com.avance1DWI.clinica_backend.exception.ReglaNegocioException;
import com.avance1DWI.clinica_backend.repository.NotificacionRepository;
import com.avance1DWI.clinica_backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class NotificacionService {

    private static final DateTimeFormatter FORMATO_FECHA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final NotificacionRepository notificacionRepository;
    private final UsuarioRepository usuarioRepository;

    public NotificacionService(NotificacionRepository notificacionRepository,
                               UsuarioRepository usuarioRepository) {
        this.notificacionRepository = notificacionRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public String fecha(LocalDateTime fecha) {
        return FORMATO_FECHA.format(fecha);
    }

    @Transactional
    public void notificarUsuario(Usuario destinatario, String titulo, String mensaje) {
        notificacionRepository.save(new Notificacion(destinatario, titulo, mensaje));
    }

    @Transactional
    public void notificarAdministradores(String titulo, String mensaje) {
        usuarioRepository.findByRol(Rol.ADMINISTRADOR)
                .forEach(admin -> notificarUsuario(admin, titulo, mensaje));
    }

    @Transactional
    public int enviarAviso(AvisoRequest request) {
        List<Usuario> destinatarios;

        if (request.getDestinatarioId() == null) {
            destinatarios = usuarioRepository.findByRol(Rol.PACIENTE);
        } else {
            Usuario paciente = usuarioRepository.findById(request.getDestinatarioId())
                    .filter(usuario -> usuario.getRol() == Rol.PACIENTE)
                    .orElseThrow(() -> new RecursoNoEncontradoException("Paciente no encontrado"));
            destinatarios = List.of(paciente);
        }

        if (destinatarios.isEmpty()) {
            throw new ReglaNegocioException("No hay pacientes registrados para recibir el aviso");
        }

        String titulo = request.getTitulo().trim();
        String mensaje = request.getMensaje().trim();
        destinatarios.forEach(paciente -> notificarUsuario(paciente, titulo, mensaje));

        return destinatarios.size();
    }

    @Transactional(readOnly = true)
    public List<NotificacionResponse> listarMias(String correo) {
        return notificacionRepository.findTop50ByUsuarioIdOrderByFechaCreacionDesc(obtenerUsuario(correo).getId())
                .stream()
                .map(this::convertir)
                .toList();
    }

    @Transactional(readOnly = true)
    public long contarNoLeidas(String correo) {
        return notificacionRepository.countByUsuarioIdAndLeidaFalse(obtenerUsuario(correo).getId());
    }

    @Transactional
    public NotificacionResponse marcarLeida(Long id, String correo) {
        Notificacion notificacion = notificacionRepository.findById(id)
                .filter(n -> n.getUsuario().getCorreo().equals(correo))
                .orElseThrow(() -> new RecursoNoEncontradoException("Notificación no encontrada"));

        notificacion.setLeida(true);
        return convertir(notificacionRepository.save(notificacion));
    }

    @Transactional
    public int marcarTodasLeidas(String correo) {
        return notificacionRepository.marcarTodasComoLeidas(obtenerUsuario(correo).getId());
    }

    private Usuario obtenerUsuario(String correo) {
        return usuarioRepository.findByCorreo(correo)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));
    }

    private NotificacionResponse convertir(Notificacion n) {
        return new NotificacionResponse(n.getId(), n.getTitulo(), n.getMensaje(), n.isLeida(), n.getFechaCreacion());
    }
}