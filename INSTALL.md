# Instrukcja Instalacji - APEX QUANTUM ULTRA

## Wymagania Systemowe

### Minimalne
- **CPU**: 4 rdzenie
- **RAM**: 8 GB
- **Dysk**: 50 GB wolnego miejsca
- **System**: Linux, macOS, Windows (z WSL2)

### Zalecane
- **CPU**: 8+ rdzeni
- **RAM**: 16+ GB
- **Dysk**: 100+ GB SSD
- **System**: Linux Ubuntu 22.04 LTS lub macOS

## Wymagania Oprogramowania

### Podstawowe
- Python 3.11 lub nowszy
- PostgreSQL 15 lub nowszy
- Redis 7 lub nowszy
- Git

### Opcjonalne (dla Docker)
- Docker 24.0+
- Docker Compose 2.20+

## Instalacja Krok po Kroku

### Opcja 1: Instalacja z Docker (Zalecane)

#### 1. Zainstaluj Docker

**Linux (Ubuntu/Debian):**
```bash
# Aktualizuj pakiety
sudo apt update
sudo apt install -y ca-certificates curl gnupg

# Dodaj klucz GPG Docker
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Dodaj repozytorium Docker
echo \
  "deb [arch="$(dpkg --print-architecture)" signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  "$(. /etc/os-release && echo "$VERSION_CODENAME")" stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Zainstaluj Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Dodaj użytkownika do grupy docker
sudo usermod -aG docker $USER
newgrp docker
```

**macOS:**
```bash
# Pobierz i zainstaluj Docker Desktop
# https://www.docker.com/products/docker-desktop/

# Lub użyj Homebrew
brew install --cask docker
```

**Windows:**
```bash
# Pobierz i zainstaluj Docker Desktop
# https://www.docker.com/products/docker-desktop/
# Wymaga WSL2
```

#### 2. Sklonuj Repozytorium

```bash
git clone https://github.com/your-username/apex-quantum-ultra.git
cd apex-quantum-ultra
```

#### 3. Skonfiguruj Zmienne Środowiskowe

```bash
# Skopiuj przykładowy plik konfiguracji
cp .env.example .env

# Edytuj plik .env
nano .env  # lub vim, code, etc.
```

Minimalna konfiguracja (dla testów):
```env
DATABASE_URL=postgresql://postgres:password@db:5432/apex_quantum
REDIS_URL=redis://redis:6379
ETH_RPC=https://eth-mainnet.g.alchemy.com/v2/YOUR_ALCHEMY_KEY
```

#### 4. Uruchom Aplikację

```bash
# Zbuduj i uruchom kontenery
docker-compose up -d

# Sprawdź status
docker-compose ps

# Zobacz logi
docker-compose logs -f app
```

#### 5. Sprawdź Instalację

```bash
# Sprawdź API
curl http://localhost:8000/health

# Otwórz dokumentację API
open http://localhost:8000/docs  # macOS
xdg-open http://localhost:8000/docs  # Linux
```

### Opcja 2: Instalacja Lokalna

#### 1. Zainstaluj Python 3.11+

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install -y python3.11 python3.11-venv python3.11-dev
```

**macOS:**
```bash
brew install python@3.11
```

**Windows:**
```bash
# Pobierz instalator z python.org
# https://www.python.org/downloads/
```

#### 2. Zainstaluj PostgreSQL

**Linux (Ubuntu/Debian):**
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Utwórz bazę danych
sudo -u postgres psql
CREATE DATABASE apex_quantum;
CREATE USER apex_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE apex_quantum TO apex_user;
\q
```

**macOS:**
```bash
brew install postgresql@15
brew services start postgresql@15

# Utwórz bazę danych
createdb apex_quantum
```

**Windows:**
```bash
# Pobierz instalator z postgresql.org
# https://www.postgresql.org/download/windows/
```

#### 3. Zainstaluj Redis

**Linux (Ubuntu/Debian):**
```bash
sudo apt install -y redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

**macOS:**
```bash
brew install redis
brew services start redis
```

**Windows:**
```bash
# Użyj WSL2 lub pobierz z:
# https://github.com/microsoftarchive/redis/releases
```

#### 4. Sklonuj i Skonfiguruj Projekt

```bash
# Sklonuj repozytorium
git clone https://github.com/your-username/apex-quantum-ultra.git
cd apex-quantum-ultra

# Uruchom skrypt instalacyjny
chmod +x setup.sh
./setup.sh

# Lub ręcznie:
python3.11 -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

#### 5. Skonfiguruj Zmienne Środowiskowe

```bash
cp .env.example .env
nano .env
```

Zaktualizuj connection stringi:
```env
DATABASE_URL=postgresql://apex_user:your_password@localhost:5432/apex_quantum
REDIS_URL=redis://localhost:6379
```

#### 6. Zainicjalizuj Bazę Danych

```bash
python main.py init-db
```

#### 7. Uruchom Aplikację

```bash
python main.py
```

## Konfiguracja API Keys

### 1. Blockchain RPC (Wymagane)

**Alchemy** (Zalecane - darmowe 300M compute units/miesiąc):
1. Zarejestruj się na https://www.alchemy.com/
2. Utwórz nową aplikację
3. Skopiuj API key
4. Dodaj do .env:
```env
ETH_RPC=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
```

**Infura** (Alternatywa):
1. Zarejestruj się na https://infura.io/
2. Utwórz nowy projekt
3. Skopiuj Project ID
4. Dodaj do .env:
```env
ETH_RPC=https://mainnet.infura.io/v3/YOUR_PROJECT_ID
```

