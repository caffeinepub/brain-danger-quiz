import List "mo:core/List";

module {
  type Question = {
    id : Nat;
    text : Text;
    options : [Text];
    correctIndex : Nat;
    difficulty : Difficulty;
    category : Category;
  };

  type Difficulty = { #Easy; #Medium; #Hard; #Insane };
  type Category = { #BrainTeaser; #QALogic };

  type OldActor = {
    questions : [Question];
  };
  type ScoreEntry = {
    playerName : Text;
    score : Nat;
    distance : Nat;
    coins : Nat;
    characterId : Text;
    bikeId : Text;
    timestamp : Int;
  };
  type NewActor = {
    scoresList : List.List<ScoreEntry>;
  };

  public func run(old : OldActor) : NewActor {
    { scoresList = List.empty<ScoreEntry>() };
  };
};
