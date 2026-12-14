
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type MultiplayerAppearance = {
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  pantsColor: string;
};

export type RemotePlayer = {
  id: string;
  name: string;
  role: string;
  company: string;
  x: number;
  z: number;
  yaw: number;
  appearance: MultiplayerAppearance;
};

type PlayerProfile = {
  fullName?: string;
  username?: string;
  profession?: string;
  company?: string;
};

type PlayerPayload = RemotePlayer;

type ConnectionStatus =
  | "connecting"
  | "connected"
  | "disconnected";

const DEFAULT_APPEARANCE: MultiplayerAppearance = {
  skinColor: "#e9b98e",
  hairColor: "#34251e",
  shirtColor: "#6550bd",
  pantsColor: "#26344d",
};

export function useStreetVerseMultiplayer() {
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayer[]>([]);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("connecting");

  const [playerId, setPlayerId] = useState("");
  const [profile, setProfile] = useState<PlayerProfile>({
    fullName: "StreetVerse Guest",
    profession: "Member",
    company: "Independent",
  });

  const channelRef = useRef<any>(null);
  const lastSentRef = useRef(0);

  // Get this browser tab's unique player ID and saved profile.
  useEffect(() => {
    let id = sessionStorage.getItem("streetverse-player-id");

    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem("streetverse-player-id", id);
    }

    setPlayerId(id);

    try {
      const savedProfile = localStorage.getItem("streetverse-profile");

      if (savedProfile) {
        const parsed: PlayerProfile = JSON.parse(savedProfile);

        setProfile({
          fullName: parsed.fullName || parsed.username || "StreetVerse Guest",
          profession: parsed.profession || "Member",
          company: parsed.company || "Independent",
        });
      }
    } catch {
      console.warn("Could not load StreetVerse profile.");
    }
  }, []);

  // Connect to the shared StreetVerse realtime channel.
  useEffect(() => {
    if (!playerId) return;

    const supabase = createClient();

    const channel = supabase.channel("streetverse-world", {
      config: {
        presence: {
          key: playerId,
        },
      },
    });

    channelRef.current = channel;

    const getPresencePlayers = () => {
      const presence = channel.presenceState<PlayerPayload>();

      const players: RemotePlayer[] = [];

      Object.values(presence).forEach((entries) => {
        entries.forEach((entry) => {
          if (entry.id !== playerId) {
            players.push(entry);
          }
        });
      });

      return players;
    };

    channel
      .on("presence", { event: "sync" }, () => {
        setRemotePlayers(getPresencePlayers());
      })
      .on("broadcast", { event: "player-move" }, ({ payload }) => {
        const player = payload as RemotePlayer;

        if (!player || !player.id || player.id === playerId) return;

        setRemotePlayers((current) => {
          const existing = current.filter(
            (item) => item.id !== player.id
          );

          return [...existing, player];
        });
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setConnectionStatus("connected");

          const initialPresence: PlayerPayload = {
            id: playerId,
            name: profile.fullName || profile.username || "StreetVerse Guest",
            role: profile.profession || "Member",
            company: profile.company || "Independent",
            x: 0,
            z: 5,
            yaw: 0,
            appearance: DEFAULT_APPEARANCE,
          };

          await channel.track(initialPresence);
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          setConnectionStatus("disconnected");
        }
      });

    return () => {
      channelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [playerId, profile]);

  // Send movement updates approximately 10 times per second.
  const publishPosition = useCallback(
    (
      x: number,
      z: number,
      yaw: number,
      appearance: MultiplayerAppearance
    ) => {
      const channel = channelRef.current;

      if (!channel || !playerId) return;

      const now = Date.now();

      if (now - lastSentRef.current < 100) return;

      lastSentRef.current = now;

      const payload: PlayerPayload = {
        id: playerId,
        name: profile.fullName || profile.username || "StreetVerse Guest",
        role: profile.profession || "Member",
        company: profile.company || "Independent",
        x,
        z,
        yaw,
        appearance,
      };

      void channel.send({
        type: "broadcast",
        event: "player-move",
        payload,
      });
    },
    [playerId, profile]
  );

  return {
    remotePlayers,
    publishPosition,
    connectionStatus,
  };
}
