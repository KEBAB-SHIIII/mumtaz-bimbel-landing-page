const DEFAULT_AI_BASE_URL =
  'https://service-mumtaz-ai.proudgrass-089840c0.indonesiacentral.azurecontainerapps.io';

const AI_BASE_URL = (
  import.meta.env?.VITE_AI_API_URL || DEFAULT_AI_BASE_URL
).replace(/\/+$/, '');

export const ADMIN_WHATSAPP_URL = 'https://wa.me/6287742486612';
export const MAX_MESSAGE_LENGTH = 500;
const REQUEST_TIMEOUT_MS = 25_000;

/**
 * Mengirim pertanyaan pengguna ke endpoint stateless POST /v1/assistant/ask.
 * Hanya mengirim field `message` (1..500 karakter setelah trim) sesuai kontrak extra="forbid".
 *
 * @param {string} rawMessage
 * @param {AbortSignal} [externalSignal]
 */
export async function askMumtazAssistant(rawMessage, externalSignal) {
  const message = String(rawMessage ?? '').trim();
  if (!message) {
    throw new Error('Mohon tulis pertanyaan singkat ya, Ayah/Bunda.');
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new Error(`Mohon tulis pertanyaan singkat maksimal ${MAX_MESSAGE_LENGTH} karakter ya, Ayah/Bunda.`);
  }

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const handleExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException('Request aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', handleExternalAbort, { once: true });
  }

  try {
    const response = await fetch(`${AI_BASE_URL}/v1/assistant/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // PENTING: Kirim HANYA field "message" (server memakai extra="forbid")
      body: JSON.stringify({ message }),
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 422) {
        throw new Error('Mohon tulis pertanyaan singkat maksimal 500 karakter ya, Ayah/Bunda.');
      }
      if (response.status === 504) {
        throw new Error(
          'Maaf, asisten sedang membutuhkan waktu lebih lama. Silakan coba kirim ulang atau hubungi Admin via WhatsApp.'
        );
      }

      let detail =
        'Maaf Ayah/Bunda, layanan asisten sedang sibuk sementara. Silakan coba lagi atau hubungi Admin kami via WhatsApp.';
      try {
        const errJson = await response.json();
        if (typeof errJson?.detail === 'string' && errJson.detail.trim()) {
          detail = errJson.detail.trim();
        }
      } catch {
        // Abaikan jika body error bukan JSON
      }
      throw new Error(detail);
    }

    return await response.json();
  } catch (error) {
    if (error?.name === 'AbortError') {
      if (timedOut) {
        throw new Error(
          'Waktu koneksi habis (25 detik). Silakan coba kirim ulang atau hubungi Admin via WhatsApp.'
        );
      }
      throw error;
    }

    if (error instanceof TypeError) {
      throw new Error(
        'Gagal terhubung ke layanan asisten. Silakan periksa koneksi internet Anda atau hubungi Admin via WhatsApp.'
      );
    }

    throw error instanceof Error
      ? error
      : new Error('Gagal terhubung ke layanan asisten. Silakan hubungi Admin via WhatsApp.');
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', handleExternalAbort);
    }
  }
}
