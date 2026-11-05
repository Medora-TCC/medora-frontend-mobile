#!/usr/bin/env node

// Expõe a API local pelo ngrok. Com NGROK_DOMAIN no .env o endereço é sempre o mesmo,
// que é o que o APK precisa; sem ele o ngrok escolhe um endereço que pode mudar.

const { spawn } = require("child_process");

const API_PORT = 5262;

try {
  process.loadEnvFile(".env");
} catch {
  // sem .env segue sem domínio fixo
}

const domain = process.env.NGROK_DOMAIN?.trim();
const args = ["http", String(API_PORT)];

if (domain) args.push(`--url=https://${domain}`);
else console.warn("NGROK_DOMAIN vazio: o endereço pode mudar e não serve para o APK.");

const ngrok = spawn("ngrok", args, { stdio: "inherit" });

ngrok.on("error", (error) => {
  console.error(`Não consegui abrir o ngrok: ${error.message}`);
  process.exit(1);
});
ngrok.on("exit", (code) => process.exit(code ?? 0));
