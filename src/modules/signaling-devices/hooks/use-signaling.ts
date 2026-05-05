"use client";

import { useState, useEffect, useCallback } from "react";
import { SignalingService } from "../services/signaling.service";

export const useSignaling = () => {
  const [status, setStatus] = useState<
    "offline" | "online" | "connecting" | "error" | "initializing"
  >("offline");

  const [myId, setMyId] = useState("");
  const [localName, setLocalName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubEngine = SignalingService.subscribeToEngine((state) => {
      setStatus(state.status);

      setMyId(state.myId ?? "");

      setError(state.errorMessage ?? null);

      setLocalName(SignalingService.getMyCurrentName());
    });

    const unsubMeta = SignalingService.subscribeToMetadata(() => {
      setLocalName(SignalingService.getMyCurrentName());
    });

    return () => {
      unsubEngine();
      unsubMeta();
    };
  }, []);

  const init = useCallback((id: string) => {
    SignalingService.initialize(id);
  }, []);

  const connect = useCallback((targetId: string) => {
    SignalingService.connect(targetId);
  }, []);

  const renameDevice = useCallback((name: string) => {
    SignalingService.updateLocalName(name);
  }, []);

  return {
    status,
    myId,
    localName,
    error,

    init,
    connect,
    renameDevice,
  };
};
