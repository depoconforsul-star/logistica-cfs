package com.forcasul.logistica.service;

import com.forcasul.logistica.model.Agendamento;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Base64;

@Service
public class ArquivoFotoService {

    @Value("${app.fotos.diretorio-raiz:Carteira de Motoristas Icamento}")
    private String diretorioRaiz;

    public String salvarFotoComLegenda(Agendamento ag, String fotoBase64, String comentario) {
        try {
            String diaLimpo = sanitizarNome(ag.getDiaLabel());
            String horaLimpa = sanitizarNome(ag.getHorario().replace(":", "h"));
            String caminhaoLimpo = sanitizarNome(ag.getCaminhao());

            // Estrutura: Carteira de Motoristas Icamento / Caminhao / Dia / Hora
            Path pastaDestino = Paths.get(diretorioRaiz, caminhaoLimpo, diaLimpo, horaLimpa);
            Files.createDirectories(pastaDestino);

            if (fotoBase64 != null && !fotoBase64.isEmpty()) {
                String dadosBase64 = fotoBase64.contains(",") ? fotoBase64.split(",")[1] : fotoBase64;
                byte[] bytesImagem = Base64.getDecoder().decode(dadosBase64);
                Path arquivoFoto = pastaDestino.resolve("foto_final_" + ag.getId() + ".jpg");
                Files.write(arquivoFoto, bytesImagem);
            }

            String conteudoLegenda = "CAMINHAO: " + ag.getCaminhao() + "\n" +
                    "SEMANA: " + ag.getSemanaLabel() + "\n" +
                    "DIA / HORARIO: " + ag.getDiaLabel() + " - " + ag.getHorario() + "\n" +
                    "ENCARREGADO: " + ag.getEncarregado() + "\n" +
                    "PRIORIDADE: " + ag.getPrioridade() + " | PESO: " + ag.getPesoCarga() + " | TIPO: " + ag.getTipoCarga() + "\n" +
                    "COMENTARIO / LEGENDA DO MOTORISTA: " + comentario + "\n";

            Path arquivoLegenda = pastaDestino.resolve("legenda_atividade_" + ag.getId() + ".txt");
            Files.writeString(arquivoLegenda, conteudoLegenda, StandardCharsets.UTF_8);

            return pastaDestino.toAbsolutePath().toString();
        } catch (Exception e) {
            throw new RuntimeException("Erro ao salvar foto e legenda nas pastas: " + e.getMessage(), e);
        }
    }

    private String sanitizarNome(String texto) {
        if (texto == null) return "SEM_INFO";
        return texto.replaceAll("[\\\\/:*?\"<>|]", "-").trim();
    }
}