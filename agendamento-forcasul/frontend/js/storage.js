const StorageService = {
    STORAGE_KEY: "forcasul_agendamentos_v2",

    async listarTodos() {
        if (CONFIG.API_JAVA_URL) {
            const res = await fetch(`${CONFIG.API_JAVA_URL}/agendamentos`);
            return await res.json();
        }
        const raw = localStorage.getItem(this.STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    },

    async salvarTodos(lista) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(lista));
    },

    async criarSolicitacao(novo) {
        if (CONFIG.API_JAVA_URL) {
            const res = await fetch(`${CONFIG.API_JAVA_URL}/agendamentos`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(novo)
            });
            return await res.json();
        }

        const todos = await this.listarTodos();
        const existentes = todos.filter(item =>
            item.caminhao === novo.caminhao &&
            item.semanaId === novo.semanaId &&
            item.diaLabel === novo.diaLabel &&
            item.horario === novo.horario &&
            item.status !== "RECUSADO"
        );

        novo.id = "AG_" + Date.now();
        novo.criadoEm = new Date().toLocaleString('pt-BR');
        novo.concluido = false;
        novo.comentarioMotorista = "";
        novo.fotoBase64 = "";

        if (existentes.length === 0) {
            novo.status = "APROVADO";
        } else {
            novo.status = "EM DISPUTA";
            existentes.forEach(ex => { ex.status = "EM DISPUTA"; });
        }

        todos.push(novo);
        await this.salvarTodos(todos);
        return novo;
    },

    async aprovarDisputa(idVencedor) {
        if (CONFIG.API_JAVA_URL) {
            await fetch(`${CONFIG.API_JAVA_URL}/agendamentos/${idVencedor}/aprovar`, { method: "PUT" });
            return;
        }
        const todos = await this.listarTodos();
        const vencedor = todos.find(x => x.id === idVencedor);
        if (!vencedor) return;

        todos.forEach(item => {
            if (item.caminhao === vencedor.caminhao &&
                item.semanaId === vencedor.semanaId &&
                item.diaLabel === vencedor.diaLabel &&
                item.horario === vencedor.horario) {
                item.status = (item.id === idVencedor) ? "APROVADO" : "RECUSADO";
            }
        });
        await this.salvarTodos(todos);
    },

    async resetarHorario(caminhao, semanaId, diaLabel, horario) {
        if (CONFIG.API_JAVA_URL) {
            await fetch(`${CONFIG.API_JAVA_URL}/agendamentos/resetar`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ caminhao, semanaId, diaLabel, horario })
            });
            return;
        }
        let todos = await this.listarTodos();
        todos = todos.filter(item => !(
            item.caminhao === caminhao &&
            item.semanaId === semanaId &&
            item.diaLabel === diaLabel &&
            item.horario === horario
        ));
        await this.salvarTodos(todos);
    },

    async finalizarAtividadeMotorista(id, comentario, fotoBase64) {
        if (CONFIG.API_JAVA_URL) {
            await fetch(`${CONFIG.API_JAVA_URL}/agendamentos/${id}/concluir`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ comentario, fotoBase64 })
            });
            return;
        }
        const todos = await this.listarTodos();
        const item = todos.find(x => x.id === id);
        if (item) {
            item.concluido = true;
            item.comentarioMotorista = comentario;
            item.fotoBase64 = fotoBase64;
            item.caminhoPastaVirtual = `Carteira de Motoristas Içamento / ${item.caminhao} / ${item.diaLabel} / ${item.horario.replace(":", "h")}`;
        }
        await this.salvarTodos(todos);
    }
};