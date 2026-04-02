import base64
import logging
import time
from typing import Any, Callable, Dict, Optional

import cv2
import requests


logging.basicConfig(
  level=logging.INFO,
  format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)


DEFAULT_TELEMETRY = {
  "x": -0.46812176515461434,
  "y": -0.609229627753689,
  "z": 20.690559072843186,
  "roll": 3.8646102350247133,
  "pitch": 4.4635913186297405,
  "yaw": 4.316229814818659,
  "batteryHealth": "Good",
  "voltage": 13.177985896497411,
  "soc": 86.21192780447359,
  "mode": "manual",
  "vx": 1.8263129884891791,
  "vy": 1.1405129038342574,
  "vz": -1.9613045483891858,
}


def send_telemetry_data(
  endpoint: str,
  telemetry_data: Dict[str, Any],
  timeout_sec: float = 5.0,
) -> bool:
  """Send telemetry payload as JSON over HTTP."""
  try:
    response = requests.post(endpoint, json=telemetry_data, timeout=timeout_sec)
    response.raise_for_status()
    logger.info("Telemetry sent successfully: status=%s", response.status_code)
    return True
  except requests.RequestException as exc:
    logger.error("Failed to send telemetry: %s", exc)
    return False
  except Exception as exc:
    logger.exception("Unexpected error while sending telemetry: %s", exc)
    return False


def send_image_base64(
  endpoint: str,
  frame,
  timeout_sec: float = 5.0,
) -> bool:
  """Encode an OpenCV image to PNG->base64 and send as JSON payload."""
  try:
    ok, encoded_img = cv2.imencode(".png", frame)
    if not ok:
      logger.error("OpenCV failed to encode frame")
      return False

    payload = {"image": base64.b64encode(encoded_img.tobytes()).decode("utf-8")}
    response = requests.post(endpoint, json=payload, timeout=timeout_sec)
    response.raise_for_status()
    logger.info("Image sent successfully: status=%s", response.status_code)
    return True
  except requests.RequestException as exc:
    logger.error("Failed to send image: %s", exc)
    return False
  except Exception as exc:
    logger.exception("Unexpected error while sending image: %s", exc)
    return False


def stream_telem_and_images(
  telemetry_endpoint: str,
  image_endpoint: str,
  camera_index: int = 0,
  telemetry_provider: Optional[Callable[[], Dict[str, Any]]] = None,
) -> None:
  """
  Send telemetry and camera image at 1 FPS until interrupted.

  If telemetry_provider is None, DEFAULT_TELEMETRY is used.
  """
  cap = cv2.VideoCapture(camera_index)
  if not cap.isOpened():
    logger.error("Unable to open camera at index %s", camera_index)
    return

  logger.info("Started stream loop at 1 FPS")
  try:
    while True:
      start = time.time()

      try:
        telemetry = telemetry_provider() if telemetry_provider else DEFAULT_TELEMETRY
        send_telemetry_data(telemetry_endpoint, telemetry)
      except Exception as exc:
        logger.exception("Telemetry loop error: %s", exc)

      try:
        ret, frame = cap.read()
        if not ret:
          logger.error("Failed to capture image frame")
        else:
          send_image_base64(image_endpoint, frame)
      except Exception as exc:
        logger.exception("Image loop error: %s", exc)

      elapsed = time.time() - start
      sleep_time = max(0.0, 1.0 - elapsed)
      time.sleep(sleep_time)
  except KeyboardInterrupt:
    logger.info("Stopped by user")
  finally:
    cap.release()
    logger.info("Camera released")


if __name__ == "__main__":
  TELEMETRY_ENDPOINT = "http://10.89.180.171:3005/telemetry"
  IMAGE_ENDPOINT = "http://10.89.180.171:3005/update-image"
  stream_telem_and_images(
    telemetry_endpoint=TELEMETRY_ENDPOINT,
    image_endpoint=IMAGE_ENDPOINT,
    camera_index=0,
  )