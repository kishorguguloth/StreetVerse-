
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AvatarAppearance } from "@/types/avatar";
import { supabase } from "@/lib/supabase";

export type PlayerPosition = {
  x: number;
  z: number;
  rotationY: number;
  moving: boolean;
};

export type RemotePlayer = PlayerPosition & {
  id: string;
  name: string;
  profession: string;
  company: string;
  appearance: AvatarAppearance;
};

type PlayerIdentity = {
  name: string;
  profession: string;
  company: string;
};

const DEFAULT_APPEARANCE: AvatarAppearance = {
  skinColor: "#e9b98e",
  hairColor: "#34251e",
  shirtColor: "#6550bd",
  pantsColor: "#26344d",
};

export function useStreetVerseMultiplayer(
  appearance: AvatarAppearance
) {
  const [playerId, setPlayerId] = useState("");
  const [identity, setIdentity] = useState<PlayerIdentity>({
    name: "StreetVerse Member",
    profession: "Professional",
    company: "Independent",
  });

  const [remotePlayers, setRemotePlayers] = useState<
    Record<string, RemotePlayer>
  >({});

  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(
    null
  );

  const lastBroadcastRef = useRef(0);
  const appearanceRef = useRef(appearance);
  const identityRef = useRef(identity);

  appearanceRef.current = appearance;
  identityRef.current = identity;

  // Load this visitor's ID and professional profile.
  useEffect(() => {
    let id = localStorage.getItem("streetverse-player-id");

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("streetverse-player-id", id);
    }

    setPlayerId(id);

    try {
      const savedProfile = localStorage.getItem("streetverse-profile");

      if (savedProfile) {
        const profile = JSON.parse(savedProfile);

        setIdentity({
          name:
            profile.fullName ||
            profile.username ||
            "StreetVerse Member",
          profession: profile.profession || "Professional",
          company: profile.company || "Independent",
        });
      }
    } catch {
      console.warn("Could not load StreetVerse profile.");
    }
  }, []);

  // Connect to the shared StreetVerse room.
  useEffect(() => {
    if (!playerId) return;

    const channel = supabase.channel("streetverse-city", {
      config: {
        presence: {
          key: playerId,
        },
        broadcast: {
          self: false,
        },
      },
    });

    channelRef.current = channel;

    // Receive other players' live movements.
    channel.on(
      "broadcast",
      { event: "player-update" },
      ({ payload }) => {
        const player = payload as RemotePlayer;

        if (!player?.id || player.id === playerId) return;

        setRemotePlayers((current) => ({
          ...current,
          [player.id]: player,
        }));
      }
    );

    // Presence tells us who has joined or left.
    channel.on("presence", { event: "sync" }, () => {
      const presenceState = channel.presenceState();
      const activePlayers: Record<string, RemotePlayer> = {};

      Object.values(presenceState)
        .flat()
        .forEach((entry: any) => {
          const player = entry as RemotePlayer;

          if (player.id && player.id !== playerId) {
            activePlayers[player.id] = player;
          }
        });

      setRemotePlayers(activePlayers);
    });

    channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await channel.track({
          id: playerId,
          name: identityRef.current.name,
          profession: identityRef.current.profession,
          company: identityRef.current.company,
          x: 0,
          z: 5,
          rotationY: 0,
          moving: false,
          appearance: appearanceRef.current,
        });
      }
    });

    return () => {
      channelRef.current = null;
      supabase.removeChannel(channel);
      setRemotePlayers({});
    };
  }, [playerId]);

  // Send movement updates at approximately 10 updates per second.
  const publishPosition = useCallback(
    (position: PlayerPosition) => {
      const channel = channelRef.current;

      if (!channel) return;

      const now = Date.now();

      if (now - lastBroadcastRef.current < 100) return;

      lastBroadcastRef.current = now;

      const playerUpdate: RemotePlayer = {
        id: playerId,
        ...identityRef.current,
        ...position,
        appearance: appearanceRef.current,
      };

      void channel.send({
        type: "broadcast",
        event: "player-update",
        payload: playerUpdate,
      });
    },
    [playerId]
  );

  return {
    playerId,
    identity,
    remotePlayers,
    publishPosition,
  };
}
