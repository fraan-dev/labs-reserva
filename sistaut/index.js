const express = require('express')
const consign = require('consign')

const app = express()
const {
    SISAUT_HOST = 'localhost',
    SISAUT_PORT = '3000',
    SISAUT_AUTH_SECRET,
    SISAUT_EMAIL,
    SISAUT_SENHA,
} = process.env

if (!SISAUT_AUTH_SECRET || Buffer.byteLength(SISAUT_AUTH_SECRET) < 32
    || !SISAUT_EMAIL || !SISAUT_SENHA || Buffer.byteLength(SISAUT_SENHA) > 72) {
    throw new Error('Configure o e-mail, uma senha de até 72 bytes e um segredo de pelo menos 32 bytes no .env.')
}

const port = Number(SISAUT_PORT)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Configure uma porta válida em SISAUT_PORT.')
}

app.locals.authSecret = SISAUT_AUTH_SECRET
app.locals.usuario = { idusuario: '1', email: SISAUT_EMAIL }

consign({ cwd: __dirname })
    .include('config/middlewares.js')
    .then('config/passport.js')
    .then('api')
    .then('config/routes.js')
    .into(app)

app.listen(port, SISAUT_HOST, () => {
    console.log(`SisAUT disponível em http://${SISAUT_HOST}:${port}`)
})