### 2. Exchange APIs (Opcjonalne - dla tradingu)

**Binance**:
1. Zaloguj się na Binance
2. Przejdź do API Management
3. Utwórz nowy API key
4. Dodaj do .env:
```env
BINANCE_API_KEY=your_key
BINANCE_API_SECRET=your_secret
```

**Coinbase**:
1. Zaloguj się na Coinbase Pro
2. Przejdź do API Settings
3. Utwórz nowy API key
4. Dodaj do .env:
```env
COINBASE_API_KEY=your_key
COINBASE_API_SECRET=your_secret
```

### 3. Social Media APIs (Opcjonalne - dla analizy sentymentu)

**Twitter**:
1. Zarejestruj się na https://developer.twitter.com/
2. Utwórz nową aplikację
3. Wygeneruj API keys
4. Dodaj do .env:
```env
TWITTER_API_KEY=your_key
TWITTER_API_SECRET=your_secret
```

**Reddit**:
1. Przejdź do https://www.reddit.com/prefs/apps
2. Utwórz nową aplikację (script)
3. Skopiuj client ID i secret
4. Dodaj do .env:
```env
REDDIT_CLIENT_ID=your_client_id
REDDIT_CLIENT_SECRET=your_secret
```

### 4. Analytics APIs (Opcjonalne - dla zaawansowanych funkcji)

**Glassnode** (płatne):
```env
GLASSNODE_API_KEY=your_key
```

**Santiment** (płatne):
```env
SANTIMENT_API_KEY=your_key
```

## Weryfikacja Instalacji

### 1. Sprawdź Połączenia

```bash
# Test PostgreSQL
psql -h localhost -U apex_user -d apex_quantum -c "SELECT version();"

# Test Redis
redis-cli ping
# Powinno zwrócić: PONG
```

### 2. Uruchom Testy

```bash
# Aktywuj venv (jeśli lokalna instalacja)
source venv/bin/activate

# Uruchom testy
pytest tests/test_basic.py -v
```

### 3. Sprawdź API

```bash
# Health check
curl http://localhost:8000/health

# API docs
curl http://localhost:8000/docs
```

### 4. Uruchom Przykład

```bash
python examples/basic_usage.py
```

## Rozwiązywanie Problemów

### Problem: "ModuleNotFoundError"

```bash
# Upewnij się, że venv jest aktywowane
source venv/bin/activate

# Reinstaluj zależności
pip install -r requirements.txt
```

### Problem: "Connection refused" (PostgreSQL)

```bash
# Sprawdź czy PostgreSQL działa
sudo systemctl status postgresql

# Uruchom PostgreSQL
sudo systemctl start postgresql

# Sprawdź port
sudo netstat -plnt | grep 5432
```

### Problem: "Connection refused" (Redis)

```bash
# Sprawdź czy Redis działa
sudo systemctl status redis-server

# Uruchom Redis
sudo systemctl start redis-server

# Test połączenia
redis-cli ping
```

### Problem: "Permission denied" (Docker)

```bash
# Dodaj użytkownika do grupy docker
sudo usermod -aG docker $USER

# Wyloguj się i zaloguj ponownie
# lub
newgrp docker
```

### Problem: Brak pamięci

```bash
# Zwiększ pamięć dla Docker Desktop (macOS/Windows)
# Settings -> Resources -> Memory -> 8GB+

# Linux: Sprawdź dostępną pamięć
free -h

# Zamknij niepotrzebne aplikacje
```

### Problem: Wolne działanie

```bash
# Zwiększ cache Redis w .env
REDIS_MAX_MEMORY=2gb

# Użyj SSD zamiast HDD
# Zwiększ RAM
# Użyj szybszego RPC providera
```

## Aktualizacja

### Docker

```bash
# Pobierz najnowszy kod
git pull

# Przebuduj kontenery
docker-compose down
docker-compose build
docker-compose up -d
```

### Lokalna Instalacja

```bash
# Pobierz najnowszy kod
git pull

# Aktywuj venv
source venv/bin/activate

# Zaktualizuj zależności
pip install -r requirements.txt --upgrade

# Migruj bazę danych (jeśli potrzebne)
python main.py migrate

# Restart aplikacji
python main.py
```

## Deinstalacja

### Docker

```bash
# Zatrzymaj i usuń kontenery
docker-compose down -v

# Usuń obrazy
docker rmi apex-quantum-ultra_app

# Usuń pliki projektu
cd ..
rm -rf apex-quantum-ultra
```

### Lokalna Instalacja

```bash
# Usuń bazę danych
sudo -u postgres psql
DROP DATABASE apex_quantum;
DROP USER apex_user;
\q

# Usuń pliki projektu
cd ..
rm -rf apex-quantum-ultra

# Opcjonalnie: Odinstaluj PostgreSQL i Redis
sudo apt remove postgresql redis-server
```

## Wsparcie

Jeśli napotkasz problemy:

1. Sprawdź [FAQ](docs/FAQ.md)
2. Przeszukaj [GitHub Issues](https://github.com/your-username/apex-quantum-ultra/issues)
3. Dołącz do [Discord](https://discord.gg/apexquantum)
4. Napisz na [support@apexquantum.io](mailto:support@apexquantum.io)

## Następne Kroki

Po instalacji:

1. Przeczytaj [Quick Start Guide](QUICKSTART.md)
2. Zapoznaj się z [Architecture](ARCHITECTURE.md)
3. Uruchom [przykłady](examples/)
4. Przeczytaj [API Documentation](http://localhost:8000/docs)
