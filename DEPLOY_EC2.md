# Deploy EC2 com PostgreSQL local

Este setup roda:

- Frontend em Docker/Nginx na porta `80`
- Backend Spring Boot em Docker na porta `3000`
- Keycloak em Docker na porta `8080`
- PostgreSQL instalado localmente na EC2 na porta `5432`

## 1. PostgreSQL local da EC2

Garanta que existe:

```sql
CREATE DATABASE adsdb;
CREATE USER adsuser WITH PASSWORD 'SUA_SENHA_DO_POSTGRES';
GRANT ALL PRIVILEGES ON DATABASE adsdb TO adsuser;
```

Teste:

```bash
psql -h localhost -p 5432 -U adsuser -d adsdb
```

## 2. Variaveis

Copie o exemplo:

```bash
cp .env.ec2.example .env
```

O IP publico configurado neste projeto e `54.152.226.163`. Se ele mudar, atualize `.env.ec2`.

## 3. Subir containers

```bash
docker compose -f docker-compose.ec2.yml --env-file .env.ec2 up -d --build
```

## 4. URLs

Frontend:

```text
http://54.152.226.163
```

Backend:

```text
http://54.152.226.163:3000
```

Keycloak:

```text
http://54.152.226.163:8080
```

## 5. Keycloak

O realm `apo` é importado automaticamente com usuários de teste.

No client `apo-frontend`, confirme:

```text
Valid redirect URIs: http://54.152.226.163/*
Web origins: http://54.152.226.163
```

## 6. Portas no Security Group da EC2

Abra no inbound:

```text
80   TCP
3000 TCP
8080 TCP
```

Para produção real, prefira expor só `80/443` atrás de Nginx/ALB e não expor `3000/8080` publicamente.
