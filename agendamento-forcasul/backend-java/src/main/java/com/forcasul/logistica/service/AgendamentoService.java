package com.forcasul.logistica.service;

import com.forcasul.logistica.model.Agendamento;
import com.forcasul.logistica.repository.AgendamentoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AgendamentoService {

    private final AgendamentoRepository repository;
    private final ArquivoFotoService arquivoFotoService;

    public AgendamentoService(AgendamentoRepository repository, ArquivoFotoService arquivoFotoService) {
        this.repository = repository;
        this.arquivoFotoService = arquivoFotoService;
    }

    public List<Agendamento> listarTodos() {
        return repository.findAll();
    }

    @Transactional
    public Agendamento criarSolicitacao(Agendamento novo) {
        List<Agendamento> existentes = repository.findByCaminhaoAndSemanaIdAndDiaLabelAndHorarioAndStatusNot(
                novo.getCaminhao(), novo.getSemanaId(), novo.getDiaLabel(), novo.getHorario(), "RECUSADO");

        novo.setConcluido(false);
        if (existentes.isEmpty()) {
            novo.setStatus("APROVADO");
        } else {
            novo.setStatus("EM DISPUTA");
            for (Agendamento ex : existentes) {
                ex.setStatus("EM DISPUTA");
            }
            repository.saveAll(existentes);
        }
        return repository.save(novo);
    }

    @Transactional
    public void aprovarDisputa(String idVencedor) {
        Agendamento vencedor = repository.findById(idVencedor)
                .orElseThrow(() -> new RuntimeException("Agendamento nao encontrado"));

        List<Agendamento> concorrentes = repository.findByCaminhaoAndSemanaIdAndDiaLabelAndHorario(
                vencedor.getCaminhao(), vencedor.getSemanaId(), vencedor.getDiaLabel(), vencedor.getHorario());

        for (Agendamento item : concorrentes) {
            item.setStatus(item.getId().equals(idVencedor) ? "APROVADO" : "RECUSADO");
        }
        repository.saveAll(concorrentes);
    }

    @Transactional
    public void resetarHorario(String caminhao, String semanaId, String diaLabel, String horario) {
        List<Agendamento> itens = repository.findByCaminhaoAndSemanaIdAndDiaLabelAndHorario(
                caminhao, semanaId, diaLabel, horario);
        repository.deleteAll(itens);
    }

    @Transactional
    public Agendamento concluirAtividade(String id, String comentario, String fotoBase64) {
        Agendamento ag = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Atividade nao encontrada"));

        String pastaSalva = arquivoFotoService.salvarFotoComLegenda(ag, fotoBase64, comentario);
        ag.setConcluido(true);
        ag.setComentarioMotorista(comentario);
        ag.setFotoBase64(fotoBase64);
        ag.setCaminhoPastaFoto(pastaSalva);

        return repository.save(ag);
    }
}