# Sistema de Agendamento Logístico — Consórcio Força Sul

Estrutura completa dividida em **Front-end** (HTML/CSS/JS modular) e **Back-end** (Java 17 + Spring Boot).

## Estrutura de Pastas
- `frontend/` — Interface responsiva (Dashboard, Grade Seg-Sáb, Carteira do Motorista, Dados Mestre).
- `backend-java/` — API REST em Java Spring Boot, persistência sem planilha e organização automática de fotos.

## Como conectar Front-end e Back-end
1. Suba o `backend-java` (localmente via `mvn spring-boot:run` ou hospedado via `Dockerfile`).
2. Abra `frontend/js/config.js` e preencha `API_JAVA_URL` com o endereço da API (ex: `"http://localhost:8080/api"`).
3. Hospede a pasta `frontend/` no **GitHub Pages** para acesso via celular e computador.
