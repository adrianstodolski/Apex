.PHONY: help install run test clean docker-build docker-up docker-down

help:
	@echo "APEX QUANTUM ULTRA - Makefile Commands"
	@echo "======================================"
	@echo "install       - Install dependencies"
	@echo "run           - Run the application"
	@echo "test          - Run tests"
	@echo "clean         - Clean temporary files"
	@echo "docker-build  - Build Docker images"
	@echo "docker-up     - Start Docker containers"
	@echo "docker-down   - Stop Docker containers"
	@echo "lint          - Run code linting"
	@echo "format        - Format code with black"

install:
	python -m venv venv
	. venv/bin/activate && pip install -r requirements.txt

run:
	python main.py

test:
	pytest

clean:
	find . -type d -name "__pycache__" -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
	find . -type f -name "*.pyo" -delete
	find . -type f -name "*.log" -delete
	rm -rf .pytest_cache
	rm -rf htmlcov
	rm -rf .coverage

docker-build:
	docker-compose build

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

docker-logs:
	docker-compose logs -f app

lint:
	flake8 . --count --select=E9,F63,F7,F82 --show-source --statistics
	flake8 . --count --exit-zero --max-complexity=10 --max-line-length=127 --statistics

format:
	black .

init-db:
	python main.py init-db
