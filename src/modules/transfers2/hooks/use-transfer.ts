import { useState, useEffect, useCallback, useRef } from 'react';
import { TransferService } from '@/services/transfer.service';

export const useTransferManager = () => {
  const [service, setService] = useState<TransferService | null>(null);
  const [sendProgress, setSendProgress] = useState(0);
  const [receiveProgress, setReceiveProgress] = useState(0);
  const [totalSize, setTotalSize] = useState(0);
  const [fileName, setFileName] = useState("");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const ts = new TransferService();
    
    ts.initTransfer({
      onSendProgress: (offset: number, total: number) => {
        setSendProgress((offset / total) * 100);
        setTotalSize(total);
      },
      onReceiveProgress: (current: number) => {
        // En recepción, el total se obtiene cuando llega la oferta
        setReceiveProgress(current);
      }
    });

    setService(ts);
  }, []);

  const sendFile = useCallback((file: File) => {
    if (service) {
      setFileName(file.name);
      setTotalSize(file.size);
      service.sendFile(file);
    }
  }, [service]);

  return {
    sendFile,
    sendProgress,
    receiveProgress,
    totalSize,
    fileName,
    isReady
  };
};