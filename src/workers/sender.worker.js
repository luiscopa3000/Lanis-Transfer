// src/workers/sender.worker.js
let peerConnection, dataChannel, currentFile;
let offset = 0;
const CHUNK_SIZE = 1024 * 1024 * 4; // 4MB

self.onmessage = async (e) => {
  const { type, payload } = e.data;
  if (type === 'INIT') {
    peerConnection = new RTCPeerConnection();
    dataChannel = peerConnection.createDataChannel('p2pChannel');
    dataChannel.onopen = () => self.postMessage({ type: 'READY' });
    peerConnection.onicecandidate = (ev) => ev.candidate && self.postMessage({ type: 'ICE_CANDIDATE', payload: ev.candidate });
    
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    self.postMessage({ type: 'OFFER', payload: { sdp: peerConnection.localDescription, fileName: currentFile?.name } });
  } else if (type === 'SEND_FILE') {
    currentFile = payload.file;
    sendNextChunk();
  } else if (type === 'ICE_CANDIDATE') {
    await peerConnection.addIceCandidate(payload);
  }
};

function sendNextChunk() {
  if (offset >= currentFile.size) {
    self.postMessage({ type: 'FILE_SENT' });
    return;
  }
  
  if (dataChannel.bufferedAmount > 16 * 1024 * 1024) {
    setTimeout(sendNextChunk, 50);
    return;
  }

  const slice = currentFile.slice(offset, offset + CHUNK_SIZE);
  const reader = new FileReader();
  reader.onload = (ev) => {
    const buffer = ev.target.result;
    dataChannel.send(buffer);
    offset += buffer.byteLength;
    self.postMessage({ type: 'PROGRESS', payload: { offset, total: currentFile.size } });
    sendNextChunk();
  };
  reader.readAsArrayBuffer(slice);
}