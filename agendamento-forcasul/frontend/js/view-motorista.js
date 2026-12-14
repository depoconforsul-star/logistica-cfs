let caminhaoTentativaMot = "";
let caminhaoLogadoMot = "";

function pedirSenhaMotorista(caminhao) {
    caminhaoTentativaMot = caminhao;
    document.getElementById("lblMotCaminhao").innerText = caminhao;
    document.getElementById("inpSenhaMotorista").value = "";
    abrirModal("modalSenhaMotorista");
}

function validarLoginMotorista(e) {
    e.preventDefault();
    const senha = document.getElementById("inpSenhaMotorista").value;
    if (CONFIG.SENHAS_MOTORISTAS[caminhaoTentativaMot] === senha) {
        caminhaoLogadoMot = caminhaoTentativaMot;
        fecharModal("modalSenhaMotorista");
        document.getElementById("motCarteiraTitulo").innerText = `🚛 ${caminhaoLogadoMot}`;
        carregarFiltroSemanasMotorista();
        navegarPara("screen-motorista-carteira");
        renderizarCarteiraMotorista();
    } else {
        alert("Senha incorreta para o caminhão " + caminhaoTentativaMot);
    }
}

function sairMotorista() {
    caminhaoLogadoMot = "";
    navegarPara("screen-dashboard");
}

function carregarFiltroSemanasMotorista() {
    const sel = document.getElementById("filtroDiaMotorista");
    const semanas = CalendarService.gerarSemanasOperacionais();
    sel.innerHTML = `<option value="">Todas as Semanas Agendadas</option>` +
        semanas.map(s => `<option value="${s.id}">${s.titulo}</option>`).join("");
}

async function renderizarCarteiraMotorista() {
    const cont = document.getElementById("listaAtividadesMotorista");
    cont.innerHTML = `<div class="card"><p style="color:#00aeef;">⏳ Carregando carteira de trabalho...</p></div>`;
    const filtroSem = document.getElementById("filtroDiaMotorista").value;
    const todos = await StorageService.listarTodos();

    const minhas = todos.filter(x =>
        x.caminhao === caminhaoLogadoMot &&
        x.status === "APROVADO" &&
        (!filtroSem || x.semanaId === filtroSem)
    );

    if (minhas.length === 0) {
        cont.innerHTML = `<div class="card"><p>Nenhuma atividade aprovada na carteira para este filtro.</p></div>`;
        return;
    }

    cont.innerHTML = minhas.map(item => `
        <div class="card ${item.concluido ? 'border-blue' : 'border-green'}">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong style="color:#00aeef;">📅 ${item.diaLabel} | ⏰ ${item.horario}</strong>
                <span>${item.concluido ? '✅ CONCLUÍDO' : '⏳ PENDENTE'}</span>
            </div>
            <p style="font-size:13.5px; margin:8px 0; line-height:1.5;">
                <b>👤 Encarregado:</b> ${item.encarregado} | <b>⚡ Prioridade:</b> ${item.prioridade}<br>
                <b>⚖️ Peso:</b> ${item.pesoCarga} | <b>📦 Ocupação:</b> ${item.tipoCarga}<br>
                <b>📍 Trajeto:</b> ${item.origem || '-'} ➔ ${item.destino || '-'}<br>
                ${item.observacao ? `<b>📝 Obs:</b> ${item.observacao}` : ""}
            </p>
            ${item.concluido ? `
                <div class="item-box">
                    <b>💬 Comentário do Motorista:</b> ${item.comentarioMotorista}<br>
                    <small style="color:#7dd3fc;">📁 Pasta no Drive: ${item.caminhoPastaVirtual}</small><br>
                    ${item.linkFotoDrive ? `<a href="${item.linkFotoDrive}" target="_blank" style="display:inline-block; margin-top:6px; font-weight:bold; color:#4ade80;">📷 Abrir Foto no Google Drive</a>` : ""}
                </div>
            ` : `
                <div class="item-box">
                    <div class="form-group">
                        <label>Comentário da Atividade (Legenda da Foto) <span>*</span></label>
                        <textarea id="com_${item.id}" rows="2" placeholder="Descreva o içamento/transporte realizado..."></textarea>
                    </div>
                    <label style="font-size:12.5px; font-weight:bold;">Anexar Foto Final (Câmera ou Galeria) <span>*</span></label>
                    <div class="photo-buttons">
                        <label class="btn-photo-opt">📷 Tirar Foto Agora<input type="file" id="cam_${item.id}" accept="image/*" capture="environment" class="hidden" onchange="marcarFotoSelecionada('${item.id}', 'cam')"></label>
                        <label class="btn-photo-opt">🖼️ Escolher da Galeria<input type="file" id="gal_${item.id}" accept="image/*" class="hidden" onchange="marcarFotoSelecionada('${item.id}', 'gal')">
                    </div>
                    <small id="statusFoto_${item.id}" style="display:block; margin-bottom:8px; color:#4ade80; font-weight:bold;"></small>
                    <button type="button" id="btnFin_${item.id}" class="btn-submit btn-green" onclick="concluirAtividadeMot('${item.id}')">✅ Finalizar Atividade e Salvar Foto</button>
                </div>
            `}
        </div>
    `).join("");
}

function marcarFotoSelecionada(id, origem) {
    const input = document.getElementById(`${origem}_${id}`);
    if (input.files && input.files[0]) {
        document.getElementById(`statusFoto_${id}`).innerText = `📸 Foto anexada: ${input.files[0].name}`;
        document.getElementById(`${origem === 'cam' ? 'gal' : 'cam'}_${id}`).value = "";
    }
}

async function concluirAtividadeMot(id) {
    const comentario = document.getElementById(`com_${id}`).value.trim();
    const arquivo = document.getElementById(`cam_${id}`).files[0] || document.getElementById(`gal_${id}`).files[0];
    if (!comentario) return alert("Preencha o comentário da atividade!");
    if (!arquivo) return alert("Tire uma foto ou escolha uma da galeria!");

    const btn = document.getElementById(`btnFin_${id}`);
    btn.disabled = true;
    btn.style.opacity = "0.65";
    btn.innerText = "⏳ Enviando foto para o Google Drive...";

    const fotoBase64 = await comprimirImagem(arquivo);
    await StorageService.finalizarAtividadeMotorista(id, comentario, fotoBase64);
    alert("✅ Atividade concluída e foto salva nas pastas do Google Drive!");
    renderizarCarteiraMotorista();
}
