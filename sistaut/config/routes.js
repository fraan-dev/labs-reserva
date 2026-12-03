module.exports = app => {
    app.post('/usuarios/signin', app.api.usuarios.signin)
}
