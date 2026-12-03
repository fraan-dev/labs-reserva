module.exports = app => {
    app.post('/usuarios/signin', app.api.usuarios.signin)
    app.post('/disponibilidade', app.config.passport.authenticate(), app.api.disponibilidade)
}
