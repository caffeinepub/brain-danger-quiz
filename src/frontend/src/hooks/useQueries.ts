import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ScoreEntry } from "../backend.d";
import { useActor } from "./useActor";

export function useTopScores(limit = 10) {
  const { actor, isFetching } = useActor();

  return useQuery<ScoreEntry[]>({
    queryKey: ["topScores", limit],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTopScores(BigInt(limit));
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function useAllScores() {
  const { actor, isFetching } = useActor();

  return useQuery<ScoreEntry[]>({
    queryKey: ["allScores"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllScores();
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000,
  });
}

export function usePersonalBest(playerName: string) {
  const { actor, isFetching } = useActor();

  return useQuery<ScoreEntry | null>({
    queryKey: ["personalBest", playerName],
    queryFn: async () => {
      if (!actor || !playerName) return null;
      return actor.getPersonalBest(playerName);
    },
    enabled: !!actor && !isFetching && !!playerName,
  });
}

export function useSaveScore() {
  const queryClient = useQueryClient();
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({
      playerName,
      score,
      distance,
      coins,
      characterId,
      bikeId,
    }: {
      playerName: string;
      score: number;
      distance: number;
      coins: number;
      characterId: string;
      bikeId: string;
    }) => {
      if (!actor) throw new Error("No actor");
      await actor.saveScore(
        playerName,
        BigInt(Math.round(score)),
        BigInt(Math.round(distance)),
        BigInt(Math.round(coins)),
        characterId,
        bikeId,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["topScores"] });
      queryClient.invalidateQueries({ queryKey: ["allScores"] });
    },
  });
}
