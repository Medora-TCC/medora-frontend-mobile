# Pagamento de teleconsulta no app — guia de teste

Como testar o pagamento no app com **cartões de teste**. Nenhum dinheiro real é movimentado. O guia do backend (`docs/pagamentos-mercado-pago.md`, no repositório `medora-backend`) explica a conta de teste e o Access Token.

## 1. O que o app faz

1. O paciente escolhe o médico e o horário e informa o cartão.
2. O app troca os dados do cartão por um **token de uso único** direto com o Mercado Pago (o backend nunca vê o cartão).
3. O app agenda a consulta e chama `POST /api/appointments/{id}/payment` com `token`, bandeira e parcelas.
4. O valor fica **reservado** (status "Aguardando confirmação") e só é cobrado quando o médico confirma. Se ele recusar, nada é cobrado.
5. Se o cartão for recusado, a consulta fica agendada e o paciente corrige o cartão e tenta de novo, ou paga depois em **Minhas Consultas → Pagar consulta**.

Não há PIX nesta versão. Videochamada só funciona em *development build*, não no Expo Go.

## 2. Configurar o `.env`

Copie o modelo e preencha:

```bash
cp .env.example .env
```

| Variável | O que colocar |
|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | endereço da API. No **celular físico**, `localhost` não funciona: use o IP da sua máquina na rede (ex.: `http://192.168.1.7:5262`) |
| `EXPO_PUBLIC_MP_PUBLIC_KEY` | a **Public Key** da aplicação da **conta vendedora de teste** do Mercado Pago |

### Qual chave vai aqui?

| | Public Key | Access Token |
|---|---|---|
| Formato | `APP_USR-` + UUID, em blocos curtos (`APP_USR-7dd677f0-24cb-...`) | `APP_USR-` + vários números e um código longo |
| Onde usar | **aqui, no app** | só no **backend**, nos User Secrets |
| É segredo? | não: é pública por natureza, mas fica fora do código | **sim, nunca coloque no app nem no Git** |

> O campo do app é só da **Public Key**. Se colar o Access Token aqui, o app o embute no código distribuído e ele vaza.

O `.env` é ignorado pelo Git. Depois de mudar o `.env`, **reinicie o Expo limpando o cache**, senão o Metro continua com o valor antigo:

```bash
npx expo start -c
```

## 3. Rodar o app

```bash
npm ci
npx expo start -c
```

A API precisa estar no ar, com o gateway `MercadoPago` e o `PayerEmailOverride` configurados (veja o guia do backend), e com o Worker e o Mailpit rodando para o código de login por e-mail (`http://localhost:10009`).

## 4. Cartões de teste

O **nome do titular** decide o resultado.

| Bandeira | Número | CVV | Validade |
|---|---|---|---|
| Visa | `4235 6477 2802 5682` | 123 | 11/30 |
| Mastercard | `5480 8328 0103 3311` | 123 | 11/30 |
| American Express | `3753 651535 56885` | 1234 | 11/30 |
| Elo | `5067 7667 8388 8311` | 123 | 11/30 |

CPF do titular: `123.456.789-09`.

> **Testado de ponta a ponta:** Visa (`APRO` e `OTHE`). O Elo de teste é de **débito**, e o app paga como **crédito**: pode ser recusado. Prefira Visa ou Mastercard.

| Titular | Resultado |
|---|---|
| `APRO` | aprovado |
| `OTHE` | recusado |
| `FUND` | saldo insuficiente |
| `SECU` | código de segurança inválido |
| `CONT` | pendente |

> **Nunca digite um cartão real** no app durante os testes.

## 5. Roteiro

1. Entre como paciente. O código de verificação chega no Mailpit.
2. Busque um médico que atenda teleconsulta e **tenha preço** (ex.: *Maria Eduarda Barros*, R$ 120).
3. Agende em **Telemedicina**, escolha um horário e preencha o cartão (Visa, titular `APRO`).
4. O app leva para **Minhas Consultas**: a consulta aparece como **Aguardando confirmação**.
5. Para o médico confirmar (ainda sem tela), use `POST /api/appointments/{id}/confirm` com o token do médico (guia do backend). A consulta passa para **Confirmada** e aparece **Entrar na sala**.
6. Para testar a devolução: **Cancelar consulta** em uma consulta paga (precisa de mais de 24 h de antecedência).
7. Para testar a recusa do cartão: repita com o titular `OTHE`. A consulta fica agendada e aparece **Pagar consulta**.

## 6. Mensagens e o que significam

| Mensagem no app | Causa | O que fazer |
|---|---|---|
| *Não foi possível validar o cartão agora. Tente novamente em instantes.* | a Public Key não entrou no app (cache do Metro) ou o aparelho não alcançou o Mercado Pago | confira o `.env` e suba com `npx expo start -c`; olhe o terminal do Expo: uma linha `[card-token]` diz qual foi o caso |
| *Não foi possível validar o cartão. Confira os dados...* | o Mercado Pago recusou os dados (número, validade, CVV, CPF) | corrija os dados |
| *O pagamento não foi autorizado...* | cartão recusado (ex.: titular `OTHE`) | tente outro cartão |
| *Esta consulta não está aguardando pagamento.* | já paga ou cancelada | veja Minhas Consultas |
| *Não conseguimos confirmar o pagamento...* | timeout ou erro de rede **depois** de enviar | confira Minhas Consultas **antes** de tentar de novo |

As linhas `[card-token]` só aparecem em desenvolvimento e **nunca** trazem dados do cartão.

## 7. Cuidados

- O cartão e o CVV ficam só na memória da tela e são descartados ao sair dela. Não são gravados nem registrados em log.
- Os dados de demonstração (formulário pré-preenchido, médico fixo) foram removidos do pagamento.
- `targetSdkVersion: 34` no `app.json` está defasado para publicação na Play Store; ajuste antes de publicar.
