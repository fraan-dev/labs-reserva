<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class SisAutController extends Controller
{
    public function signin(Request $request): JsonResponse
    {
        $dados = $request->isJson() ? json_decode($request->getContent(), true) : null;
        $email = $dados['email'] ?? null;
        $senha = $dados['senha'] ?? null;

        if (! is_string($email) || trim($email) === ''
            || ! is_string($senha) || $senha === '' || strlen($senha) > 72) {
            return $this->erro('Dados incompletos ou inválidos', 400);
        }

        try {
            $resposta = Http::acceptJson()
                ->withoutRedirecting()
                ->connectTimeout(2)
                ->timeout(5)
                ->post(rtrim(config('services.sistaut.url'), '/').'/usuarios/signin', [
                    'email' => trim($email),
                    'senha' => $senha,
                ]);
        } catch (ConnectionException) {
            return $this->erro('Servidor de autenticação indisponível.', 503);
        }

        $status = $resposta->status();
        $retorno = $resposta->json();

        if (! in_array($status, [200, 400, 401], true)
            || ! is_string($retorno['msg'] ?? null)
            || ! is_string($retorno['msg_erro'] ?? null)
            || ($retorno['num_erro'] ?? null) !== ($status === 200 ? 0 : 1)
            || ($status === 200 && ! is_string($retorno['res']['token'] ?? null))) {
            return $this->erro('Resposta inválida do servidor de autenticação.', 502);
        }

        return response()->json($retorno, $status);
    }

    private function erro(string $mensagem, int $status): JsonResponse
    {
        return response()->json([
            'msg' => '',
            'msg_erro' => $mensagem,
            'num_erro' => 1,
        ], $status);
    }
}
