# Aplikacja internetowa dla warsztatów samochodowych

## Technologie

- **Frontend:** React.js 18, Material-UI 5, React Router 6
- **Backend:** Nest.js 10, TypeORM, PostgreSQL
- **Autoryzacja:** JWT (JSON Web Tokens)

## Wymagania systemowe

Przed uruchomieniem aplikacji upewnij się, że masz zainstalowane:

- **Node.js** w wersji 18 lub nowszej - [pobierz tutaj](https://nodejs.org/)
- **PostgreSQL** w wersji 14 lub nowszej - [pobierz tutaj](https://www.postgresql.org/download/)
- **npm** (instaluje się automatycznie z Node.js)

Sprawdź wersje w terminalu:

```bash
node --version
npm --version
psql --version
```

---

## Instrukcja uruchomienia (krok po kroku)

### Krok 1: Sklonuj repozytorium

```bash
git clone <adres_repozytorium>
cd Aplikacja-internetowa
```

### Krok 2: Utwórz bazę danych PostgreSQL

```bash
psql -U postgres
```

```sql
CREATE DATABASE workshop_app_db;
\q
```

### Krok 3: Skonfiguruj backend

```bash
cd backend
```

```bash
# Windows (CMD):
copy .env.example .env
```

Otwórz plik `.env` w edytorze tekstu i ustaw hasło do bazy danych:

```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=twoje_haslo_do_postgresql
DB_NAME=workshop_app_db
JWT_SECRET=tajny-klucz-jwt-warsztat-2024
PORT=3001
```

Zainstaluj zależności:

```bash
npm install
```

Uruchom skrypt wypełniający bazę danymi:

```bash
npm run seed
```

### Krok 4: Skonfiguruj frontend

```bash
cd frontend
```

```bash
# Windows (CMD):
copy .env.example .env
```

```bash
npm install
```

### Krok 5: Uruchom aplikację

**Terminal 1 - Backend:**

```bash
cd backend
npm run start:dev
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm start
```

## Dane testowe (logowanie)

Po wykonaniu `npm run seed` dostępny będzie administrator:

| Rola              | Email             | Hasło |
| ----------------- | ----------------- | ----- |
| **Administrator** | admin@warsztat.pl | admin |

## Autor

**Konrad Raszuk**
Praca inżynierska - WSB Merito 2026
Temat: "Projekt i implementacja aplikacji internetowej dla warsztatów samochodowych z systemem rezerwacji online"
