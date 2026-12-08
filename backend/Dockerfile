FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY config.py .
ENV DJANGO_SETTINGS_MODULE=config
CMD ["python", "-m", "django", "runserver", "0.0.0.0:8000", "--noreload"]
