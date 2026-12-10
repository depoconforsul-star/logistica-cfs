package com.forcasul.logistica.controller;

import com.forcasul.logistica.model.Agendamento;
import com.forcasul.logistica.service.AgendamentoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agendamentos")
public class AgendamentoController {

    private final AgendamentoService service;

    public AgendamentoController(AgendamentoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Agendamento> listarTodos() {
        return service.listarTodos();
    }

    @PostMapping
    public Agendamento criar(@RequestBody Agendamento novo) {
        return service.criarSolicitacao(novo);
    }

    @PutMapping("/{id}/aprovar")
    public ResponseEntity<Void> aprovarDisputa(@PathVariable String id) {
        service.aprovarDisputa(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/resetar")
    public ResponseEntity<Void> resetarHorario(@RequestBody Map<String, String> filtro) {
        service.resetarHorario(
                filtro.get("caminhao"),
                filtro.get("semanaId"),
                filtro.get("diaLabel"),
                filtro.get("horario")
        );
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/concluir")
    public Agendamento concluir(@PathVariable String id, @RequestBody Map<String, String> payload) {
        return service.concluirAtividade(
                id,
                payload.get("comentario"),
                payload.get("fotoBase64")
        );
    }
}