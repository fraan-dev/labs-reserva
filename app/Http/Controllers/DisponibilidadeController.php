<?php

namespace App\Http\Controllers;

use App\Models\Laboratorio;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class DisponibilidadeController extends Controller
{
    public function __invoke(Request $request, Laboratorio $laboratorio): JsonResponse
    {
        $token = $request->bearerToken();

        if (! $token) {
            return response()->json(['erro' => 'Informe um token Bearer válido.'], 401);
        }

        $dados = $request->validate([
            'data' => ['required', 'date_format:Y-m-d'],
            'hora_inicio' => ['required', 'date_format:H:i'],
            'hora_fim' => ['required', 'date_format:H:i', 'after:hora_inicio'],
        ]);

        $horarios = $laboratorio->reservas()
            ->whereDate('data', $dados['data'])
            ->get(['hora_inicio', 'hora_fim']);

        try {
            $resposta = Http::acceptJson()
                ->withToken($token)
                ->withoutRedirecting()
                ->connectTimeout(2)
                ->timeout(5)
                ->post(rtrim(config('services.sistaut.url'), '/').'/disponibilidade', [
                    'hora_inicio' => $dados['hora_inicio'],
                    'hora_fim' => $dados['hora_fim'],
                    'reservas' => $horarios->toArray(),
                ]);
        } catch (ConnectionException) {
            return response()->json(['erro' => 'Serviço de disponibilidade indisponível.'], 503);
        }

        if ($resposta->unauthorized()) {
            return response()->json(['erro' => 'Informe um token Bearer válido.'], 401);
        }

        $disponivel = $resposta->json('disponivel');

        if (! $resposta->ok() || ! is_bool($disponivel)) {
            return response()->json(['erro' => 'Resposta inválida do serviço de disponibilidade.'], 502);
        }

        return response()->json([
            'laboratorio_id' => $laboratorio->id,
            ...$dados,
            'disponivel' => $disponivel,
        ]);
    }
}
