import List "mo:core/List";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Migration "migration";

(with migration = Migration.run)
actor {
  type ScoreEntry = {
    playerName : Text;
    score : Nat;
    distance : Nat;
    coins : Nat;
    characterId : Text;
    bikeId : Text;
    timestamp : Int;
  };

  let scoresList = List.empty<ScoreEntry>();

  func compareScoreEntries(a : ScoreEntry, b : ScoreEntry) : Order.Order {
    Nat.compare(b.score, a.score);
  };

  public shared ({ caller }) func saveScore(
    playerName : Text,
    score : Nat,
    distance : Nat,
    coins : Nat,
    characterId : Text,
    bikeId : Text,
  ) : async () {
    let scoreEntry : ScoreEntry = {
      playerName;
      score;
      distance;
      coins;
      characterId;
      bikeId;
      timestamp = Time.now();
    };
    scoresList.add(scoreEntry);
  };

  public query ({ caller }) func getTopScores(limit : Nat) : async [ScoreEntry] {
    let allScores = scoresList.toArray();
    let sortedScores = allScores.sort(
      compareScoreEntries
    );
    let resultSize = if (sortedScores.size() < limit) { sortedScores.size() } else {
      limit;
    };
    Array.tabulate<ScoreEntry>(resultSize, func(i) { sortedScores[i] });
  };

  public query ({ caller }) func getPersonalBest(playerName : Text) : async ?ScoreEntry {
    let filteredScores = scoresList.toArray().filter(
      func(score) { Text.equal(score.playerName, playerName) }
    );
    if (filteredScores.size() == 0) {
      return null;
    };
    let sortedByScore = filteredScores.sort(
      compareScoreEntries
    );
    ?sortedByScore[0];
  };

  public query ({ caller }) func getAllScores() : async [ScoreEntry] {
    scoresList.toArray();
  };
};
