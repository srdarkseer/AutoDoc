# Python AI Service Dockerfile
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY python-service/requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy Python service code
COPY python-service/ ./python-service/

# Create working directories
RUN mkdir -p /app/output /app/logs

# Expose port
EXPOSE 5000

# Set environment variables
ENV PYTHON_SERVICE_PORT=5000
ENV FLASK_DEBUG=false

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:5000/health').read()"

# Start the Python service
WORKDIR /app/python-service
CMD ["python", "app.py"]
