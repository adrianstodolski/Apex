# Contributing to APEX QUANTUM ULTRA

Dziękujemy za zainteresowanie współtworzeniem APEX QUANTUM ULTRA!

## Jak zacząć

1. **Fork repozytorium**
2. **Sklonuj swój fork**
   ```bash
   git clone https://github.com/your-username/apex-quantum-ultra.git
   cd apex-quantum-ultra
   ```
3. **Utwórz branch dla swojej funkcji**
   ```bash
   git checkout -b feature/amazing-feature
   ```
4. **Zainstaluj zależności deweloperskie**
   ```bash
   pip install -r requirements.txt
   pip install -r requirements-dev.txt
   ```

## Standardy Kodu

### Python Style Guide

Używamy [PEP 8](https://www.python.org/dev/peps/pep-0008/) z następującymi dodatkami:

- Maksymalna długość linii: 100 znaków
- Używamy `black` do formatowania kodu
- Używamy `flake8` do lintingu
- Używamy `mypy` do sprawdzania typów

### Formatowanie

Przed commitem uruchom:

```bash
# Formatowanie
black .

# Linting
flake8 .

# Type checking
mypy .
```

### Testy

Wszystkie nowe funkcje muszą mieć testy:

```bash
# Uruchom wszystkie testy
pytest

# Uruchom z pokryciem kodu
pytest --cov=.

# Uruchom tylko testy jednostkowe
pytest -m unit

# Uruchom tylko testy integracyjne
pytest -m integration
```

### Dokumentacja

- Wszystkie funkcje publiczne muszą mieć docstringi
- Używamy Google style docstrings
- Aktualizuj README.md jeśli dodajesz nowe funkcje

Przykład docstring:

```python
def calculate_score(token_address: str, chain: str = "ethereum") -> float:
    """
    Calculate comprehensive score for a token.
    
    Args:
        token_address: The token contract address
        chain: The blockchain network (default: "ethereum")
        
    Returns:
        Score between 0 and 100
        
    Raises:
        ValueError: If token_address is invalid
        
    Example:
        >>> score = calculate_score("0x...")
        >>> print(f"Score: {score}")
        Score: 85.5
    """
    pass
```

## Proces Pull Request

1. **Upewnij się, że testy przechodzą**
   ```bash
   pytest
   ```

2. **Zaktualizuj dokumentację**
   - README.md
   - CHANGELOG.md
   - Docstrings

3. **Commit z opisową wiadomością**
   ```bash
   git commit -m "feat: Add whale tracking for Solana"
   ```

4. **Push do swojego forka**
   ```bash
   git push origin feature/amazing-feature
   ```

5. **Otwórz Pull Request**
   - Opisz zmiany
   - Dodaj screenshoty jeśli dotyczy UI
   - Linkuj powiązane issues

### Commit Messages

Używamy [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - Nowa funkcja
- `fix:` - Naprawa błędu
- `docs:` - Zmiany w dokumentacji
- `style:` - Formatowanie, brakujące średniki, etc.
- `refactor:` - Refaktoryzacja kodu
- `test:` - Dodanie testów
- `chore:` - Aktualizacja zadań buildowych, etc.

Przykłady:

```
feat: Add support for Polygon network
fix: Correct whale detection threshold
docs: Update API documentation
refactor: Simplify scoring calculation
test: Add tests for MEV detector
```

## Zgłaszanie Błędów

Używaj GitHub Issues z następującymi informacjami:

1. **Opis problemu**
2. **Kroki do reprodukcji**
3. **Oczekiwane zachowanie**
4. **Aktualne zachowanie**
5. **Środowisko** (OS, Python version, etc.)
6. **Logi** (jeśli dostępne)

Szablon:

```markdown
## Opis
Krótki opis problemu

## Kroki do reprodukcji
1. Krok 1
2. Krok 2
3. ...

## Oczekiwane zachowanie
Co powinno się stać

## Aktualne zachowanie
Co się dzieje

## Środowisko
- OS: macOS 14.0
- Python: 3.11.5
- Version: 1.0.0

## Logi
```
Wklej logi tutaj
```
```

## Propozycje Funkcji

Używaj GitHub Issues z tagiem `enhancement`:

1. **Opis funkcji**
2. **Przypadki użycia**
3. **Proponowane rozwiązanie**
4. **Alternatywy**

## Code Review

Wszystkie PR przechodzą przez code review:

- Minimum 1 approval wymagane
- CI/CD musi przejść
- Brak konfliktów z main branch
- Dokumentacja zaktualizowana

## Licencja

Wysyłając PR, zgadzasz się na licencję projektu.

## Pytania?

- Discord: discord.gg/apexquantum
- Email: dev@apexquantum.io
- Telegram: t.me/apexquantum
