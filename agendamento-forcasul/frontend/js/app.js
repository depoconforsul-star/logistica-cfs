document.addEventListener("DOMContentLoaded", () => {
    const gridSol = document.getElementById("gridCaminhoesSolicitante");
    gridSol.innerHTML = CONFIG.CAMINHOES.map(cam => `
        <button type="button" class="btn-truck" onclick="abrirAgendaCaminhao('${cam}')">
            <span>🚛 ${cam}</span>
            <span>📅 ➔</span>
        </button>
    `).join("");

    const gridMot = document.getElementById("gridCaminhoesMotorista");
    gridMot.innerHTML = CONFIG.CAMINHOES.map(cam => `
        <button type="button" class="btn-truck" style="border-color: var(--green); color: #166534;" onclick="pedirSenhaMotorista('${cam}')">
            <span>🚛 ${cam}</span>
            <span>🔐 Entrar</span>
        </button>
    `).join("");

    const gridRes = document.getElementById("gridCaminhoesResolucoes");
    if (gridRes) {
        gridRes.innerHTML = CONFIG.CAMINHOES.map(cam => `
            <button type="button" class="btn-truck" style="border-color: #0284c7; color: #0369a1;" onclick="selecionarCaminhaoResolucao('${cam}')">
                <span>🚛 ${cam}</span>
                <span>📸 Ver</span>
            </button>
        `).join("");
    }

    const selAdm = document.getElementById("filtroAdmCaminhao");
    const selRes = document.getElementById("filtroResCaminhao");
    CONFIG.CAMINHOES.forEach(cam => {
        selAdm.options.add(new Option(cam, cam));
        if (selRes) selRes.options.add(new Option(cam, cam));
    });
});
