# PPADS_5H_2026_1_Grupo3 - Backend APO

Backend Java 21 + Spring Boot 3 para o Sistema de Gestao de Atividades Programadas Obrigatorias (APO).

## Subir PostgreSQL e Keycloak local

```bash
cd Backend/apo-backend
docker compose up -d
```

PostgreSQL:
- Host: `localhost`
- Porta: `5432`
- Database: `apo_db`
- Usuario: `apo_user`
- Senha: `apo_password`

Keycloak:
- Admin: `http://localhost:8080`
- Usuario: `admin`
- Senha: `admin`

O Docker importa automaticamente o realm `apo` com o client `apo-frontend`, roles e usuarios de teste.

Usuarios de teste:

| Perfil | Usuario | Senha |
| --- | --- | --- |
| Aluno | `aluno` | `Aluno@123` |
| Professor | `professor` | `Professor@123` |
| Orientador | `orientador` | `Orientador@123` |
| Comissao | `comissao` | `Comissao@123` |
| Coordenador | `coordenador` | `Coordenador@123` |
| Secretaria | `secretaria` | `Secretaria@123` |
| Admin | `admin` | `Admin@123` |

Roles importadas:
`ROLE_ALUNO`, `ROLE_PROFESSOR`, `ROLE_ORIENTADOR`, `ROLE_COMISSAO`, `ROLE_COORDENADOR`, `ROLE_SECRETARIA`, `ROLE_ADMIN`.

## Variaveis de ambiente

```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=apo_db
export DB_USERNAME=apo_user
export DB_PASSWORD=apo_password
export KEYCLOAK_ISSUER_URI=http://localhost:8080/realms/apo
```

O arquivo principal e `src/main/resources/application.yml`. Para AWS RDS, altere apenas as variaveis `DB_*`.

## Rodar o Spring Boot

```bash
mvn spring-boot:run
```

A API sobe em `http://localhost:3000`.

Swagger:

```text
http://localhost:3000/swagger-ui.html
```

## Testar endpoints

1. Faca login no Keycloak com um usuario que possua as roles do sistema.
2. Copie o `access_token` JWT.
3. No Swagger, clique em `Authorize` e informe:

```text
Bearer SEU_TOKEN
```

No Postman, envie o header:

```text
Authorization: Bearer SEU_TOKEN
```

## Frontend React

Depois do login OIDC no Keycloak, o frontend deve enviar o token em todas as chamadas protegidas:

```ts
fetch("http://localhost:3000/api/me", {
  headers: {
    Authorization: `Bearer ${accessToken}`,
  },
});
```

CORS esta liberado para:
- `http://localhost:3000`
- `http://localhost:5173`

## Dados iniciais

O backend possui `DataLoader` idempotente com os mesmos e-mails dos usuarios do Keycloak, professores, aluno e tipos de atividade. Em ambiente real, cadastre usuarios pela API ou atualize `keycloakId` para o `sub` do usuario no Keycloak.
