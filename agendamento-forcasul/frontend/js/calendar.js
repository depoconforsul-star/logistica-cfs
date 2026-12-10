const CalendarService = {
    gerarSemanasOperacionais() {
        const lista = [];
        let dataBase2026 = new Date(2026, 11, 14);
        for (let s = 51; s <= 52; s++) {
            lista.push(this.montarObjetoSemana(s, 2026, dataBase2026));
            dataBase2026.setDate(dataBase2026.getDate() + 7);
        }
        let dataBase2027 = new Date(2026, 11, 28);
        for (let s = 1; s <= 52; s++) {
            lista.push(this.montarObjetoSemana(s, 2027, dataBase2027));
            dataBase2027.setDate(dataBase2027.getDate() + 7);
        }
        return lista;
    },

    montarObjetoSemana(numSemana, ano, segundaFeira) {
        const dias = [];
        for (let i = 0; i < 6; i++) {
            const d = new Date(segundaFeira);
            d.setDate(segundaFeira.getDate() + i);
            const dataFormatada = d.toLocaleDateString('pt-BR');
            dias.push({
                nomeDia: CONFIG.DIAS_SEMANA[i],
                dataStr: dataFormatada,
                labelCompleto: `${CONFIG.DIAS_SEMANA[i]} (${dataFormatada})`
            });
        }
        return {
            id: `S${numSemana}_${ano}`,
            titulo: `SEMANA ${numSemana} (${ano}) | Período: ${dias[0].dataStr} até ${dias[5].dataStr}`,
            dias: dias
        };
    }
};