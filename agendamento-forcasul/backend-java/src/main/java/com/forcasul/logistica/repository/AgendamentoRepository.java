package com.forcasul.logistica.repository;

import com.forcasul.logistica.model.Agendamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AgendamentoRepository extends JpaRepository<Agendamento, String> {
    List<Agendamento> findByCaminhaoAndSemanaIdAndDiaLabelAndHorarioAndStatusNot(
            String caminhao, String semanaId, String diaLabel, String horario, String statusExcluido);

    List<Agendamento> findByCaminhaoAndSemanaIdAndDiaLabelAndHorario(
            String caminhao, String semanaId, String diaLabel, String horario);
}