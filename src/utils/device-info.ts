export interface DeviceDetails {
  os: string;
  platform: string;
  language: string;
  userAgent: string;
  type: 'desktop' | 'mobile' | 'tablet';
  deviceName: string; // Un nombre legible para mostrar
}

export const getTechnicalDetails = (): DeviceDetails => {
  const ua = navigator.userAgent;
  const platform = navigator.platform;
  const language = navigator.language;

  let os = "Desconocido";
  let type: 'desktop' | 'mobile' | 'tablet' = 'desktop';

  // Detección de OS más precisa
  if (/windows/i.test(ua)) os = "Windows";
  else if (/macintosh|mac os x/i.test(ua)) os = "macOS";
  else if (/android/i.test(ua)) {
    os = "Android";
    type = 'mobile';
  } else if (/iphone|ipad|ipod/i.test(ua)) {
    os = "iOS";
    type = /ipad/i.test(ua) ? 'tablet' : 'mobile';
  } else if (/linux/i.test(ua)) os = "Linux";

  // Intentar extraer versión específica del paréntesis (tu lógica original mejorada)
  const match = ua.match(/\(([^)]+)\)/);
  let detailedInfo = "";
  if (match && match[1]) {
    const parts = match[1].split(';').map(p => p.trim());
    detailedInfo = parts.length >= 2 ? parts[1] : parts[0];
  }

  return {
    os: os,
    platform: detailedInfo || platform,
    language: language,
    userAgent: ua,
    type: type,
    deviceName: `${os} (${detailedInfo || platform})`
  };
};