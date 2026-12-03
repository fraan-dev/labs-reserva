function segundos(hora) {
    if (typeof hora !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(hora)) {
        return NaN
    }

    const [horas, minutos, segundos = 0] = hora.split(':').map(Number)
    return horas * 3600 + minutos * 60 + segundos
}

function intervalo(dados) {
    const inicio = segundos(dados?.hora_inicio)
    const fim = segundos(dados?.hora_fim)

    return inicio < fim ? { inicio, fim } : null
}

module.exports = () => (req, res) => {
    const consulta = intervalo(req.body)
    const reservas = req.body?.reservas
    const horarios = Array.isArray(reservas) ? reservas.map(intervalo) : null

    if (!consulta || !horarios || horarios.includes(null)) {
        return res.status(400).json({ erro: 'Informe intervalos válidos para a consulta e as reservas.' })
    }

    const ocupado = horarios.some(({ inicio, fim }) => inicio < consulta.fim && fim > consulta.inicio)
    return res.json({ disponivel: !ocupado })
}
