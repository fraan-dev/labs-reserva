const passport = require('passport')
const { Strategy, ExtractJwt } = require('passport-jwt')

module.exports = app => {
    const strategy = new Strategy({
        secretOrKey: app.locals.authSecret,
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        algorithms: ['HS256'],
    }, (payload, done) => {
        const usuario = app.locals.usuario
        return done(null, payload.idusuario === usuario.idusuario ? usuario : false)
    })

    passport.use(strategy)
    app.use(passport.initialize())

    return { authenticate: () => passport.authenticate('jwt', { session: false }) }
}
