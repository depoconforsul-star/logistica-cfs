package com.forcasul.logistica.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Entity
@Table(name = "agendamentos")
public class Agendamento {

    @Id
    private String id;

    private String caminhao;
    private String semanaId;
    private String semanaLabel;
    private String diaLabel;
    private String horario;

    private String encarregado;
    private String prioridade;
    private String pesoCarga;
    private String tipoCarga;

    @Column(length = 1000)
    private String observacao;

    private String status; // APROVADO, EM DISPUTA, RECUSADO
    private String criadoEm;

    private boolean concluido;

    @Column(length = 2000)
    private String comentarioMotorista;

    private String caminhoPastaFoto;

    @Lob
    @Column(columnDefinition = "CLOB")
    private String fotoBase64;

    @PrePersist
    public void prePersist() {
        if (this.id == null || this.id.isEmpty()) {
            this.id = "AG_" + System.currentTimeMillis();
        }
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss"));
        }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCaminhao() { return caminhao; }
    public void setCaminhao(String caminhao) { this.caminhao = caminhao; }
    public String getSemanaId() { return semanaId; }
    public void setSemanaId(String semanaId) { this.semanaId = semanaId; }
    public String getSemanaLabel() { return semanaLabel; }
    public void setSemanaLabel(String semanaLabel) { this.semanaLabel = semanaLabel; }
    public String getDiaLabel() { return diaLabel; }
    public void setDiaLabel(String diaLabel) { this.diaLabel = diaLabel; }
    public String getHorario() { return horario; }
    public void setHorario(String horario) { this.horario = horario; }
    public String getEncarregado() { return encarregado; }
    public void setEncarregado(String encarregado) { this.encarregado = encarregado; }
    public String getPrioridade() { return prioridade; }
    public void setPrioridade(String prioridade) { this.prioridade = prioridade; }
    public String getPesoCarga() { return pesoCarga; }
    public void setPesoCarga(String pesoCarga) { this.pesoCarga = pesoCarga; }
    public String getTipoCarga() { return tipoCarga; }
    public void setTipoCarga(String tipoCarga) { this.tipoCarga = tipoCarga; }
    public String getObservacao() { return observacao; }
    public void setObservacao(String observacao) { this.observacao = observacao; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCriadoEm() { return criadoEm; }
    public void setCriadoEm(String criadoEm) { this.criadoEm = criadoEm; }
    public boolean isConcluido() { return concluido; }
    public void setConcluido(boolean concluido) { this.concluido = concluido; }
    public String getComentarioMotorista() { return comentarioMotorista; }
    public void setComentarioMotorista(String comentarioMotorista) { this.comentarioMotorista = comentarioMotorista; }
    public String getCaminhoPastaFoto() { return caminhoPastaFoto; }
    public void setCaminhoPastaFoto(String caminhoPastaFoto) { this.caminhoPastaFoto = caminhoPastaFoto; }
    public String getFotoBase64() { return fotoBase64; }
    public void setFotoBase64(String fotoBase64) { this.fotoBase64 = fotoBase64; }
}