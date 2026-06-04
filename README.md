# 🏭 Assembly Line Dashboard

![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-green)
![Ecosystem](https://img.shields.io/badge/Ecosystem-Node.js%20%7C%20React-blue)
![Automation](https://img.shields.io/badge/Automation-Factory%20I%2FO%20%7C%20Modbus%20TCP-orange)

## 📖 Sobre o Projeto

O **Assembly Line Dashboard** é uma solução *Full-Stack* de Monitoramento e Controle (SCADA/Supervisório) desenvolvida para interagir com uma linha de montagem industrial simulada. 

O objetivo principal do projeto é extrair dados em tempo real de uma planta virtual (Factory I/O) controlada por um PLC (Controlador Lógico Programável) virtual, processar essas informações através de um *Gateway* e exibi-las em uma interface gráfica moderna, permitindo a análise de métricas de produção, status de equipamentos e atuação remota.

---

## 🧩 Arquitetura e Componentes

O projeto é dividido em 4 camadas principais que interagem entre si para garantir o fluxo contínuo de dados:

### 1. Frontend (Dashboard Visual)
* **Função:** Fornecer a Interface Homem-Máquina (IHM) na web. Exibe gráficos de produtividade, status dos sensores e atuadores (ligado/desligado/falha) e botões de comando.
* **Tecnologias:** React.js, TailwindCSS (ou framework similar), Recharts/Chart.js para visualização de dados e Socket.io-client.
* **Interação:** Comunica-se exclusivamente com o Backend (Node.js) via WebSockets para receber atualizações instantâneas sem necessidade de *polling* (recarregamento da página).

### 2. Backend (Servidor / Gateway de Comunicação)
* **Função:** Atuar como uma ponte (middleware/gateway) entre a rede industrial (PLC) e a rede corporativa/web (Frontend). 
* **Tecnologias:** Node.js, Express, Socket.io, e bibliotecas de comunicação industrial (ex: `modbus-serial` ou `node-opcua`).
* **Interação:** Possui rotinas rodando em *background* que consultam o PLC Virtual em intervalos de milissegundos (ex: lendo *Coils* e *Registers* via Modbus TCP). Quando identifica uma mudança de estado, emite um evento (broadcast) para os clientes conectados no Frontend via WebSockets.

### 3. PLC Virtual (Controlador)
* **Função:** É o "cérebro" da linha de montagem. Executa a lógica de controle (Ladder, Texto Estruturado, etc.), tomando decisões baseadas nos sensores e acionando os motores e esteiras.
* **Tecnologias:** Pode ser o Control I/O, Siemens S7-PLCSIM, Codesys, ou similar.
* **Interação:** Lê e escreve dados fisicamente (virtualmente) no Factory I/O. Ao mesmo tempo, atua como um Servidor Modbus TCP (ou OPC UA Server) para que o Node.js possa ler suas variáveis de memória.

### 4. Factory I/O (Planta Virtual)
* **Função:** Simulação física 3D da linha de produção. Contém esteiras, sensores capacitivos/ópticos, braços robóticos, e caixas/peças.
* **Interação:** Através dos "Drivers" do Factory I/O, as entradas e saídas (I/O) virtuais são mapeadas diretamente para as memórias do PLC Virtual.

---

## 🔄 Fluxo de Comunicação (Data Flow)

A comunicação acontece no seguinte fluxo bidirecional:

**[Leitura / Monitoramento]**
1. **Factory I/O** atualiza o status de um sensor (ex: "Caixa detectada").
2. O **PLC Virtual** lê esse sensor em sua porta de entrada e atualiza sua memória interna.
3. O **Backend Node.js** (Cliente Modbus), que está fazendo *polling* na memória do PLC, detecta a mudança.
4. O **Backend Node.js** envia um pacote JSON via WebSocket para o **Frontend**.
5. O **Dashboard** atualiza a tela do usuário instantaneamente (ex: um indicador fica verde e o contador de peças soma +1).

**[Escrita / Comando]**
1. O operador clica no botão "Emergência / Parar" no **Frontend**.
2. Um evento WebSocket é disparado para o **Backend Node.js**.
3. O **Backend** formata o comando e escreve na memória (Coil) correspondente no **PLC Virtual** (via Modbus TCP).
4. A lógica do **PLC** processa a parada e corta os sinais dos atuadores no **Factory I/O**, parando a linha física (virtual).

---

## 📂 Estrutura de Diretórios

```text
assemblyLineDashBoard/
├── client/                 # Aplicação Frontend (React)
│   ├── src/
│   │   ├── components/     # Componentes visuais isolados (Gráficos, Cards, Botões)
│   │   ├── services/       # Lógica de conexão com o WebSocket e APIs
│   │   └── App.js          # Raiz do dashboard
│   └── package.json        
├── server/                 # Aplicação Backend (Node.js)
│   ├── src/
│   │   ├── plc/            # Configurações do driver Modbus/OPC-UA e mapeamento de tags
│   │   ├── routes/         # Endpoints RESTful (se necessário para relatórios históricos)
│   │   └── server.js       # Ponto de entrada, inicialização do Express e Socket.io
│   └── package.json        
├── docs/                   # Documentação adicional, esquemas de tags do PLC
└── README.md               # Este arquivo
```

---

## 🚀 Como Clonar e Executar o Projeto

### Pré-requisitos
* **Git** instalado.
* **Node.js** (v16 ou superior) e **npm** instalados.
* **Factory I/O** instalado na máquina (para simulação física).
* **PLC Virtual** (ou simulador embutido configurado para Modbus TCP).

### 1. Clonando o Repositório

Abra o seu terminal e execute:

```bash
# Clone o repositório
git clone https://github.com/SeuUsuario/assemblyLineDashBoard.git

# Navegue até a pasta do projeto
cd assemblyLineDashBoard
```

### 2. Configurando e Rodando o Backend (Servidor)

O backend é responsável por se conectar ao PLC.

```bash
# Entre na pasta do backend
cd server

# Instale as dependências
npm install

# Inicie o servidor em modo de desenvolvimento
npm run dev
```
*O servidor geralmente rodará na porta `3001` ou `8080` (verifique as variáveis de ambiente `.env`). Certifique-se de que o PLC Virtual está rodando e acessível no IP configurado.*

### 3. Configurando e Rodando o Frontend (Dashboard)

Abra uma **nova aba** ou janela no terminal:

```bash
# A partir da raiz do projeto, entre na pasta do cliente
cd client

# Instale as dependências da interface gráfica
npm install

# Inicie a aplicação React/Vue
npm start
```
*O dashboard será aberto automaticamente no seu navegador em `http://localhost:3000`.*

### 4. Configurando o Factory I/O
1. Abra o **Factory I/O**.
2. Carregue a cena correspondente à nossa linha de montagem (`File -> Open`).
3. Vá em `File -> Drivers`.
4. Selecione o driver configurado no projeto (ex: `Modbus TCP Server`).
5. Garanta que o mapeamento de I/O condiz com as variáveis (Tags) lidas pelo Backend.
6. Clique no botão de `Play` para iniciar a simulação.

---

## 🛠 Boas Práticas e Contribuição

* **Commits:** Utilizamos mensagens descritivas. Ex: `feat: add realtime chart for conveyor speed`.
* **Tags e Variáveis:** O mapeamento de memória do PLC é crítico. Ao alterar qualquer variável no programa do PLC, certifique-se de atualizar o dicionário de tags no diretório `server/src/plc/`.

---
*Documentação mantida pela equipe de desenvolvimento de automação e controle.*