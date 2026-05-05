// src/workers/receiver.worker.js
let peerConnection, dataChannel, receivedSize = 0;

self.onmessage = async (e) => {
  const { type, payload } = e.data;
  if (type === 'INIT') {
    peerConnection = new RTCPeerConnection();
    peerConnection.ondatachannel = (ev) => {
      dataChannel = ev.channel;
      dataChannel.onmessage = (msg) => {
        const buffer = msg.data;
        receivedSize += buffer.byteLength;
        // Enviamos al hilo principal para que el Service Worker lo reciba
        self.postMessage({ type: 'CHUNK_RECEIVED', payload: { chunk: buffer, total: receivedSize } }, [buffer]);
      };
    };
    peerConnection.onicecandidate = (ev) => ev.candidate && self.postMessage({ type: 'ICE_CANDIDATE', payload: ev.candidate });
    await peerConnection.setRemoteDescription(payload.offer);
    const answer = await peerConnection.createAnswer();
    await peerConnection.setLocalDescription(answer);
    self.postMessage({ type: 'ANSWER', payload: peerConnection.localDescription });
  } else if (type === 'ICE_CANDIDATE') {
    await peerConnection.addIceCandidate(payload);
  }
};