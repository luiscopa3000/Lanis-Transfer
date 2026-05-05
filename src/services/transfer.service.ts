// src/services/transfer.service.ts





class TransferService {
  private senderWorker: Worker | null = null;
  private receiverWorker: Worker | null = null;
  private currentFileName: string = "";

  constructor() {
    if (typeof window !== "undefined") {
      this.senderWorker = new Worker(new URL("../workers/sender.worker.js", import.meta.url));
      this.receiverWorker = new Worker(new URL("../workers/receiver.worker.js", import.meta.url));
      this.registerServiceWorker();
    }
  }

  private async registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.register('/sw-transfer.js');
    }
  }

  initTransfer({ onSendProgress, onReceiveProgress }: any) {
    if (!this.senderWorker || !this.receiverWorker) return;

    this.receiverWorker.onmessage = ({ data }) => {
      switch (data.type) {
        case "ANSWER":
          this.senderWorker?.postMessage({ type: "SET_REMOTE_DESC", payload: data.payload });
          break;
        case "CHUNK_RECEIVED":
          onReceiveProgress?.(data.payload.total);
          // Enviamos el chunk directamente al Service Worker para el Stream de descarga
          if (navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({
              type: 'STREAM_CHUNK',
              payload: data.payload.chunk
            }, [data.payload.chunk]);
          }
          break;
      }
    };

    this.senderWorker.onmessage = ({ data }) => {
      switch (data.type) {
        case "OFFER":
          this.currentFileName = data.payload.fileName;
          // Disparamos la descarga nativa ANTES de empezar a recibir chunks
          this.triggerNativeDownload(this.currentFileName);
          this.receiverWorker?.postMessage({ type: "INIT", payload: { offer: data.payload.sdp } });
          break;
        case "PROGRESS":
          onSendProgress?.(data.payload.offset, data.payload.total);
          break;
        case "FILE_SENT":
          if (navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({ type: 'STREAM_END' });
          }
          break;
      }
    };
  }

  private triggerNativeDownload(fileName: string) {
    // Al abrir esta URL, el navegador inicia su gestor de descargas nativo
    // El Service Worker interceptará esta petición y mantendrá la conexión abierta
    const downloadUrl = `/download-p2p-stream?name=${encodeURIComponent(fileName)}`;
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = downloadUrl;
    document.body.appendChild(iframe);
  }

  sendFile(file: File) {
    this.senderWorker?.postMessage({ type: "SEND_FILE", payload: { file } });
  }


  
}

export default TransferService;