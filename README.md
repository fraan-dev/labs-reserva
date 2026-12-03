<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

# LabsReserva

Sistema web desenvolvido com Laravel para gerenciamento e reserva de laboratórios de informática.

O projeto foi criado como atividade acadêmica da disciplina de Sistemas Distribuídos, com o objetivo de aplicar conceitos de desenvolvimento web, organização em Laravel, operações CRUD e comunicação entre sistemas por meio de API.

---

## Sobre o projeto

O **LabsReserva** permite organizar reservas de laboratórios de forma simples.

O usuário pode:

- visualizar os laboratórios disponíveis;
- consultar as reservas cadastradas;
- realizar uma nova reserva;
- editar uma reserva existente;
- excluir uma reserva;
- evitar conflitos de horário para o mesmo laboratório.

Os laboratórios já são previamente cadastrados no sistema.

---

## Tecnologias utilizadas

- PHP
- Laravel
- Blade
- HTML
- CSS
- SQLite
- Composer
- Node.js e Express no SisAUT

Também foi adicionada uma API para permitir a comunicação do LabsReserva com outros sistemas.

---

## Funcionalidades

### Laboratórios

O sistema possui laboratórios previamente cadastrados, contendo informações como:

- nome;
- localização;
- descrição;
- capacidade, quando informada.

Atualmente são utilizados:

- Laboratório I — Prédio Principal - Sala 69
- Laboratório II — Prédio Principal - Sala 73
- Laboratório III — Prédio Principal - Sala 84

### Reservas

É possível cadastrar uma reserva informando:

- laboratório;
- responsável;
- data;
- hora de início;
- hora de término;
- finalidade.

Também é possível editar e excluir reservas já cadastradas.

### Validação de horários

Antes de registrar ou atualizar uma reserva, o sistema verifica se já existe outra reserva para:

- o mesmo laboratório;
- a mesma data;
- um horário que se sobreponha ao horário informado.

Caso exista conflito, a nova reserva não é permitida.

---

## CRUD

O projeto utiliza as principais operações de CRUD:

- **Create:** criar uma nova reserva;
- **Read:** visualizar laboratórios e reservas;
- **Update:** editar uma reserva existente;
- **Delete:** excluir uma reserva.

---

## Estrutura principal do projeto

```text
labs-reserva
│
├── app
│   ├── Http/Controllers
│   │   ├── DisponibilidadeController.php
│   │   └── SisAutController.php
│   └── Models
│       ├── Laboratorio.php
│       └── Reserva.php
│
├── database
│   ├── migrations
│   └── seeders
│
├── public
│
├── resources
│   └── views
│       ├── home.blade.php
│       ├── laboratorios.blade.php
│       ├── reservas.blade.php
│       ├── nova-reserva.blade.php
│       └── editar-reserva.blade.php
│
├── routes
│   ├── web.php
│   └── api.php
├── sistaut
│   ├── api
│   │   ├── disponibilidade.js
│   │   └── usuarios.js
│   ├── config
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
└── README.md
```

## Unidade 2

O Laravel recebe as chamadas dos outros grupos. O SisAUT autentica a conta de demonstração e emite o JWT. Na consulta de disponibilidade, o Laravel seleciona as reservas do laboratório e da data e envia ao Node.js apenas os horários. O Node.js informa se há sobreposição.

### Como executar no Windows

Você precisa de PHP 8.4.1 ou superior, Composer e Node.js 22 ou superior. Use dois terminais na pasta do projeto.

No primeiro terminal, prepare o Laravel. Execute o bloco de criação do banco somente para uma instalação nova. Se o SQLite já existe e contém os laboratórios, use o banco atual.

```powershell
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
composer install
if (-not (Select-String -Path .env -Pattern '^APP_KEY=\S' -Quiet)) {
    php artisan key:generate
}

if (-not (Test-Path database/database.sqlite)) {
    New-Item -ItemType File database/database.sqlite
    php artisan migrate --seed
}

php artisan serve --host=127.0.0.1 --port=8000
```

No segundo terminal, prepare o SisAUT.

```powershell
cd sistaut
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
npm.cmd ci
```

No arquivo `sistaut/.env`, preencha `SISAUT_EMAIL` e `SISAUT_SENHA` com as credenciais da conta de demonstração. Preencha `SISAUT_AUTH_SECRET` com o valor gerado pelo comando abaixo. Guarde o segredo no servidor.

```powershell
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Depois de salvar a configuração, inicie o SisAUT.

```powershell
npm.cmd start
```

O Laravel usa `SISAUT_URL=http://localhost:3000` quando a variável estiver ausente no `.env` da raiz. Se você mudar a porta do Node.js, ajuste `SISAUT_URL` e reinicie o Laravel.

### Interface para os outros grupos

| Método e rota no Laravel | Uso |
|---|---|
| `GET /api/laboratorios` | Lista os laboratórios e seus IDs. |
| `POST /api/usuarios/signin` | Recebe `email` e `senha` em JSON e retorna o JWT em `res.token`. |
| `GET /api/laboratorios/{id}/disponibilidade` | Recebe `data` em `AAAA-MM-DD`, `hora_inicio` e `hora_fim` em `HH:mm`, e o cabeçalho `Authorization: Bearer <token>`. |

Exemplo no PowerShell. Use as credenciais de demonstração fornecidas pelo grupo responsável.

```powershell
$base = 'http://127.0.0.1:8000'
$credenciais = @{
    email = 'EMAIL_DE_DEMONSTRACAO'
    senha = 'SENHA_DE_DEMONSTRACAO'
} | ConvertTo-Json

$login = Invoke-RestMethod -Method Post -Uri "$base/api/usuarios/signin" `
    -ContentType 'application/json' -Body $credenciais

Invoke-RestMethod -Uri "$base/api/laboratorios"
Invoke-RestMethod `
    -Uri "$base/api/laboratorios/1/disponibilidade?data=2026-12-10&hora_inicio=10:00&hora_fim=11:00" `
    -Headers @{ Authorization = "Bearer $($login.res.token)"; Accept = 'application/json' }
```

Substitua o ID `1` por um ID retornado pela lista. O campo `disponivel` vale `true` quando o intervalo está livre e `false` quando há conflito. Um horário que começa exatamente quando outra reserva termina está livre, desde que nenhuma outra reserva coincida. O token expira em uma hora.

### Demonstração na rede da turma

Use uma base de demonstração. No computador que hospeda os serviços, encontre o IPv4 da rede da turma com `ipconfig` e inicie o Laravel com esse endereço e a depuração desativada. Mantenha o SisAUT em `localhost:3000`.

```powershell
$env:APP_DEBUG = 'false'
php artisan serve --host=IP_DO_COMPUTADOR_SERVIDOR --port=8000
```

No computador do outro grupo, troque `$base` por `http://IP_DO_COMPUTADOR_SERVIDOR:8000` e execute o exemplo de login e disponibilidade. Para registrar a validação da apresentação, confirme que a consulta retorna HTTP `200` e o campo `disponivel` nesse segundo computador.
