# FBI Wanted Mobile

Aplicativo em React Native com Expo para gerenciar casos investigativos e consultar a lista pública de procurados do FBI. O CRUD usa a API Spring Boot/MongoDB deste projeto.

## Requisitos

- Node.js LTS e npm
- Expo Go no celular ou um emulador Android/iOS
- Backend Spring Boot e MongoDB em execução

## Instalação e configuração

Na raiz do projeto:

```bash
npm install
```

Configure o endereço base do backend em `.env` usando [`.env.example`](./.env.example) como modelo:

```env
EXPO_PUBLIC_API_URL=http://localhost:8080
```

Copie o exemplo para `.env` (PowerShell: `Copy-Item .env.example .env`) e escolha a URL apropriada. Informe somente a origem, sem `/api` no final:

- **Expo Web ou simulador iOS:** `http://localhost:8080`
- **Emulador Android padrão:** `http://10.0.2.2:8080`
- **Celular físico com Expo Go:** `http://<IP-LOCAL-DO-COMPUTADOR>:8080` (mesma rede Wi-Fi)

O Expo carrega `EXPO_PUBLIC_*` no bundle do aplicativo. Use essa variável apenas para dados públicos, como a URL da API; nunca coloque nela a URI, senha ou credenciais do MongoDB Atlas. A variável `MONGODB_URI` deve existir somente no ambiente do backend.

Após alterar `.env`, reinicie o Expo para carregar o novo valor. Em dispositivo físico, verifique também se o firewall permite conexões na porta `8080` e se o computador e o celular estão na mesma rede.

## Executar

```bash
npx expo start
```

Leia o QR code com o Expo Go, ou pressione `a` para abrir no emulador Android e `i` para o simulador iOS. O backend deve estar acessível pelo dispositivo escolhido.

## Funcionalidades

- **Meus casos:** lista `GET /api/procurados`, atualização por pull-to-refresh, criação, edição via `PUT /api/procurados/{id}` e exclusão com confirmação via `DELETE`.
- **Novo/editar caso:** título obrigatório, descrição, recompensa, URL da imagem, status de investigação e observações.
- **Lista do FBI:** consulta `GET /api/fbi/externo` no backend e permite salvar um procurado na lista pessoal. O app envia os campos do resumo do FBI no formato esperado pelo backend.

As rotas e nomes dos campos utilizados estão alinhados ao contrato Spring Boot: `fbiUid`, `titulo`, `descricao`, `recompensa`, `imagemUrl`, `statusInvestigacao` e `observacoesUsuario`.
