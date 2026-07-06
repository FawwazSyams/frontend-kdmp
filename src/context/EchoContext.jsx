"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Echo from "laravel-echo";
import Pusher from "pusher-js";

const EchoContext = createContext(null);

export const EchoProvider = ({ children }) => {
  const [echoInstance, setEchoInstance] = useState(null);

  useEffect(() => {
    // Only initialize Echo in the browser
    if (typeof window !== "undefined") {
      window.Pusher = Pusher;

      const echo = new Echo({
        broadcaster: 'reverb',
        key: process.env.NEXT_PUBLIC_REVERB_APP_KEY || 'local',
        wsHost: process.env.NEXT_PUBLIC_REVERB_HOST || 'localhost',
        wsPort: process.env.NEXT_PUBLIC_REVERB_PORT || 8080,
        wssPort: process.env.NEXT_PUBLIC_REVERB_PORT || 8080,
        forceTLS: (process.env.NEXT_PUBLIC_REVERB_SCHEME ?? 'http') === 'https',
        enabledTransports: ['ws', 'wss'],
      });

      setEchoInstance(echo);

      return () => {
        echo.disconnect();
      };
    }
  }, []);

  return (
    <EchoContext.Provider value={echoInstance}>
      {children}
    </EchoContext.Provider>
  );
};

export const useEcho = () => useContext(EchoContext);
