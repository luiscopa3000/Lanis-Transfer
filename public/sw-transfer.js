// public/sw-transfer.js
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/download-p2p-stream')) {
    const fileName = new URL(event.request.url).searchParams.get('name') || 'file';
    
    const stream = new ReadableStream({
      start(controller) {
        // Escuchamos los chunks que vienen del Receiver Worker
        self.addEventListener('message', (msg) => {
          if (msg.data.type === 'STREAM_CHUNK') {
            controller.enqueue(new Uint8Array(msg.data.payload));
          } else if (msg.data.type === 'STREAM_END') {
            controller.close();
          }
        });
      }
    });

    event.respondWith(new Response(stream, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Cache-Control': 'no-cache'
      }
    }));
  }
});