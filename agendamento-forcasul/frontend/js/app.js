function formatarExibicaoFrota(cam) {
    const temIcone = /^(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/.test(cam);
    return temIcone ? cam : `🚛 ${cam}`;
}

function atualizarInterfacesCaminhoes() {
    const gridSol = document.getElementById("gridCaminhoesSolicitante");
    if (gridSol) {
        gridSol.innerHTML = CONFIG.CAMINHOES.map(cam => `
            <button type="button" class="btn-truck" onclick="abrirAgendaCaminhao('${cam}')">
                <span>${formatarExibicaoFrota(cam)}</span>
                <span>📅 ➔</span>
            </button>
        `).join("");
    }

    const gridMot = document.getElementById("gridCaminhoesMotorista");
    if (gridMot) {
        gridMot.innerHTML = CONFIG.CAMINHOES.map(cam => `
            <button type="button" class="btn-truck" style="border-color: var(--green); color: #166534;" onclick="pedirSenhaMotorista('${cam}')">
                <span>${formatarExibicaoFrota(cam)}</span>
                <span>🔐 Entrar</span>
            </button>
        `).join("");
    }

    const gridRes = document.getElementById("gridCaminhoesResolucoes");
    if (gridRes) {
        gridRes.innerHTML = CONFIG.CAMINHOES.map(cam => `
            <button type="button" class="btn-truck" style="border-color: #0284c7; color: #0369a1;" onclick="selecionarCaminhaoResolucao('${cam}')">
                <span>${formatarExibicaoFrota(cam)}</span>
                <span>📸 Ver</span>
            </button>
        `).join("");
    }

    const selAdm = document.getElementById("filtroAdmCaminhao");
    if (selAdm) {
        selAdm.innerHTML = `<option value="">Todos os Equipamentos</option>`;
        CONFIG.CAMINHOES.forEach(cam => selAdm.options.add(new Option(formatarExibicaoFrota(cam), cam)));
    }

    const selRes = document.getElementById("filtroResCaminhao");
    if (selRes) {
        selRes.innerHTML = `<option value="">Todos os Equipamentos</option>`;
        CONFIG.CAMINHOES.forEach(cam => selRes.options.add(new Option(formatarExibicaoFrota(cam), cam)));
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    atualizarInterfacesCaminhoes();
    await StorageService.carregarConfigRemota();
    atualizarInterfacesCaminhoes();
});
