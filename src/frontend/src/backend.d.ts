import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ScoreEntry {
    coins: bigint;
    distance: bigint;
    score: bigint;
    timestamp: bigint;
    playerName: string;
    characterId: string;
    bikeId: string;
}
export interface backendInterface {
    getAllScores(): Promise<Array<ScoreEntry>>;
    getPersonalBest(playerName: string): Promise<ScoreEntry | null>;
    getTopScores(limit: bigint): Promise<Array<ScoreEntry>>;
    saveScore(playerName: string, score: bigint, distance: bigint, coins: bigint, characterId: string, bikeId: string): Promise<void>;
}
