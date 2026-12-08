FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV DJANGO_SETTINGS_MODULE=config
CMD ["sh", "-c", "python -m django migrate --noinput && exec python -m django runserver 0.0.0.0:8000 --noreload"]
