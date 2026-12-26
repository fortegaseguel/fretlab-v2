# The narrator's voices: Piper, a free neural voice, read on this computer. No way out to the internet.
FROM alpine:3.21 AS voices
RUN apk add --no-cache curl
COPY voices.txt /tmp/voices.txt
COPY --chmod=755 fetch.sh /tmp/fetch.sh
RUN /tmp/fetch.sh

FROM python:3.12-slim
RUN pip install --no-cache-dir piper-tts==1.9.2 && useradd --system --uid 10001 --user-group piper
COPY --from=voices /voices /voices
COPY server.py /srv/voice/server.py
USER piper
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
EXPOSE 5002
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s --start-interval=1s --retries=3 \
  CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:5002/api/voice/voices',timeout=2)"
CMD ["python", "-W", "ignore", "/srv/voice/server.py"]
