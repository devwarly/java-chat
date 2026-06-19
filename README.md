# 🚀 Chat SSE - Documentação do Projeto

Este é um sistema de chat em tempo real desenvolvido com **Java (Spring Boot)**, **React (Vite)** e **PostgreSQL**, utilizando **Server-Sent Events (SSE)** para comunicação unidirecional eficiente.

## 🛠 Pré-requisitos

Certifique-se de ter instalado em sua máquina:

* **Docker** e **Docker Compose**
* **JDK 21+**
* **Node.js 20+**
* **Git**

---

## 📥 Como baixar e rodar localmente

### 1. Clonar o Repositório

```bash
git clone https://github.com/devwarly/java-chat.git
cd java-chat

```

### 2. Estrutura de Pastas

O projeto está dividido em dois módulos principais:

* `/chat-sse-java`: Backend Spring Boot.
* `/chat-frontend`: Frontend React/Vite.

---

## 🐳 Conteinerização (Docker)

Para rodar todo o ecossistema (Banco de Dados + API + Frontend) de uma só vez, utilizamos o **Docker Compose**.

### Passo 1: Configurar os Dockerfiles

Na raiz de cada pasta (`/chat-sse-java` e `/chat-frontend`), certifique-se de que os arquivos `Dockerfile` estão presentes conforme as definições abaixo:

#### Backend (`/chat-sse-java/Dockerfile`)

```dockerfile
FROM maven:3.9.6-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]

```

#### Frontend (`/chat-frontend/Dockerfile`)

```dockerfile
# Estágio 1: Build
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Estágio 2: Execução com configuração do Nginx
FROM nginx:alpine

# Copia os arquivos de build
COPY --from=build /app/dist /usr/share/nginx/html

# Copia um arquivo de configuração personalizado do Nginx
# Vamos criar esse arquivo logo abaixo
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

```

### Passo 2: O Orquestrador (`docker-compose.yml`)

Na raiz do projeto (fora das pastas), crie o arquivo `docker-compose.yml`:

```yaml
version: '3.8'
services:
  postgres-db:
    image: postgres:15-alpine
    container_name: chat-postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ChatConect54#$
      POSTGRES_DB: postgres
    ports:
      - "6500:5432"
    networks:
      - chat-network

  backend:
    build: ./chat-sse-java
    container_name: chat-backend
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres-db:5432/postgres
    depends_on:
      - postgres-db
    networks:
      - chat-network

  frontend:
    build: ./chat-frontend
    container_name: chat-frontend
    ports:
      - "5173:80"
    networks:
      - chat-network

networks:
  chat-network:
    driver: bridge

```

### Passo 3: Executar

No terminal, na pasta raiz:

```bash
docker-compose up -d --build

```

Após o build, acesse o chat em: `http://localhost:5173`

---

## 🏗 Arquitetura do Sistema

### Fluxo de Comunicação

1. **Frontend:** React faz chamadas REST para `/api/...`.
2. **Backend:** Spring Boot processa a lógica de negócio e persiste no **Postgres**.
3. **Tempo Real (SSE):** Quando uma nova mensagem é salva, o `MessageService` notifica os clientes conectados via uma lista de `SseEmitter` mantida em memória.

---

## 🔒 Segurança e API

* **JWT (JSON Web Token):** O sistema utiliza JWT para autenticação. Ao logar, o token é retornado e armazenado no `localStorage`.
* **Cors:** O `SecurityConfig` está configurado para aceitar requisições de `http://localhost:5173`.
* **Avatares:** Integrado com a API do **DiceBear (v9)**. O usuário escolhe o estilo e semente, e a URL resultante é salva diretamente no banco de dados do usuário.

---

## 💡 Troubleshooting

* **Erro 401/403:** Se a aplicação não carregar, limpe o `localStorage` do navegador (Abra o Inspecionar -> Application -> Local Storage -> Delete `token`).
* **Erro "Grupo não encontrado":** Certifique-se de que o backend está atualizado com o método `findByChatId` no `GroupRepository`.
* **Loop infinito no gerador de grupo:** Certifique-se de que o `GroupService` está usando `UUID.randomUUID()` em vez de uma substring fixa do timestamp no `generateCodeUnique()`.