// services/SignalingService.ts
export const SignalingService = {
  // Enviar nuestra oferta WebRTC a una IP específica encontrada
  async sendOffer(targetIp: string, offer: RTCSessionDescriptionInit) {
    const response = await fetch(`https://${targetIp}:3000/api/signal`, {
      method: 'POST',
      body: JSON.stringify({ offer, originIp: window.location.hostname }),
    });
    return response.json(); // Retorna la 'answer' del otro dispositivo
  },

  // Escanear rango de red local (ej. 192.168.1.x)
  async scanSubnet(subnet: string, onFound: (ip: string) => void) {
    const promises = Array.from({ length: 254 }, (_, i) => {
      const ip = `${subnet}.${i + 1}`;
      return fetch(`https://${ip}:3000/api/health`, { mode: 'no-cors' })
        .then(() => onFound(ip))
        .catch(() => {});
    });
    await Promise.all(promises);
  }
};