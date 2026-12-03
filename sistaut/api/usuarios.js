const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

module.exports = app => {
    const { usuario, authSecret } = app.locals
    const hash = bcrypt.hashSync(process.env.SISAUT_SENHA, 10)

    const signin = (req, res, next) => {
        const { email, senha } = req.body ?? {}

        if (typeof email !== 'string' || !email.trim()
            || typeof senha !== 'string' || !senha.length || Buffer.byteLength(senha) > 72) {
            return res.status(400).json({
                msg: '',
                msg_erro: 'Dados incompletos ou inválidos',
                num_erro: 1,
            })
        }

        bcrypt.compare(senha, hash, (erro, senhaValida) => {
            if (erro) {
                return next(erro)
            }

            if (!senhaValida || email.trim() !== usuario.email) {
                return res.status(401).json({
                    msg: '',
                    msg_erro: 'Login ou senha incorretos!',
                    num_erro: 1,
                })
            }

            const token = jwt.sign({ idusuario: usuario.idusuario }, authSecret, {
                algorithm: 'HS256',
                expiresIn: '1h',
            })

            return res.json({
                msg: 'Autenticação do Usuário realizado/a com SUCESSO!',
                msg_erro: '',
                num_erro: 0,
                res: { ...usuario, token },
            })
        })
    }

    return { signin }
}
