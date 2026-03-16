import { useState } from "react";

const DEFAULT_WEIGHTS = {
  momentum:   0.16,
  defense:    0.20,
  turnovers:  0.07,
  sos:        0.16,
  trapezoid:  0.22,
  threepoint: 0.02,
  experience: 0.05,
  coaching:   0.12,
};
// WEIGHTS is used globally — will be replaced by state in component
let WEIGHTS = { ...DEFAULT_WEIGHTS };

const DARK_HORSES = {
  East:    { team: "Michigan State", seed: 3, reason: "Scores 3.87 — gap to St. John's (3.89) is just 0.02. Trapezoid score of 3.49 confirms they play at championship efficiency levels. Izzo teams historically outperform seeding and their net rating (+21.8) puts them firmly inside the trapezoid." },
  West:    { team: "Wisconsin",      seed: 5, reason: "Scores 3.80, 4th in the West. Their trapezoid score (3.04) reflects a slight pace penalty for playing extremely slow ball — but that's a feature in March, not a bug. Their +19.4 net rating is legitimate, and deliberate teams routinely upset faster 4-seeds." },
  Midwest: { team: "Miami (OH)",     seed: 11, reason: "Scores 3.89 — 4th in the entire Midwest. The biggest surprise: a 3.59 trapezoid score, meaning their net rating (+22.7) actually puts them inside the trapezoid of excellence. 31-1 teams play at championship efficiency. SOS (2.88) is the only real knock." },
  South:   { team: "VCU",           seed: 11, reason: "Scores 3.64 — 5th in the South, above Nebraska, Clemson, and Saint Mary's. Now an 11-seed facing 6-seed North Carolina — a much more favorable draw. Havoc defense (4.11), +18.2 net rating inside the trapezoid, and 18+ forced turnovers per game. Serious Sweet 16 threat." },
};

const REGIONS = {
  East: {
    color: "#1a73e8",
    matchups: [
      { seed1: 1, team1: "Duke", seed2: 16, team2: "Siena" },
      { seed1: 8, team1: "Ohio State", seed2: 9, team2: "TCU" },
      { seed1: 5, team1: "St. John's", seed2: 12, team2: "Northern Iowa" },
      { seed1: 4, team1: "Kansas", seed2: 13, team2: "Cal Baptist" },
      { seed1: 6, team1: "Louisville", seed2: 11, team2: "South Florida" },
      { seed1: 3, team1: "Michigan State", seed2: 14, team2: "North Dakota St" },
      { seed1: 7, team1: "UCLA", seed2: 10, team2: "UCF" },
      { seed1: 2, team1: "UConn", seed2: 15, team2: "Furman" },
    ]
  },
  West: {
    color: "#e67700",
    matchups: [
      { seed1: 1, team1: "Arizona", seed2: 16, team2: "LIU" },
      { seed1: 8, team1: "Villanova", seed2: 9, team2: "Utah State" },
      { seed1: 5, team1: "Wisconsin", seed2: 12, team2: "High Point" },
      { seed1: 4, team1: "Arkansas", seed2: 13, team2: "Hawai'i" },
      { seed1: 6, team1: "BYU", seed2: 11, team2: "NC St/Texas" },
      { seed1: 3, team1: "Gonzaga", seed2: 14, team2: "Kennesaw State" },
      { seed1: 7, team1: "Miami (FL)", seed2: 10, team2: "Missouri" },
      { seed1: 2, team1: "Purdue", seed2: 15, team2: "Queens" },
    ]
  },
  Midwest: {
    color: "#2e7d32",
    matchups: [
      { seed1: 1, team1: "Michigan", seed2: 16, team2: "Howard/UMBC" },
      { seed1: 8, team1: "Georgia", seed2: 9, team2: "Saint Louis" },
      { seed1: 5, team1: "Texas Tech", seed2: 12, team2: "Akron" },
      { seed1: 4, team1: "Alabama", seed2: 13, team2: "Hofstra" },
      { seed1: 6, team1: "Tennessee", seed2: 11, team2: "SMU/Miami OH" },
      { seed1: 3, team1: "Virginia", seed2: 14, team2: "Wright State" },
      { seed1: 7, team1: "Kentucky", seed2: 10, team2: "Santa Clara" },
      { seed1: 2, team1: "Iowa State", seed2: 15, team2: "Tennessee State" },
    ]
  },
  South: {
    color: "#6a1b9a",
    matchups: [
      { seed1: 1, team1: "Florida", seed2: 16, team2: "Lehigh/Pr. View" },
      { seed1: 8, team1: "Clemson", seed2: 9, team2: "Iowa" },
      { seed1: 5, team1: "Vanderbilt", seed2: 12, team2: "McNeese" },
      { seed1: 4, team1: "Nebraska", seed2: 13, team2: "Troy" },
      { seed1: 6, team1: "North Carolina", seed2: 11, team2: "VCU" },
      { seed1: 3, team1: "Illinois", seed2: 14, team2: "Penn" },
      { seed1: 7, team1: "Saint Mary's", seed2: 10, team2: "Texas A&M" },
      { seed1: 2, team1: "Houston", seed2: 15, team2: "Idaho" },
    ]
  }
};

const FIRST_FOUR = [
  {
    game: 1, seed: 16, region: "Midwest", advancesTo: "vs Michigan",
    team1: "Howard",  record1: "23-10",
    team2: "UMBC",    record2: "24-8",
    date: "Tue Mar 17", color: "#2e7d32",
    insight: "Both are 16-seeds fighting for the right to face Michigan (4.49). Howard is the feel-good story; UMBC has the 2018 pedigree. Model favors UMBC (1.80) over Howard (1.44) — slightly better defensive profile and SOS.",
  },
  {
    game: 2, seed: 16, region: "South", advancesTo: "vs Florida",
    team1: "Prairie View A&M", record1: "18-17",
    team2: "Lehigh",           record2: "18-16",
    date: "Tue Mar 17", color: "#6a1b9a",
    insight: "Two programs scrapping for a shot at defending champ Florida (4.38). Model scores Lehigh (1.91) over Prairie View (1.35) — Prairie View's 18-17 record is the worst in the field. Lehigh has that 2012 upset DNA.",
  },
  {
    game: 3, seed: 11, region: "West", advancesTo: "vs BYU",
    team1: "NC State", record1: "20-13",
    team2: "Texas",    record2: "18-14",
    date: "Wed Mar 18", color: "#e67700",
    insight: "Winner faces 6-seed BYU (3.25). Model strongly favors NC State (3.34) over Texas (3.50) — wait, Texas actually edges NC State by 0.16 in raw scores. Texas has the better SOS and defense. But NC State is last year's Cinderella. This is the juiciest First Four game.",
  },
  {
    game: 4, seed: 11, region: "Midwest", advancesTo: "vs Tennessee",
    team1: "SMU",        record1: "20-13",
    team2: "Miami (OH)", record2: "31-1",
    date: "Wed Mar 18", color: "#2e7d32",
    insight: "The most controversial First Four game in recent memory. Miami (OH) is 31-1 and scored 3.89 overall — 4th in the entire Midwest. SMU scores 3.44. Model says Miami (OH) wins easily and should never have been in the First Four to begin with.",
  },
];


// Maps each First Four game → which Round 1 slot it fills
// { game, region, matchupIdx, slot: "team2" means it replaces team2 in that matchup }
const FF_SLOTS = {
  1: { region: "Midwest", matchupIdx: 0, slot: "team2", seedSlot: "seed2" },  // Howard/UMBC → Michigan game
  2: { region: "South",   matchupIdx: 0, slot: "team2", seedSlot: "seed2" },  // Lehigh/PVA  → Florida game
  3: { region: "West",    matchupIdx: 4, slot: "team2", seedSlot: "seed2" },  // NC St/Texas  → BYU game
  4: { region: "Midwest", matchupIdx: 4, slot: "team2", seedSlot: "seed2" },  // SMU/MiamiOH → Tennessee game
};


const DARK_HORSES_LIST = {
  East: [
    { team: "Michigan State", seed: 3,  overage: 0.72, reason: "Izzo (4.81 coaching) + 4.61 experience = the most dangerous 3-seed in the field. Model ranks them 4th in the East — just 0.09 behind St. John's. 30 years of March DNA." },
    { team: "Northern Iowa",  seed: 12, overage: 0.76, reason: "Best turnover score (3.88) of any 12-seed. Slowest pace in the field forces every opponent into a style they hate. Legitimate first-round shocker vs St. John's." },
    { team: "UCF",            seed: 10, overage: 0.65, reason: "Year two in Big 12 gave them battle-tested experience without the expectations. Solid defensive profile (3.38) and protect the ball well. Dangerous vs a 7-seed." },
  ],
  West: [
    { team: "NC State",  seed: 11, overage: 1.16, reason: "Last year's Cinderella run lives in this roster — 4.31 experience, 3.81 coaching. Keatts knows how to win in March. 3PT profile (4.20) means they can catch fire any night." },
    { team: "Villanova", seed: 8,  overage: 0.88, reason: "Big East championship DNA (4.21 experience) and Neptune's system is built for March. Could be the 8-seed that knocks off a fatigued 1-seed Arizona in round two." },
    { team: "Utah State", seed: 9, overage: 0.85, reason: "Best turnovers score (4.08) in the West outside Arizona. Relentlessly physical Mountain West team — lowest TO rate in their conference. Dangerous in a close game." },
  ],
  Midwest: [
    { team: "Miami (OH)",  seed: 11, overage: 1.35, reason: "31-1. The model's biggest anomaly — 3.85 score ranks 4th in the entire Midwest. +22.7 net rating is inside the trapezoid. Shouldn't be an 11-seed. If they survive the First Four, watch out." },
    { team: "Saint Louis", seed: 9,  overage: 0.89, reason: "A-10 champs at 28-5 with the best ball protection in the Midwest (4.11 turnovers). Travis Ford's 20 years of coaching experience. The 9-seed most likely to pull a massive upset." },
    { team: "Akron",       seed: 12, overage: 0.79, reason: "29-5 MAC powerhouse with the best mid-major defense in the field. Already proven against Texas Tech caliber teams. Legitimate 5-12 upset candidate — best 12-seed in the bracket." },
  ],
  South: [
    { team: "VCU",         seed: 11, overage: 1.17, reason: "Havoc defense (4.11) forces 18+ turnovers/game, 4.02 experience, 3.84 coaching (Rhoades is elite). Now faces North Carolina (6-seed) — a much better draw than most 11-seeds get." },
    { team: "Penn",        seed: 14, overage: 1.22, reason: "TJ Power dropped 44 in the Ivy final. 3PT profile (4.60) is elite. The model's most surprising entry — a 14-seed scoring 3.17 overall, higher than most 8/9-seeds. One hot shooting night beats anyone." },
    { team: "Saint Mary's",seed: 7,  overage: 0.50, reason: "Randy Bennett's 25-year system is built for March — lowest TO rate in the field (4.18), elite FT%, 4.34 experience. The most disciplined team in the bracket. Legitimate Sweet 16 threat." },
  ],
};


const CAT_META = {
  momentum:   { label: "🔥 Momentum",  short: "MOM" },
  defense:    { label: "🛡️ Defense",   short: "DEF" },
  turnovers:  { label: "📊 TOV", short: "TOV" },
  sos:        { label: "💪 Strength",  short: "SOS" },
  trapezoid:  { label: "🔺 Trapezoid", short: "TRP" },
  threepoint: { label: "🏹 3PT",       short: "3PT" },
  experience: { label: "🎓 Experience",short: "EXP" },
  coaching:   { label: "🏫 Coaching",  short: "COA" },
};


const PRELOADED_SCORES = {
  "Duke":{ momentum:4.72,defense:4.61,turnovers:4.43,sos:4.88,trapezoid:4.67,threepoint:4.0,experience:1.84,summary:"32-2 ACC champs; Cameron Boozer is the national player of the year frontrunner but the freshman-heavy roster is untested in March." ,coaching:4.61},
  "Siena":{ momentum:2.81,defense:2.12,turnovers:2.74,sos:1.43,trapezoid:1.96,threepoint:2.9,experience:3.21,summary:"MAAC regular season winner; plays the weakest schedule in the field." ,coaching:2.44},
  "Ohio State":{ momentum:3.21,defense:3.44,turnovers:3.12,sos:3.67,trapezoid:2.28,threepoint:1.8,experience:2.88,summary:"Bubble team that scraped in; inconsistent Big Ten record but capable of an upset." ,coaching:3.11},
  "TCU":{ momentum:3.38,defense:3.29,turnovers:3.51,sos:3.55,trapezoid:2.58,threepoint:3.5,experience:3.74,summary:"Big 12 road warriors who play physical defense; grad-transfer laden roster." ,coaching:3.54},
  "St. John's":{ momentum:4.11,defense:3.87,turnovers:3.94,sos:4.12,trapezoid:3.56,threepoint:4.0,experience:3.92,summary:"28-6 Big East runners-up riding an 8-game winning streak; Pitino loaded with experienced transfers." ,coaching:4.44},
  "Northern Iowa":{ momentum:3.44,defense:3.62,turnovers:3.88,sos:2.31,trapezoid:2.43,threepoint:3.05,experience:3.68,summary:"MVC's best defensive team; turnover-averse but SOS will be questioned all week." ,coaching:3.28},
  "Kansas":{ momentum:3.77,defense:3.91,turnovers:3.68,sos:4.21,trapezoid:3.14,threepoint:3.5,experience:4.11,summary:"23-10 Jayhawks; Bill Self always plays experienced rosters with key returners from 2024 run." ,coaching:4.88},
  "Cal Baptist":{ momentum:2.93,defense:2.44,turnovers:2.81,sos:1.38,trapezoid:1.82,threepoint:1.95,experience:2.44,summary:"WAC champions in just their second D1 tournament appearance; limited athleticism." ,coaching:2.11},
  "Louisville":{ momentum:3.54,defense:3.71,turnovers:3.33,sos:3.88,trapezoid:2.7,threepoint:2.4,experience:3.37,summary:"ACC's sixth seed; surprisingly stout defensively under Kenny Payne's rebuilt program." ,coaching:3.21},
  "South Florida":{ momentum:3.62,defense:3.48,turnovers:3.27,sos:2.88,trapezoid:2.41,threepoint:4.0,experience:3.12,summary:"AAC regular-season co-champ running hot but facing a steep jump in competition level." ,coaching:2.88},
  "Michigan State":{ momentum:3.88,defense:4.14,turnovers:3.97,sos:4.05,trapezoid:3.49,threepoint:3.05,experience:4.61,summary:"Tom Izzo's squad is a perennial March threat; seniors who've played 40+ tournament games combined." ,coaching:4.81},
  "North Dakota St":{ momentum:2.44,defense:2.71,turnovers:3.12,sos:1.31,trapezoid:1.7,threepoint:2.2,experience:3.54,summary:"Summit League auto-bid; methodical pace and decent FT shooting won't overcome talent gap." ,coaching:2.77},
  "UCLA":{ momentum:3.33,defense:3.52,turnovers:3.21,sos:3.74,trapezoid:2.53,threepoint:3.55,experience:3.28,summary:"First year in Big Ten was rocky; talented but younger key contributors." ,coaching:3.44},
  "UCF":{ momentum:3.47,defense:3.38,turnovers:3.44,sos:3.61,trapezoid:2.68,threepoint:3.0,experience:3.44,summary:"Big 12 sophomore showing real defensive growth; grad transfers bolster a young core." ,coaching:3.17},
  "UConn":{ momentum:4.28,defense:4.52,turnovers:4.31,sos:4.44,trapezoid:4.01,threepoint:4.4,experience:4.88,summary:"Dan Hurley chasing his third straight title; 29-5 with Hurley's championship culture as the experience." ,coaching:4.67},
  "Furman":{ momentum:2.11,defense:2.38,turnovers:2.77,sos:1.44,trapezoid:1.89,threepoint:5.0,experience:3.81,summary:"SoCon auto-bid; elite 3PT shooters at 39.1% but nowhere near Big East physicality." ,coaching:2.91},
  "Arizona":{ momentum:4.81,defense:4.74,turnovers:4.52,sos:4.71,trapezoid:4.41,threepoint:4.6,experience:3.54,summary:"32-2; seven players averaging 8.7+ PPG makes them nearly impossible to scout — deepest team in the field." ,coaching:4.21},
  "LIU":{ momentum:1.88,defense:1.62,turnovers:2.11,sos:1.18,trapezoid:1.37,threepoint:1.95,experience:2.97,summary:"CAA auto-bid; completely outmatched physically at this level." ,coaching:2.18},
  "Villanova":{ momentum:3.61,defense:3.84,turnovers:3.72,sos:3.77,trapezoid:2.97,threepoint:4.0,experience:4.21,summary:"Big East veterans with championship DNA; Neptune has seniors who've been in title hunts." ,coaching:3.77},
  "Utah State":{ momentum:3.74,defense:3.91,turnovers:4.08,sos:3.22,trapezoid:2.92,threepoint:3.05,experience:3.88,summary:"Mountain West's best team; lowest turnover rate in the conference, relentlessly physical." ,coaching:3.61},
  "Wisconsin":{ momentum:3.88,defense:4.07,turnovers:4.21,sos:3.94,trapezoid:3.04,threepoint:3.55,experience:4.44,summary:"24-10 Badgers; Greg Gard always plays older rosters with multiple seniors who know the system." ,coaching:3.94},
  "High Point":{ momentum:2.44,defense:2.18,turnovers:2.61,sos:1.49,trapezoid:1.44,threepoint:4.4,experience:2.81,summary:"Big South qualifier; extreme 3PT reliance at 33 attempts/game — feast or famine." ,coaching:2.31},
  "Arkansas":{ momentum:4.44,defense:3.98,turnovers:3.77,sos:4.31,trapezoid:3.53,threepoint:3.5,experience:4.18,summary:"Calipari won his first SEC tournament; 26-8 with deep guard rotation and press defense." ,coaching:4.38},
  "Hawai'i":{ momentum:2.38,defense:2.14,turnovers:2.54,sos:1.61,trapezoid:1.78,threepoint:3.4,experience:3.11,summary:"Big West champ playing their first tournament since 2016; athletic but inexperienced." ,coaching:2.54},
  "BYU":{ momentum:3.44,defense:3.31,turnovers:3.17,sos:3.81,trapezoid:2.5,threepoint:1.95,experience:3.67,summary:"23-11 in year two of Big 12; 3PT-reliant offense at 34.4% is a major volatility risk." ,coaching:3.38},
  "NC State":{ momentum:3.57,defense:3.48,turnovers:3.33,sos:3.72,trapezoid:2.65,threepoint:4.2,experience:4.31,summary:"Last year's Cinderella is back; entire roster has real tournament experience from the 2024 run." ,coaching:3.81},
  "Gonzaga":{ momentum:4.07,defense:3.88,turnovers:4.14,sos:3.61,trapezoid:3.83,threepoint:4.7,experience:4.08,summary:"30-3 WCC kings; elite FT% and inside-out offense; Few always has experienced senior leadership." ,coaching:4.44},
  "Kennesaw State":{ momentum:2.21,defense:2.07,turnovers:2.44,sos:1.37,trapezoid:1.54,threepoint:3.0,experience:2.64,summary:"ASUN champion; faces a massive talent gap vs Gonzaga." ,coaching:2.21},
  "Miami (FL)":{ momentum:3.38,defense:3.54,turnovers:3.28,sos:3.84,trapezoid:2.81,threepoint:3.5,experience:3.78,summary:"25-8 ACC squad with pro-ready wings; capable of beating anyone on a given night." ,coaching:3.54},
  "Missouri":{ momentum:3.51,defense:3.44,turnovers:3.37,sos:3.58,trapezoid:2.55,threepoint:3.0,experience:3.54,summary:"SEC tournament darkhorse; Dennis Gates has them playing with toughness and cohesion." ,coaching:3.44},
  "Purdue":{ momentum:3.94,defense:4.11,turnovers:4.07,sos:4.28,trapezoid:3.58,threepoint:3.5,experience:4.38,summary:"27-8 Big Ten champs; Matt Painter's seniors have been to Sweet 16 and beyond." ,coaching:4.11},
  "Queens":{ momentum:1.94,defense:1.88,turnovers:2.31,sos:1.27,trapezoid:1.32,threepoint:1.35,experience:1.94,summary:"WAC auto-bid in just their fourth D1 season; no business being here but they'll compete hard." ,coaching:1.88},
  "Michigan":{ momentum:4.54,defense:4.67,turnovers:4.38,sos:4.61,trapezoid:4.41,threepoint:3.85,experience:3.71,summary:"31-3; one of nation's tallest frontcourts — Lendeborg is a lottery pick, Dusty May's best team." ,coaching:4.07},
  "Howard":{ momentum:2.04,defense:1.88,turnovers:2.21,sos:1.31,trapezoid:1.44,threepoint:2.2,experience:2.88,summary:"MEAC champion; great story program but significant competition gap." ,coaching:2.64},
  "UMBC":{ momentum:1.97,defense:1.74,turnovers:2.28,sos:1.34,trapezoid:1.47,threepoint:1.95,experience:3.04,summary:"America East champion; 2018 pedigree lives in program culture but this Michigan squad is different." ,coaching:2.81},
  "Georgia":{ momentum:3.28,defense:3.44,turnovers:3.17,sos:3.71,trapezoid:2.34,threepoint:2.2,experience:3.21,summary:"22-10 SEC squad that plays hard but inconsistent; tough matchup draw against Saint Louis." ,coaching:3.17},
  "Saint Louis":{ momentum:3.84,defense:3.97,turnovers:4.11,sos:3.38,trapezoid:2.92,threepoint:3.05,experience:4.14,summary:"A-10 champs at 28-5; elite ball protection, suffocating half-court defense, senior-heavy." ,coaching:3.71},
  "Texas Tech":{ momentum:3.71,defense:4.18,turnovers:3.88,sos:4.07,trapezoid:3.3,threepoint:3.55,experience:3.98,summary:"22-10 Big 12; classic Red Raider defensive identity with Christian Anderson healthy for the run." ,coaching:4.04},
  "Akron":{ momentum:3.54,defense:3.38,turnovers:3.61,sos:2.44,trapezoid:2.62,threepoint:4.0,experience:3.44,summary:"29-5 MAC powerhouse; best mid-major defense in the field — legit 5-12 upset candidate." ,coaching:3.28},
  "Alabama":{ momentum:3.81,defense:3.54,turnovers:3.28,sos:4.14,trapezoid:2.68,threepoint:4.4,experience:3.61,summary:"23-9 SEC squad; Nate Oats' uptempo style creates chaos but high 3PT reliance adds variance." ,coaching:3.88},
  "Hofstra":{ momentum:2.88,defense:2.71,turnovers:2.94,sos:2.17,trapezoid:2.02,threepoint:3.5,experience:3.78,summary:"CAA runner-up; experienced guards who won't be rattled but outmatched athletically." ,coaching:3.04},
  "Tennessee":{ momentum:3.67,defense:4.22,turnovers:3.81,sos:4.08,trapezoid:3.43,threepoint:2.4,experience:4.04,summary:"22-11 SEC; Rick Barnes' defense-first identity with multiple players who have meaningful tournament reps." ,coaching:3.94},
  "Miami (OH)":{ momentum:4.38,defense:4.14,turnovers:4.27,sos:2.88,trapezoid:3.59,threepoint:4.4,experience:4.28,summary:"31-1; most wins in the country — elite team artificially placed in First Four due to weak MAC schedule." ,coaching:3.67},
  "Virginia":{ momentum:3.91,defense:4.44,turnovers:4.51,sos:4.17,trapezoid:3.32,threepoint:1.8,experience:4.67,summary:"29-5 ACC; Tony Bennett's Pack Line takes years to learn — these seniors ARE the system." ,coaching:4.71},
  "Wright State":{ momentum:2.17,defense:2.38,turnovers:2.81,sos:1.48,trapezoid:1.66,threepoint:3.0,experience:3.31,summary:"Horizon League champ; physical bigs but Virginia's system will completely neutralize them." ,coaching:2.67},
  "Kentucky":{ momentum:3.44,defense:3.61,turnovers:3.28,sos:3.94,trapezoid:2.67,threepoint:2.2,experience:3.84,summary:"21-13 SEC; talented but turnover-prone and streaky from deep in a tough Midwest bracket." ,coaching:3.44},
  "Santa Clara":{ momentum:3.57,defense:3.44,turnovers:3.71,sos:3.07,trapezoid:2.73,threepoint:4.6,experience:3.58,summary:"WCC's third-best team at 26-8; elite shooters at 38.8% on 27 attempts — legit 10-seed threat." ,coaching:3.21},
  "Iowa State":{ momentum:4.17,defense:4.08,turnovers:4.22,sos:4.34,trapezoid:3.75,threepoint:4.0,experience:4.21,summary:"27-7 Big 12 finalists; leads nation in turnover margin, built with experienced grad transfers." ,coaching:4.17},
  "Tennessee State":{ momentum:1.84,defense:1.71,turnovers:2.17,sos:1.28,trapezoid:1.33,threepoint:1.6,experience:2.41,summary:"OVC auto-bid; scrappy and well-coached but not equipped for this level." ,coaching:2.14},
  "Florida":{ momentum:4.63,defense:4.41,turnovers:4.17,sos:4.52,trapezoid:4.13,threepoint:4.4,experience:4.74,summary:"26-7 defending national champs; Haugh and Chinyelu know exactly what it takes — program dripping with experience." ,coaching:4.54},
  "Prairie View A&M":{ momentum:1.77,defense:1.54,turnovers:1.98,sos:1.21,trapezoid:1.03,threepoint:1.35,experience:2.14,summary:"SWAC champion; incredible story but historically overmatched at this stage." ,coaching:2.07},
  "Lehigh":{ momentum:1.91,defense:1.77,turnovers:2.11,sos:1.38,trapezoid:1.33,threepoint:2.9,experience:2.88,summary:"Patriot League champ; best known for 2012 upset of Duke but this field is significantly tougher." ,coaching:2.77},
  "Clemson":{ momentum:3.51,defense:3.67,turnovers:3.38,sos:3.84,trapezoid:2.76,threepoint:2.4,experience:3.88,summary:"24-10 ACC; Brad Brownell's veterans punch above seeding every March." ,coaching:3.61},
  "Iowa":{ momentum:3.41,defense:3.28,turnovers:3.14,sos:3.61,trapezoid:2.38,threepoint:3.3,experience:3.44,summary:"21-12 Big Ten; lives by the 3 at 30 attempts/game — exactly the volatility to avoid in deep runs." ,coaching:3.44},
  "Vanderbilt":{ momentum:3.97,defense:3.74,turnovers:3.88,sos:3.91,trapezoid:3.16,threepoint:4.0,experience:4.08,summary:"26-8 SEC; veteran backcourt, quietly one of the most efficient offenses in the country." ,coaching:3.77},
  "McNeese":{ momentum:3.28,defense:3.11,turnovers:3.44,sos:1.88,trapezoid:2.35,threepoint:4.6,experience:3.28,summary:"28-5 Southland champs; deadly shooters at 38.8% on 30 attempts — genuine 12-seed upset threat." ,coaching:3.11},
  "Nebraska":{ momentum:3.84,defense:3.71,turnovers:3.54,sos:4.08,trapezoid:2.99,threepoint:3.5,experience:3.94,summary:"26-6 Big Ten; Fred Hoiberg's most veteran roster yet with size and depth to match any 4-seed." ,coaching:3.54},
  "Troy":{ momentum:2.67,defense:2.44,turnovers:2.88,sos:1.74,trapezoid:1.38,threepoint:1.7,experience:2.77,summary:"Sun Belt champs; run-and-gun style at 31 attempts/game is entertaining but mathematically risky." ,coaching:2.61},
  "North Carolina":{ momentum:3.81,defense:3.74,turnovers:3.44,sos:3.94,trapezoid:3.21,threepoint:3.0,experience:4.17,summary:"24-8 ACC; Hubert Davis has multiple seniors who've played in big games — physical, transition-heavy ball." ,coaching:4.28},
  "VCU":{ momentum:3.88,defense:4.11,turnovers:3.94,sos:3.28,trapezoid:3.08,threepoint:2.4,experience:4.02,summary:"27-7 A-10 champs; Havoc defense forces 18+ turnovers/game, senior-heavy system requires 2 years to run." ,coaching:3.84},
  "Illinois":{ momentum:3.77,defense:3.94,turnovers:3.81,sos:4.01,trapezoid:3.37,threepoint:3.5,experience:4.11,summary:"24-8 Big Ten; Underwood's most experienced team yet — multiple players with Sweet 16 experience." ,coaching:3.94},
  "Penn":{ momentum:3.81,defense:3.44,turnovers:3.68,sos:2.94,trapezoid:2.62,threepoint:4.6,experience:3.48,summary:"Ivy champs after TJ Power dropped 44 in the final; elite 3PT at 38.1% on 28 attempts." ,coaching:2.94},
  "Saint Mary's":{ momentum:4.02,defense:3.91,turnovers:4.18,sos:3.44,trapezoid:3.54,threepoint:4.25,experience:4.34,summary:"27-5 WCC; Randy Bennett's system takes 3 years to learn — always senior-heavy, elite FT%, lowest TO rate in the field." ,coaching:4.31},
  "Texas A&M":{ momentum:3.44,defense:3.52,turnovers:3.28,sos:3.81,trapezoid:2.71,threepoint:2.2,experience:3.71,summary:"21-11 SEC; Buzz Williams' physical, well-coached squad but inconsistent offensively." ,coaching:3.88},
  "Houston":{ momentum:4.21,defense:4.37,turnovers:4.28,sos:4.44,trapezoid:3.93,threepoint:3.5,experience:4.44,summary:"28-6 Big 12 finalists; Kelvin Sampson's experienced transfers have been to Elite 8s — real title threat." ,coaching:4.61},
  "Idaho":{ momentum:2.17,defense:2.04,turnovers:2.48,sos:1.52,trapezoid:1.61,threepoint:2.2,experience:2.31,summary:"Big Sky auto-bid; first tournament since 1990 — almost no one on roster has played at this level." ,coaching:2.17},
  "SMU":{ momentum:3.44,defense:3.38,turnovers:3.21,sos:3.61,trapezoid:2.68,threepoint:3.5,experience:3.58,summary:"20-13 ACC; Rob Lanier's experienced transfers bring tournament pedigree but inconsistent defense." ,coaching:3.44},
  "Texas":{ momentum:3.61,defense:3.74,turnovers:3.44,sos:3.88,trapezoid:2.69,threepoint:3.5,experience:3.77,summary:"18-14 SEC but finishing strong; Rodney Terry's SEC-tested vets have the talent to be a dangerous 11-seed." ,coaching:3.61},
  "Howard/UMBC":{ momentum:2.0,defense:1.81,turnovers:2.25,sos:1.33,trapezoid:1.46,threepoint:2.08,experience:2.96,summary:"First Four: winner faces Michigan — significant experience gap regardless of who advances." ,coaching:2.73},
  "Lehigh/Pr. View":{ momentum:1.84,defense:1.66,turnovers:2.05,sos:1.3,trapezoid:1.18,threepoint:2.13,experience:2.51,summary:"First Four: winner faces Florida — both programs inexperienced at this competition level." ,coaching:2.42},
  "NC St/Texas":{ momentum:3.59,defense:3.61,turnovers:3.39,sos:3.8,trapezoid:2.67,threepoint:3.85,experience:4.04,summary:"First Four: winner faces BYU — both teams capable of making noise in the West bracket." ,coaching:3.71},
  "SMU/Miami OH":{ momentum:3.91,defense:4.01,turnovers:3.74,sos:3.24,trapezoid:3.14,threepoint:3.95,experience:4.04,summary:"First Four: winner faces Tennessee — Miami OH is the overwhelming model favorite at 31-1." ,coaching:3.56},
};


const SEEDS = {
  "Duke":1,"Siena":16,"Ohio State":8,"TCU":9,"St. John's":5,"Northern Iowa":12,
  "Kansas":4,"Cal Baptist":13,"Louisville":6,"South Florida":11,"Michigan State":3,
  "North Dakota St":14,"UCLA":7,"UCF":10,"UConn":2,"Furman":15,
  "Arizona":1,"LIU":16,"Villanova":8,"Utah State":9,"Wisconsin":5,"High Point":12,
  "Arkansas":4,"Hawai'i":13,"BYU":6,"NC State":11,"Gonzaga":3,"Kennesaw State":14,
  "Miami (FL)":7,"Missouri":10,"Purdue":2,"Queens":15,
  "Michigan":1,"Howard":16,"UMBC":16,"Georgia":8,"Saint Louis":9,"Texas Tech":5,"Akron":12,
  "Alabama":4,"Hofstra":13,"Tennessee":6,"Miami (OH)":11,"Virginia":3,"Wright State":14,
  "Kentucky":7,"Santa Clara":10,"Iowa State":2,"Tennessee State":15,
  "Florida":1,"Prairie View A&M":16,"Lehigh":16,"Clemson":8,"Iowa":9,"Vanderbilt":5,"McNeese":12,
  "Nebraska":4,"Troy":13,"North Carolina":6,"VCU":11,"Illinois":3,"Penn":14,
  "Saint Mary's":7,"Texas A&M":10,"Houston":2,"Idaho":15,
  "SMU":11,"Texas":11,"NC State":11,"Howard":16,"UMBC":16,"Lehigh":16,
};


const scoreColor = (val) => {
  if (val >= 4.5) return "#22c55e";
  if (val >= 3.5) return "#84cc16";
  if (val >= 2.5) return "#eab308";
  if (val >= 1.5) return "#f97316";
  return "#ef4444";
};

// Interpolate between two hex colors by t (0-1)
const lerpColor = (a, b, t) => {
  const ah = a.replace("#",""), bh = b.replace("#","");
  const ar = parseInt(ah.slice(0,2),16), ag = parseInt(ah.slice(2,4),16), ab = parseInt(ah.slice(4,6),16);
  const br = parseInt(bh.slice(0,2),16), bg = parseInt(bh.slice(2,4),16), bb = parseInt(bh.slice(4,6),16);
  const r = Math.round(ar + (br-ar)*t), g = Math.round(ag + (bg-ag)*t), bl2 = Math.round(ab + (bb-ab)*t);
  return `#${r.toString(16).padStart(2,"0")}${g.toString(16).padStart(2,"0")}${bl2.toString(16).padStart(2,"0")}`;
};

const smoothColor = (val) => {
  const stops = [
    { v: 1.0, c: "#ef4444" },
    { v: 2.0, c: "#f97316" },
    { v: 3.0, c: "#eab308" },
    { v: 4.0, c: "#84cc16" },
    { v: 5.0, c: "#22c55e" },
  ];
  const clamped = Math.min(5, Math.max(1, val));
  for (let i = 0; i < stops.length - 1; i++) {
    if (clamped <= stops[i+1].v) {
      const t = (clamped - stops[i].v) / (stops[i+1].v - stops[i].v);
      return lerpColor(stops[i].c, stops[i+1].c, t);
    }
  }
  return "#22c55e";
};

const calcTotal = (s) => {
  if (!s) return null;
  const sum = Object.keys(WEIGHTS).reduce((acc, cat) => acc + (s[cat] ?? 3) * WEIGHTS[cat], 0);
  return sum.toFixed(2);
};

export default function BracketApp() {
  const [weights, setWeights] = useState({ ...DEFAULT_WEIGHTS });
  WEIGHTS = weights; // Keep global in sync for calcTotal etc
  const [scores, setScores] = useState(PRELOADED_SCORES);
  const [activeRegion, setActiveRegion] = useState("East");
  // allPicks[region][round][matchupIdx] = { team, seed }
  // round: 1=R64, 2=R32, 3=Sweet16, 4=Elite8
  const [allPicks, setAllPicks] = useState({
    East: {
      1: { 0:{team:"Duke",seed:1}, 1:{team:"TCU",seed:9}, 2:{team:"St. John's",seed:5}, 3:{team:"Kansas",seed:4}, 4:{team:"Louisville",seed:6}, 5:{team:"Michigan State",seed:3}, 6:{team:"UCLA",seed:7}, 7:{team:"UConn",seed:2} },
      2: { 0:{team:"Duke",seed:1}, 1:{team:"St. John's",seed:5}, 2:{team:"Michigan State",seed:3}, 3:{team:"UConn",seed:2} },
      3: { 0:{team:"Duke",seed:1}, 1:{team:"UConn",seed:2} },
      4: { 0:{team:"Duke",seed:1} },
    },
    West: {
      1: { 0:{team:"Arizona",seed:1}, 1:{team:"Villanova",seed:8}, 2:{team:"Wisconsin",seed:5}, 3:{team:"Arkansas",seed:4}, 4:{team:"Texas",seed:11}, 5:{team:"Gonzaga",seed:3}, 6:{team:"Miami (FL)",seed:7}, 7:{team:"Purdue",seed:2} },
      2: { 0:{team:"Arizona",seed:1}, 1:{team:"Arkansas",seed:4}, 2:{team:"Gonzaga",seed:3}, 3:{team:"Purdue",seed:2} },
      3: { 0:{team:"Arizona",seed:1}, 1:{team:"Gonzaga",seed:3} },
      4: { 0:{team:"Arizona",seed:1} },
    },
    Midwest: {
      1: { 0:{team:"Michigan",seed:1}, 1:{team:"Saint Louis",seed:9}, 2:{team:"Texas Tech",seed:5}, 3:{team:"Alabama",seed:4}, 4:{team:"Miami (OH)",seed:11}, 5:{team:"Virginia",seed:3}, 6:{team:"Santa Clara",seed:10}, 7:{team:"Iowa State",seed:2} },
      2: { 0:{team:"Michigan",seed:1}, 1:{team:"Texas Tech",seed:5}, 2:{team:"Miami (OH)",seed:11}, 3:{team:"Iowa State",seed:2} },
      3: { 0:{team:"Michigan",seed:1}, 1:{team:"Iowa State",seed:2} },
      4: { 0:{team:"Michigan",seed:1} },
    },
    South: {
      1: { 0:{team:"Florida",seed:1}, 1:{team:"Clemson",seed:8}, 2:{team:"Vanderbilt",seed:5}, 3:{team:"Nebraska",seed:4}, 4:{team:"North Carolina",seed:6}, 5:{team:"Illinois",seed:3}, 6:{team:"Saint Mary's",seed:7}, 7:{team:"Houston",seed:2} },
      2: { 0:{team:"Florida",seed:1}, 1:{team:"Vanderbilt",seed:5}, 2:{team:"Illinois",seed:3}, 3:{team:"Houston",seed:2} },
      3: { 0:{team:"Florida",seed:1}, 1:{team:"Houston",seed:2} },
      4: { 0:{team:"Florida",seed:1} },
    },
  });
  const [finalFourPicks, setFinalFourPicks] = useState({ EastWest: "Arizona", MidwestSouth: "Michigan" });
  const [champion, setChampion] = useState("Arizona");
  const [view, setView] = useState("bracket");
  const [activeRound, setActiveRound] = useState(1);
  const [editingTeam, setEditingTeam] = useState(null);
  const [sortCol, setSortCol] = useState("total");
  const [showTrapezoid, setShowTrapezoid] = useState(false);
  const [firstFourPicks, setFirstFourPicks] = useState({
    1: "UMBC",
    2: "Lehigh",
    3: "Texas",
    4: "Miami (OH)",
  });
  const [firstFourResults, setFirstFourResults] = useState({});

  const updateScore = (team, cat, val) => {
    const clamped = Math.round(Math.min(5, Math.max(1, parseFloat(val) || 1)) * 100) / 100;
    setScores(prev => ({ ...prev, [team]: { ...prev[team], [cat]: clamped } }));
  };

  const pickWinner = (region, round, matchupIdx, team, seed) => {
    setAllPicks(prev => {
      const regionPicks = { ...(prev[region] || {}) };
      const roundPicks  = { ...(regionPicks[round] || {}) };
      roundPicks[matchupIdx] = { team, seed };
      regionPicks[round] = roundPicks;
      // Clear all downstream picks that depended on this slot
      for (let r = round + 1; r <= 4; r++) {
        const downstreamMatchup = Math.floor(matchupIdx / Math.pow(2, r - round));
        const downstream = { ...(regionPicks[r] || {}) };
        const existing = downstream[downstreamMatchup];
        // If the existing pick for the downstream game was the team we just replaced, clear it
        if (existing) delete downstream[downstreamMatchup];
        regionPicks[r] = downstream;
      }
      return { ...prev, [region]: regionPicks };
    });
  };

  // Derive matchups for a given round from previous round picks
  // Round 1: substitute First Four winners into placeholder slots
  const getMatchups = (region, round) => {
    if (round === 1) {
      return REGIONS[region].matchups.map((m, idx) => {
        // Check if any First Four game feeds into this slot
        const ffEntry = Object.entries(FF_SLOTS).find(
          ([, v]) => v.region === region && v.matchupIdx === idx
        );
        if (!ffEntry) return m;
        const [gameNum, slotInfo] = ffEntry;
        const ffPick = firstFourPicks[parseInt(gameNum)];
        if (!ffPick) return m; // No pick yet, keep placeholder
        // Replace the placeholder team with the actual First Four winner
        return {
          ...m,
          [slotInfo.slot]: ffPick,
          [slotInfo.seedSlot]: FIRST_FOUR.find(g => g.game === parseInt(gameNum))?.seed ?? m[slotInfo.seedSlot],
        };
      });
    }
    const prevPicks = allPicks[region]?.[round - 1] || {};
    const prevMatchups = getMatchups(region, round - 1);
    const result = [];
    for (let i = 0; i < prevMatchups.length; i += 2) {
      const p1 = prevPicks[i];
      const p2 = prevPicks[i + 1];
      result.push({
        seed1: p1?.seed ?? null,
        team1: p1?.team ?? null,
        seed2: p2?.seed ?? null,
        team2: p2?.team ?? null,
      });
    }
    return result;
  };

  const roundLabels = { 1: "Round of 64", 2: "Round of 32", 3: "Sweet 16", 4: "Elite Eight" };
  const roundDates  = { 1: "Mar 19-20", 2: "Mar 21-22", 3: "Mar 26-27", 4: "Mar 28-29" };

  // Count picks made in a region+round
  const countPicks = (region, round) => Object.keys(allPicks[region]?.[round] || {}).length;
  const totalSlots = (round) => 8 / Math.pow(2, round - 1);

  // Check if a round is unlocked (all previous round picks made)
  const isRoundUnlocked = (region, round) => {
    if (round === 1) return true;
    return countPicks(region, round - 1) >= totalSlots(round - 1);
  };

  // Edit Modal
  const EditModal = () => {
    const team = editingTeam;
    if (!team || !scores[team]) return null;
    const s = scores[team];
    const color = Object.values(REGIONS).find(r => r.matchups.some(m => m.team1 === team || m.team2 === team))?.color || "#3b82f6";

    return (
      <div style={{ position: "fixed", inset: 0, background: "#000000bb", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
        onClick={() => setEditingTeam(null)}>
        <div style={{ background: "#0f172a", border: `1px solid ${color}55`, borderRadius: 18, padding: 24, width: "100%", maxWidth: 400 }}
          onClick={e => e.stopPropagation()}>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
            <div>
              <div style={{ color: "#f1f5f9", fontWeight: 800, fontSize: 18 }}>{team}</div>
              <div style={{ color: "#475569", fontSize: 12, marginTop: 2 }}>Drag sliders or type to adjust scores (1.00–5.00)</div>
            </div>
            <div style={{ textAlign: "center", background: color + "15", borderRadius: 10, padding: "8px 14px" }}>
              <div style={{ color: color, fontWeight: 900, fontSize: 26, fontFamily: "monospace", lineHeight: 1 }}>{calcTotal(s)}</div>
              <div style={{ color: "#334155", fontSize: 9, marginTop: 2, letterSpacing: 1 }}>TOTAL</div>
            </div>
          </div>

          {Object.keys(WEIGHTS).map(cat => {
            const val = s[cat] ?? 3;
            const pct = ((val - 1) / 4) * 100;
            const col = smoothColor(val);
            return (
              <div key={cat} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                  <span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>{CAT_META[cat].label}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ color: "#334155", fontSize: 10 }}>{WEIGHTS[cat] * 100}%</span>
                    <input
                      type="number" min="1" max="5" step="0.01"
                      value={val}
                      onChange={e => updateScore(team, cat, e.target.value)}
                      style={{
                        width: 52, background: col + "18", border: `1px solid ${col}55`,
                        borderRadius: 6, color: col, padding: "2px 6px",
                        fontSize: 13, fontWeight: 900, fontFamily: "monospace",
                        textAlign: "center", outline: "none",
                      }}
                    />
                  </div>
                </div>
                {/* Slider track */}
                <div style={{ position: "relative", height: 28, display: "flex", alignItems: "center" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, height: 6, background: "#1e293b", borderRadius: 3 }} />
                  <div style={{ position: "absolute", left: 0, width: `${pct}%`, height: 6, background: `linear-gradient(90deg, #ef4444, ${col})`, borderRadius: 3, transition: "width 0.1s, background 0.1s" }} />
                  <input
                    type="range" min="1" max="5" step="0.01"
                    value={val}
                    onChange={e => updateScore(team, cat, e.target.value)}
                    style={{
                      position: "absolute", left: 0, right: 0, width: "100%",
                      opacity: 0, cursor: "pointer", height: 28, margin: 0,
                    }}
                  />
                  {/* Thumb dot */}
                  <div style={{
                    position: "absolute", left: `calc(${pct}% - 9px)`,
                    width: 18, height: 18, borderRadius: "50%",
                    background: col, border: "2px solid #0f172a",
                    boxShadow: `0 0 8px ${col}88`,
                    transition: "left 0.05s, background 0.1s",
                    pointerEvents: "none",
                  }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 1 }}>
                  {["1.00\nPoor", "2.00", "3.00\nAvg", "4.00", "5.00\nElite"].map((label, i) => (
                    <span key={i} style={{ color: "#1e293b", fontSize: 8, textAlign: "center", whiteSpace: "pre" }}>{label}</span>
                  ))}
                </div>
              </div>
            );
          })}

          <textarea
            value={s.summary || ""}
            onChange={e => updateScore(team, "summary", e.target.value)}
            placeholder="Scouting notes..."
            rows={2}
            style={{
              width: "100%", background: "#060c1a", border: "1px solid #1e293b",
              borderRadius: 8, color: "#64748b", padding: "8px 10px", fontSize: 12,
              resize: "none", outline: "none", fontStyle: "italic", marginBottom: 12,
            }}
          />

          <button onClick={() => setEditingTeam(null)} style={{
            width: "100%", padding: "11px 0", borderRadius: 9,
            background: color, border: "none", color: "#fff",
            fontWeight: 700, cursor: "pointer", fontSize: 14,
          }}>Save & Close</button>
        </div>
      </div>
    );
  };

  const DarkHorseCard = ({ region, color }) => {
    const dh = DARK_HORSES[region];
    const s = scores[dh.team];
    const total = calcTotal(s);
    return (
      <div style={{
        background: `linear-gradient(135deg, #0f172a 0%, ${color}12 100%)`,
        border: `1px solid ${color}55`,
        borderRadius: 14, padding: "14px 16px", marginBottom: 20,
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, ${color}44, transparent)` }} />
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
          <div style={{ fontSize: 28, lineHeight: 1, flexShrink: 0 }}>🐴</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: color, fontWeight: 800, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>
              Dark Horse Pick
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
              <span style={{ background: color + "25", color, borderRadius: 5, padding: "2px 7px", fontSize: 11, fontWeight: 800, fontFamily: "monospace" }}>
                {dh.seed}-seed
              </span>
              <span style={{ color: "#f1f5f9", fontWeight: 900, fontSize: 17 }}>{dh.team}</span>
              {total && (
                <span style={{ color: color, fontWeight: 900, fontSize: 14, fontFamily: "monospace", marginLeft: "auto" }}>
                  {total}
                </span>
              )}
            </div>
            {s && (
              <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
                {Object.keys(WEIGHTS).map(cat => {
                  const val = s[cat];
                  const col = smoothColor(val);
                  return (
                    <div key={cat} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{ background: col + "22", color: col, borderRadius: 4, padding: "2px 0", fontWeight: 900, fontSize: 12, fontFamily: "monospace" }}>{val.toFixed(2)}</div>
                      <div style={{ color: "#1e293b", fontSize: 8, marginTop: 1 }}>{CAT_META[cat].short}</div>
                    </div>
                  );
                })}
              </div>
            )}
            <p style={{ color: "#64748b", fontSize: 11, margin: 0, lineHeight: 1.5 }}>{dh.reason}</p>
          </div>
        </div>
      </div>
    );
  };

  const TeamCard = ({ team, seed, regionColor }) => {
    const s = scores[team];
    const total = calcTotal(s);

    return (
      <div style={{
        background: "#0a0f1e", border: `1px solid ${regionColor}44`,
        borderRadius: 10, padding: "10px 12px", marginBottom: 7, position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${regionColor}88, transparent)` }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ background: regionColor + "20", color: regionColor, borderRadius: 5, padding: "2px 6px", fontSize: 10, fontWeight: 800, fontFamily: "monospace" }}>{seed}</span>
            <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 13 }}>{team}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {total && <span style={{ color: regionColor, fontWeight: 900, fontSize: 14, fontFamily: "monospace" }}>{total}</span>}
            <button onClick={() => setEditingTeam(team)} style={{
              background: "#1e293b", border: "none", borderRadius: 5,
              color: "#475569", padding: "2px 7px", cursor: "pointer", fontSize: 10, fontWeight: 600,
            }}>✏️</button>
          </div>
        </div>

        {s && (
          <div style={{ marginTop: 9 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 3 }}>
              {Object.keys(WEIGHTS).map(cat => {
                const val = s[cat] ?? 3;
                const col = smoothColor(val);
                return (
                  <div key={cat} style={{ textAlign: "center" }}>
                    <div style={{
                      background: col + "20", color: col,
                      borderRadius: 5, padding: "3px 0", fontWeight: 900, fontSize: 13, fontFamily: "monospace",
                    }}>{typeof val === "number" ? val.toFixed(2) : val}</div>
                    <div style={{ color: "#1e293b", fontSize: 8, marginTop: 2, letterSpacing: 0.5 }}>{CAT_META[cat].short}</div>
                  </div>
                );
              })}
            </div>
            {s.summary && <p style={{ color: "#475569", fontSize: 10, margin: "7px 0 0", fontStyle: "italic", lineHeight: 1.4 }}>{s.summary}</p>}
          </div>
        )}
      </div>
    );
  };

  const MatchupRow = ({ matchup, idx, region, regionColor, round }) => {
    const { seed1, team1, seed2, team2 } = matchup;
    // Handle empty slots (teams not yet picked from previous round)
    if (!team1 && !team2) return (
      <div style={{ background: "#060c1a", border: "1px dashed #1e293b", borderRadius: 14, padding: "18px 12px", marginBottom: 12, textAlign: "center" }}>
        <span style={{ color: "#1e293b", fontSize: 11 }}>⏳ Make all Round {round-1} picks to unlock</span>
      </div>
    );
    const t1 = team1 ? parseFloat(calcTotal(scores[team1])) : null;
    const t2 = team2 ? parseFloat(calcTotal(scores[team2])) : null;
    const suggested = t1 && t2 ? (t1 >= t2 ? team1 : team2) : null;
    const picked = allPicks[region]?.[round]?.[idx];

    const PickBtn = ({ team, seed }) => {
      if (!team) return <div style={{ height: 28, background: "#0a0f1e", borderRadius: 6, display:"flex", alignItems:"center", justifyContent:"center" }}><span style={{color:"#1e293b",fontSize:10}}>TBD</span></div>;
      return (
        <button onClick={() => pickWinner(region, round, idx, team, seed)} style={{
          width: "100%", padding: "5px 0", borderRadius: 6,
          border: `1px solid ${picked?.team === team ? regionColor : "#0f172a"}`,
          background: picked?.team === team ? regionColor + "18" : "transparent",
          color: picked?.team === team ? regionColor : "#1e293b",
          cursor: "pointer", fontSize: 10, fontWeight: 800,
        }}>{picked?.team === team ? "✓ ADVANCING" : "Pick"}</button>
      );
    };

    return (
      <div style={{ background: "#060c1a", border: "1px solid #0a0f1e", borderRadius: 14, padding: "12px 12px 8px", marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ color: "#1e293b", fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>Game {idx + 1}</span>
          {suggested && <span style={{ color: "#334155", fontSize: 10 }}>AI suggests: <span style={{ color: regionColor, fontWeight: 700 }}>{suggested}</span></span>}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 24px 1fr", gap: 7, alignItems: "center" }}>
          <div>
            {team1 ? <TeamCard team={team1} seed={seed1} regionColor={regionColor} /> : <div style={{height:60,background:"#0a0f1e",borderRadius:10,marginBottom:7,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#1e293b",fontSize:11}}>TBD</span></div>}
            <PickBtn team={team1} seed={seed1} />
          </div>
          <div style={{ color: "#1e293b", fontWeight: 900, fontSize: 11, textAlign: "center" }}>vs</div>
          <div>
            {team2 ? <TeamCard team={team2} seed={seed2} regionColor={regionColor} /> : <div style={{height:60,background:"#0a0f1e",borderRadius:10,marginBottom:7,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{color:"#1e293b",fontSize:11}}>TBD</span></div>}
            <PickBtn team={team2} seed={seed2} />
          </div>
        </div>
      </div>
    );
  };

  // Trapezoid chart data (net rating + pace)
  const TRAP_DATA = [
    {team:"Duke",net:32.1,pace:71.2},{team:"Arizona",net:31.4,pace:73.1},{team:"Michigan",net:29.8,pace:68.9},
    {team:"Florida",net:27.4,pace:71.8},{team:"UConn",net:26.3,pace:68.4},{team:"Houston",net:25.6,pace:69.8},
    {team:"Gonzaga",net:24.8,pace:72.4},{team:"Iowa State",net:24.1,pace:70.2},{team:"Virginia",net:23.4,pace:61.8},
    {team:"Arkansas",net:23.7,pace:74.2},{team:"Miami (OH)",net:22.7,pace:68.4},{team:"Purdue",net:22.6,pace:66.8},
    {team:"St. John's",net:22.4,pace:72.3},{team:"Michigan State",net:21.8,pace:67.2},{team:"Tennessee",net:21.3,pace:67.1},
    {team:"Illinois",net:20.7,pace:68.3},{team:"Texas Tech",net:20.1,pace:67.4},{team:"Wisconsin",net:19.4,pace:63.1},
    {team:"Alabama",net:17.8,pace:76.2},{team:"Vanderbilt",net:18.9,pace:71.4},{team:"Kansas",net:18.7,pace:70.8},
    {team:"VCU",net:18.2,pace:71.7},{team:"Saint Louis",net:18.4,pace:64.9},{team:"Nebraska",net:17.4,pace:69.1},
    {team:"Villanova",net:17.2,pace:67.8},{team:"Utah State",net:16.8,pace:66.4},{team:"Dayton",net:16.4,pace:73.1},
    {team:"Louisville",net:14.9,pace:68.9},{team:"Miami (FL)",net:15.8,pace:70.7},{team:"Texas",net:14.8,pace:70.6},
    {team:"Kentucky",net:14.6,pace:71.4},{team:"NC State",net:14.4,pace:70.9},{team:"Akron",net:14.2,pace:66.1},
    {team:"Penn",net:14.2,pace:70.4},{team:"Northern Iowa",net:14.1,pace:63.8},{team:"TCU",net:13.8,pace:70.1},
    {team:"Missouri",net:13.6,pace:71.2},{team:"UCLA",net:13.4,pace:70.1},{team:"Santa Clara",net:15.1,pace:70.8},
    {team:"BYU",net:13.1,pace:71.6},{team:"Iowa",net:12.1,pace:72.8},{team:"South Florida",net:12.3,pace:71.4},
    {team:"McNeese",net:11.8,pace:72.6},{team:"Georgia",net:11.7,pace:72.3},{team:"Ohio State",net:11.2,pace:69.4},
    {team:"Clemson",net:15.4,pace:68.2},{team:"Oregon",net:12.8,pace:72.4},{team:"UCF",net:14.7,pace:71.8},
    {team:"Siena",net:8.4,pace:68.1},{team:"Hofstra",net:8.9,pace:68.7},{team:"Cal Baptist",net:7.2,pace:67.4},
    {team:"Hawai'i",net:6.8,pace:72.1},{team:"North Dakota St",net:6.1,pace:65.3},{team:"Troy",net:6.4,pace:77.1},
    {team:"Wright State",net:5.8,pace:70.2},{team:"Furman",net:7.8,pace:69.2},{team:"High Point",net:5.4,pace:74.8},
    {team:"Kennesaw State",net:4.7,pace:69.3},{team:"UMBC",net:4.1,pace:69.8},{team:"LIU",net:3.2,pace:70.4},
    {team:"Tennessee State",net:2.9,pace:71.1},{team:"Queens",net:2.8,pace:68.4},{team:"Prairie View A&M",net:1.8,pace:73.4},
  ];

  const TrapezoidModal = () => {
    if (!showTrapezoid) return null;
    const W = 340, H = 240, PL = 38, PR = 16, PT = 14, PB = 32;
    const IW = W - PL - PR, IH = H - PT - PB;
    const paceMin = 60, paceMax = 80, netMin = 0, netMax = 35;
    const cx = d => PL + ((d.pace - paceMin) / (paceMax - paceMin)) * IW;
    const cy = d => PT + IH - ((d.net - netMin) / (netMax - netMin)) * IH;
    // Trapezoid zone: net > 18, pace 64-76 (wider at top, tighter at extremes)
    const trapPoints = `${cx({pace:64})+PL-PL},${cy({net:18})} ${cx({pace:76})+PL-PL},${cy({net:18})} ${cx({pace:74})+PL-PL},${cy({net:35})} ${cx({pace:66})+PL-PL},${cy({net:35})}`;
    const regionColor = (team) => {
      const r = Object.entries(REGIONS).find(([,reg]) => reg.matchups.some(m => m.team1===team||m.team2===team));
      return r ? r[1].color : "#64748b";
    };
    const xTicks = [62,65,68,71,74,77];
    const yTicks = [0,10,20,30];
    return (
      <div style={{position:"fixed",inset:0,background:"#000000cc",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}
        onClick={()=>setShowTrapezoid(false)}>
        <div style={{background:"#0f172a",border:"1px solid #22c55e44",borderRadius:18,padding:20,width:"100%",maxWidth:420}}
          onClick={e=>e.stopPropagation()}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
            <div>
              <div style={{color:"#f1f5f9",fontWeight:800,fontSize:16}}>🔺 Trapezoid of Excellence</div>
              <div style={{color:"#475569",fontSize:11,marginTop:2}}>Net Rating vs Pace — green zone = championship territory</div>
            </div>
            <button onClick={()=>setShowTrapezoid(false)} style={{background:"none",border:"none",color:"#475569",cursor:"pointer",fontSize:18,padding:0}}>✕</button>
          </div>
          <svg width={W} height={H} style={{display:"block",margin:"12px auto 0"}}>
            {/* Grid */}
            {yTicks.map(v=>(
              <g key={v}>
                <line x1={PL} x2={W-PR} y1={cy({net:v})} y2={cy({net:v})} stroke="#1e293b" strokeWidth={1}/>
                <text x={PL-4} y={cy({net:v})+4} textAnchor="end" fill="#334155" fontSize={8}>{v}</text>
              </g>
            ))}
            {xTicks.map(v=>(
              <g key={v}>
                <line x1={cx({pace:v})} x2={cx({pace:v})} y1={PT} y2={H-PB} stroke="#1e293b" strokeWidth={1}/>
                <text x={cx({pace:v})} y={H-PB+10} textAnchor="middle" fill="#334155" fontSize={8}>{v}</text>
              </g>
            ))}
            {/* Axis labels */}
            <text x={W/2} y={H-1} textAnchor="middle" fill="#475569" fontSize={9}>Pace (possessions/game)</text>
            <text x={9} y={H/2} textAnchor="middle" fill="#475569" fontSize={9} transform={`rotate(-90,9,${H/2})`}>Net Rating</text>
            {/* Trapezoid zone */}
            <polygon
              points={`${cx({pace:64})},${cy({net:18})} ${cx({pace:76})},${cy({net:18})} ${cx({pace:74})},${cy({net:35})} ${cx({pace:66})},${cy({net:35})}`}
              fill="#22c55e18" stroke="#22c55e" strokeWidth={1.5} strokeDasharray="4,3"
            />
            <text x={(cx({pace:64})+cx({pace:76}))/2} y={cy({net:18})-5} textAnchor="middle" fill="#22c55e" fontSize={8} fontWeight="bold">CHAMPIONS ZONE</text>
            {/* Dots */}
            {TRAP_DATA.map(d=>{
              const col = regionColor(d.team);
              const inZone = d.net >= 18 && d.pace >= 64 && d.pace <= 76;
              return (
                <g key={d.team}>
                  <circle cx={cx(d)} cy={cy(d)} r={inZone ? 4 : 2.5}
                    fill={inZone ? col : col+"66"} stroke={inZone ? col : "none"} strokeWidth={1}/>
                  {inZone && d.net > 22 && (
                    <text x={cx(d)+5} y={cy(d)+3} fill={col} fontSize={7} fontWeight="bold">{d.team.split(" ")[0]}</text>
                  )}
                </g>
              );
            })}
          </svg>
          {/* Legend */}
          <div style={{display:"flex",gap:12,justifyContent:"center",marginTop:8,flexWrap:"wrap"}}>
            {Object.entries(REGIONS).map(([region,data])=>(
              <div key={region} style={{display:"flex",alignItems:"center",gap:4}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:data.color}}/>
                <span style={{color:"#475569",fontSize:10}}>{region}</span>
              </div>
            ))}
            <div style={{display:"flex",alignItems:"center",gap:4}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:"#64748b"}}/>
              <span style={{color:"#475569",fontSize:10}}>Bright = in zone</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ScoresView = () => {
    const allTeams = Object.values(REGIONS).flatMap(r =>
      r.matchups.flatMap(m => [{ team: m.team1, seed: m.seed1 }, { team: m.team2, seed: m.seed2 }])
    );
    // Dedupe (High Point appears twice)
    const seen = new Set();
    const unique = allTeams.filter(t => { if (seen.has(t.team)) return false; seen.add(t.team); return true; });
    const getDelta = (team, rank) => {
      const seed = SEEDS[team] || 8;
      const expectedRank = seed <= 2 ? seed*2-1 : seed <= 4 ? seed*4-4 : seed*5;
      return expectedRank - rank;
    };
    // Pre-sort by total to compute delta ranks, then re-sort by chosen col
    const byTotal = unique.filter(t => scores[t.team]).sort((a,b) =>
      parseFloat(calcTotal(scores[b.team])) - parseFloat(calcTotal(scores[a.team]))
    );
    const deltaMap = {};
    byTotal.forEach((t, i) => { deltaMap[t.team] = getDelta(t.team, i+1); });
    const scored = [...byTotal].sort((a, b) => {
      if (sortCol === "total") return parseFloat(calcTotal(scores[b.team])) - parseFloat(calcTotal(scores[a.team]));
      if (sortCol === "delta") return deltaMap[b.team] - deltaMap[a.team];
      return (scores[b.team][sortCol] ?? 0) - (scores[a.team][sortCol] ?? 0);
    });

    return (
      <div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div>
            <h2 style={{color:"#e2e8f0",fontWeight:800,fontSize:16,margin:0}}>📊 Leaderboard</h2>
            <p style={{color:"#475569",fontSize:11,margin:"2px 0 0"}}>{scored.length} teams · tap a column to sort</p>
          </div>
          <button onClick={()=>setShowTrapezoid(true)} style={{
            display:"flex",alignItems:"center",gap:6,
            background:"linear-gradient(135deg,#14532d,#052e16)",
            border:"1px solid #22c55e55",borderRadius:10,
            color:"#22c55e",padding:"8px 14px",cursor:"pointer",fontSize:12,fontWeight:700,
          }}>🔺 Trapezoid Chart</button>
        </div>
        {/* Sortable header */}
        <div style={{display:"flex",alignItems:"center",gap:4,padding:"0 4px",marginBottom:6}}>
          <div style={{width:22}}/>
          <div style={{width:18}}/>
          <div style={{flex:1}}/>
          <button onClick={()=>setSortCol("delta")} style={{
            width:24,padding:"3px 0",borderRadius:5,border:"none",cursor:"pointer",
            background: sortCol==="delta" ? "#1e40af" : "#1e293b",
            color: sortCol==="delta" ? "#60a5fa" : "#475569",
            fontSize:9,fontWeight:sortCol==="delta"?800:600,letterSpacing:0.3,textAlign:"center",
          }}>Δ{sortCol==="delta"?" ↓":""}</button>
          {[...Object.keys(WEIGHTS),"total"].map(col=>{
            const isActive = sortCol === col;
            const label = col === "total" ? "TOT" : CAT_META[col]?.short;
            return (
              <button key={col} onClick={()=>setSortCol(col)} style={{
                width: col==="total" ? 38 : 34,
                padding:"3px 0",borderRadius:5,border:"none",cursor:"pointer",
                background: isActive ? "#1e40af" : "#1e293b",
                color: isActive ? "#60a5fa" : "#475569",
                fontSize:9,fontWeight:isActive?800:600,letterSpacing:0.3,
                textAlign:"center",
              }}>{label}{isActive?" ↓":""}</button>
            );
          })}
          <div style={{width:26}}/>
        </div>
        {scored.map(({team,seed},i)=>{
          const s = scores[team];
          const tot = calcTotal(s);
          const color = Object.values(REGIONS).find(r=>r.matchups.some(m=>m.team1===team||m.team2===team))?.color||"#64748b";
          const actualSeed = SEEDS[team] || seed;
          const delta = deltaMap[team] ?? 0;
          const deltaColor = delta >= 8 ? "#22c55e" : delta >= 3 ? "#84cc16" : delta <= -8 ? "#ef4444" : delta <= -3 ? "#f97316" : "#475569";
          const deltaStr = delta > 0 ? `+${delta}` : `${delta}`;
          const isDeltaSort = sortCol === "delta";
          return (
            <div key={team} style={{display:"flex",alignItems:"center",gap:4,padding:"7px 4px",background:"#0a0f1e",borderRadius:8,marginBottom:3,border:`1px solid ${color}18`}}>
              <span style={{color:"#1e293b",fontSize:9,width:22,textAlign:"right"}}>#{i+1}</span>
              <span style={{color,fontFamily:"monospace",fontSize:9,width:18}}>{actualSeed}</span>
              <span style={{color:"#e2e8f0",fontWeight:700,flex:1,fontSize:11}}>{team}</span>
              <span style={{
                color:deltaColor,fontFamily:"monospace",fontSize:9,width:24,textAlign:"center",fontWeight:800,
                background: isDeltaSort ? deltaColor+"25" : "transparent",
                borderRadius:4, border: isDeltaSort ? `1px solid ${deltaColor}55` : "none",
                display:"inline-flex",alignItems:"center",justifyContent:"center",height:20,
              }}>{deltaStr}</span>
              {Object.keys(WEIGHTS).map(cat=>{
                const val = s[cat]??3;
                const col = smoothColor(val);
                const isSort = sortCol===cat;
                return (
                  <div key={cat} style={{
                    width:34,height:20,borderRadius:4,
                    background: isSort ? col+"35" : col+"18",
                    color:col,border: isSort ? `1px solid ${col}55` : "none",
                    display:"flex",alignItems:"center",justifyContent:"center",
                    fontWeight:900,fontSize:9,fontFamily:"monospace",
                  }}>{val.toFixed(2)}</div>
                );
              })}
              <div style={{
                width:38,height:20,borderRadius:4,
                background: sortCol==="total" ? "#1e40af44" : "#1e293b",
                color: sortCol==="total" ? "#60a5fa" : color,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontWeight:900,fontSize:10,fontFamily:"monospace",
                border: sortCol==="total" ? "1px solid #3b82f655" : "none",
              }}>{tot}</div>
              <button onClick={()=>setEditingTeam(team)} style={{background:"#0f172a",border:"none",borderRadius:4,color:"#334155",padding:"2px 5px",cursor:"pointer",fontSize:9,width:26}}>✏️</button>
            </div>
          );
        })}
      </div>
    );
  };

  const FirstFourView = () => {
    const pickFF = (gameNum, team) => {
      setFirstFourPicks(prev => {
        const newPicks = { ...prev, [gameNum]: team };
        return newPicks;
      });
      // Also update allPicks round 1 with the real team name
      const slot = FF_SLOTS[gameNum];
      if (slot) {
        const ffGame = FIRST_FOUR.find(g => g.game === gameNum);
        const seed = ffGame?.seed ?? 11;
        setAllPicks(prev => {
          const regionPicks = { ...(prev[slot.region] || {}) };
          const r1 = { ...(regionPicks[1] || {}) };
          const existing = r1[slot.matchupIdx];
          // If team changed, clear all downstream picks for this matchup
          if (existing && existing.team !== team) {
            for (let r = 2; r <= 4; r++) {
              const downIdx = Math.floor(slot.matchupIdx / Math.pow(2, r - 1));
              const downstream = { ...(regionPicks[r] || {}) };
              if (downstream[downIdx]?.team === existing.team) {
                delete downstream[downIdx];
                regionPicks[r] = downstream;
              }
            }
          }
          r1[slot.matchupIdx] = { team, seed };
          regionPicks[1] = r1;
          return { ...prev, [slot.region]: regionPicks };
        });
      }
    };
    const markResult = (gameNum, team) => {
      setFirstFourResults(prev => ({ ...prev, [gameNum]: team }));
      // When result is marked (or cleared), sync with bracket
      if (team) {
        const slot = FF_SLOTS[gameNum];
        if (slot) {
          const ffGame = FIRST_FOUR.find(g => g.game === gameNum);
          const seed = ffGame?.seed ?? 11;
          setAllPicks(prev => {
            const regionPicks = { ...(prev[slot.region] || {}) };
            const r1 = { ...(regionPicks[1] || {}) };
            r1[slot.matchupIdx] = { team, seed };
            regionPicks[1] = r1;
            return { ...prev, [slot.region]: regionPicks };
          });
        }
      }
    };

    const allPicked = FIRST_FOUR.every(g => firstFourPicks[g.game]);
    const correct = FIRST_FOUR.filter(g => firstFourResults[g.game] && firstFourPicks[g.game] === firstFourResults[g.game]).length;
    const graded  = FIRST_FOUR.filter(g => firstFourResults[g.game]).length;

    return (
      <div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
          <div>
            <h2 style={{ color:"#f1f5f9", fontWeight:900, fontSize:17, margin:0 }}>🎯 First Four — Dayton</h2>
            <p style={{ color:"#475569", fontSize:11, margin:"3px 0 0" }}>Mar 17–18 · Pick winners before the games tip off</p>
          </div>
          {graded > 0 && (
            <div style={{ textAlign:"center", background:"#0a0f1e", border:"1px solid #ffd70033", borderRadius:10, padding:"8px 14px" }}>
              <div style={{ color:"#ffd700", fontWeight:900, fontSize:22, fontFamily:"monospace", lineHeight:1 }}>{correct}/{graded}</div>
              <div style={{ color:"#334155", fontSize:9, marginTop:2, letterSpacing:1 }}>CORRECT</div>
            </div>
          )}
        </div>

        {FIRST_FOUR.map(game => {
          const s1 = scores[game.team1];
          const s2 = scores[game.team2];
          const sc1 = s1 ? parseFloat(calcTotal(s1)) : null;
          const sc2 = s2 ? parseFloat(calcTotal(s2)) : null;
          const modelPick = sc1 && sc2 ? (sc1 >= sc2 ? game.team1 : game.team2) : null;
          const myPick = firstFourPicks[game.game];
          const result = firstFourResults[game.game];
          const isCorrect = result && myPick === result;
          const isWrong   = result && myPick && myPick !== result;

          return (
            <div key={game.game} style={{
              background:"#0a0f1e",
              border:`1px solid ${result ? (isCorrect ? "#22c55e44" : isWrong ? "#ef444444" : game.color+"44") : game.color+"33"}`,
              borderRadius:16, padding:16, marginBottom:14, position:"relative", overflow:"hidden",
            }}>
              {/* Top accent */}
              <div style={{ position:"absolute", top:0, left:0, right:0, height:3,
                background: result
                  ? (isCorrect ? "linear-gradient(90deg,#22c55e,transparent)" : isWrong ? "linear-gradient(90deg,#ef4444,transparent)" : `linear-gradient(90deg,${game.color},transparent)`)
                  : `linear-gradient(90deg,${game.color}88,transparent)`
              }} />

              {/* Header */}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ background:game.color+"22", color:game.color, borderRadius:6, padding:"2px 8px", fontSize:10, fontWeight:800 }}>
                    {game.seed}-seed · {game.region}
                  </span>
                  <span style={{ color:"#334155", fontSize:10 }}>{game.date}</span>
                </div>
                <span style={{ color:"#1e293b", fontSize:10 }}>Winner → <span style={{ color:game.color, fontWeight:700 }}>{game.advancesTo}</span></span>
              </div>

              {/* Matchup */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 28px 1fr", gap:8, alignItems:"stretch", marginBottom:12 }}>
                {[game.team1, game.team2].map((team, ti) => {
                  const sc = ti === 0 ? sc1 : sc2;
                  const s  = ti === 0 ? s1  : s2;
                  const isMyPick   = myPick === team;
                  const isResult   = result === team;
                  const isModelPick = modelPick === team;

                  return ti === 1 ? (
                    <>
                      <div style={{ color:"#1e293b", fontWeight:900, fontSize:12, textAlign:"center", alignSelf:"center" }}>vs</div>
                      <div key={team}>
                        {renderFFTeam(team, sc, s, game, isMyPick, isResult, isModelPick, ti)}
                      </div>
                    </>
                  ) : (
                    <div key={team}>
                      {renderFFTeam(team, sc, s, game, isMyPick, isResult, isModelPick, ti)}
                    </div>
                  );
                })}
              </div>

              {/* Insight */}
              <p style={{ color:"#475569", fontSize:11, margin:"0 0 12px", lineHeight:1.5, fontStyle:"italic" }}>
                💡 {game.insight}
              </p>

              {/* Pick buttons */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom: result ? 8 : 0 }}>
                {[game.team1, game.team2].map(team => {
                  const isMyPick = myPick === team;
                  return (
                    <button key={team} onClick={() => !result && pickFF(game.game, team)} style={{
                      padding:"8px 4px", borderRadius:8, fontWeight:800, fontSize:11, cursor: result ? "default" : "pointer",
                      border:`1px solid ${isMyPick ? game.color : "#1e293b"}`,
                      background: isMyPick ? game.color+"22" : "transparent",
                      color: isMyPick ? game.color : "#334155",
                      opacity: result ? 0.6 : 1,
                    }}>
                      {isMyPick ? "✓ " : ""}{team}
                    </button>
                  );
                })}
              </div>

              {/* Result entry */}
              {myPick && !result && (
                <div style={{ marginTop:8 }}>
                  <p style={{ color:"#334155", fontSize:10, margin:"0 0 6px" }}>Game over? Mark the actual winner:</p>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
                    {[game.team1, game.team2].map(team => (
                      <button key={team} onClick={() => markResult(game.game, team)} style={{
                        padding:"6px 4px", borderRadius:7, fontWeight:700, fontSize:10, cursor:"pointer",
                        border:"1px solid #22c55e44", background:"#14532d22", color:"#22c55e",
                      }}>🏆 {team} won</button>
                    ))}
                  </div>
                </div>
              )}

              {/* Result banner */}
              {result && (
                <div style={{
                  display:"flex", alignItems:"center", gap:8, marginTop:8,
                  padding:"8px 12px", borderRadius:8,
                  background: isCorrect ? "#14532d33" : "#450a0a33",
                  border: `1px solid ${isCorrect ? "#22c55e44" : "#ef444444"}`,
                }}>
                  <span style={{ fontSize:16 }}>{isCorrect ? "✅" : "❌"}</span>
                  <span style={{ color: isCorrect ? "#22c55e" : "#ef4444", fontWeight:700, fontSize:12 }}>
                    {result} advanced · {isCorrect ? "Correct pick!" : `You had ${myPick}`}
                  </span>
                  <button onClick={() => markResult(game.game, null)} style={{
                    marginLeft:"auto", background:"none", border:"none", color:"#334155", cursor:"pointer", fontSize:10,
                  }}>undo</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderFFTeam = (team, sc, s, game, isMyPick, isResult, isModelPick, ti) => (
    <div style={{
      background:"#060c1a",
      border:`1px solid ${isResult ? game.color+"88" : isMyPick ? game.color+"44" : "#0f172a"}`,
      borderRadius:10, padding:"10px 11px",
      boxShadow: isResult ? `0 0 12px ${game.color}33` : "none",
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom: s ? 7 : 0 }}>
        <div>
          <span style={{ color:"#e2e8f0", fontWeight:800, fontSize:13 }}>{team}</span>
          {isModelPick && (
            <span style={{ marginLeft:6, background:"#1e40af22", color:"#60a5fa", borderRadius:4, padding:"1px 5px", fontSize:8, fontWeight:700 }}>MODEL ✦</span>
          )}
        </div>
        {sc && <span style={{ color:game.color, fontWeight:900, fontFamily:"monospace", fontSize:13 }}>{sc.toFixed(2)}</span>}
      </div>
      {s && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:2 }}>
          {Object.keys(WEIGHTS).map(cat => {
            const val = s[cat] ?? 3;
            const col = smoothColor(val);
            return (
              <div key={cat} style={{ textAlign:"center" }}>
                <div style={{ background:col+"22", color:col, borderRadius:3, padding:"2px 0", fontWeight:900, fontSize:9, fontFamily:"monospace" }}>{val.toFixed(1)}</div>
                <div style={{ color:"#1e293b", fontSize:7, marginTop:1 }}>{CAT_META[cat].short}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const DarkHorsesView = () => {
    const regionColors = { East: "#1a73e8", West: "#e67700", Midwest: "#2e7d32", South: "#6a1b9a" };
    return (
      <div>
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ color: "#f1f5f9", fontWeight: 900, fontSize: 17, margin: 0 }}>🐴 Dark Horses</h2>
          <p style={{ color: "#475569", fontSize: 11, margin: "4px 0 0" }}>
            Top 3 per region — teams scoring well above their seed line
          </p>
        </div>

        {Object.entries(DARK_HORSES_LIST).map(([region, horses]) => {
          const color = regionColors[region];
          return (
            <div key={region} style={{ marginBottom: 20 }}>
              {/* Region header */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
                <span style={{ color, fontWeight: 900, fontSize: 15 }}>{region} Region</span>
              </div>

              {horses.map((horse, i) => {
                const s = scores[horse.team];
                const tot = calcTotal(s);
                return (
                  <div key={horse.team} style={{
                    background: "#0a0f1e",
                    border: `1px solid ${color}${i === 0 ? "88" : "44"}`,
                    borderRadius: 14, padding: 16, marginBottom: 10,
                    position: "relative", overflow: "hidden",
                  }}>
                    {/* Top bar — thicker for #1 pick */}
                    <div style={{
                      position: "absolute", top: 0, left: 0, right: 0,
                      height: i === 0 ? 3 : 2,
                      background: `linear-gradient(90deg, ${color}, transparent)`
                    }} />

                    {/* Header row */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                      <div style={{
                        background: color + "22", color, borderRadius: 8,
                        padding: "4px 10px", fontSize: 11, fontWeight: 900,
                        fontFamily: "monospace",
                      }}>{horse.seed}-seed</div>
                      <span style={{ color: "#f1f5f9", fontWeight: 900, fontSize: 16, flex: 1 }}>{horse.team}</span>
                      <div style={{ textAlign: "right" }}>
                        {tot && <div style={{ color, fontWeight: 900, fontFamily: "monospace", fontSize: 15 }}>{tot}</div>}
                        <div style={{ color: "#22c55e", fontSize: 10, fontWeight: 700 }}>+{horse.overage.toFixed(2)} vs seed</div>
                      </div>
                    </div>

                    {/* Score bars */}
                    {s && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(8,1fr)", gap: 3, marginBottom: 10 }}>
                        {Object.keys(WEIGHTS).map(cat => {
                          const val = s[cat] ?? 3;
                          const col = smoothColor(val);
                          return (
                            <div key={cat} style={{ textAlign: "center" }}>
                              <div style={{ background: col+"22", color: col, borderRadius: 3, padding: "2px 0", fontWeight: 900, fontSize: 9, fontFamily: "monospace" }}>{val.toFixed(1)}</div>
                              <div style={{ color: "#1e293b", fontSize: 7, marginTop: 1 }}>{CAT_META[cat].short}</div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Reason */}
                    <p style={{ color: "#64748b", fontSize: 11, margin: 0, lineHeight: 1.55 }}>
                      {horse.reason}
                    </p>

                    {/* Edit button */}
                    <button onClick={() => setEditingTeam(horse.team)} style={{
                      marginTop: 8, background: "#0f172a", border: "none", borderRadius: 5,
                      color: "#334155", padding: "3px 8px", cursor: "pointer", fontSize: 10,
                    }}>✏️ edit scores</button>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const SettingsView = () => {
    const total = Object.values(weights).reduce((a,b) => a+b, 0);
    const remaining = Math.round((1 - total) * 100);
    const overBudget = Math.abs(remaining) > 1;

    const updateWeight = (cat, val) => {
      const clamped = Math.round(Math.min(0.40, Math.max(0, parseFloat(val))) * 100) / 100;
      setWeights(prev => ({ ...prev, [cat]: clamped }));
    };

    const catDesc = {
      momentum:   "How hot a team is entering the tournament — conference tourney performance, last 10 games, win streaks.",
      defense:    "Defensive efficiency (points allowed per 100 possessions). The most consistent predictor of deep runs.",
      turnovers:  "Ball security and pace discipline. Low turnover rate = fewer opponent easy buckets.",
      sos:        "Strength of schedule and quality wins. Quad 1 wins prove a team can beat good opponents.",
      trapezoid:  "Net rating vs pace — whether the team sits inside the historical 'champion zone' on efficiency.",
      threepoint: "3PT% combined with reliance. Rewards elite shooters, penalizes teams that live-and-die by the three.",
      experience: "Roster continuity, upperclassmen, prior tournament games played. Matters most in tight late games.",
      coaching:   "Career tournament résumé, tenure, in-game adjustment reputation, and seed vs results history.",
    };

    return (
      <div>
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ color: "#f1f5f9", fontWeight: 900, fontSize: 17, margin: 0 }}>⚙️ Category Weights</h2>
          <p style={{ color: "#475569", fontSize: 11, margin: "4px 0 0" }}>
            Drag sliders to adjust how each category influences team scores. Must sum to 100%.
          </p>
        </div>

        {/* Budget indicator */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: overBudget ? "#450a0a" : "#0a1628",
          border: `1px solid ${overBudget ? "#ef444466" : "#1e40af44"}`,
          borderRadius: 10, padding: "10px 14px", marginBottom: 20,
        }}>
          <span style={{ color: overBudget ? "#fca5a5" : "#94a3b8", fontSize: 12 }}>
            {overBudget ? `⚠️ Over budget by ${Math.abs(remaining)}% — reduce a category` : `Total: ${Math.round(total * 100)}%`}
          </span>
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <div style={{ width: 120, height: 6, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ width: `${Math.min(100, Math.round(total*100))}%`, height: "100%", background: overBudget ? "#ef4444" : "#3b82f6", borderRadius: 3 }} />
            </div>
            <button onClick={() => setWeights({ ...DEFAULT_WEIGHTS })} style={{
              background: "#1e293b", border: "none", borderRadius: 6,
              color: "#64748b", padding: "4px 10px", cursor: "pointer", fontSize: 11, marginLeft: 8,
            }}>Reset</button>
          </div>
        </div>

        {Object.entries(weights).map(([cat, w]) => {
          const pct = Math.round(w * 100);
          const col = smoothColor(1 + (w / 0.25) * 2);
          const defaultW = DEFAULT_WEIGHTS[cat];
          const changed = Math.abs(w - defaultW) > 0.005;
          return (
            <div key={cat} style={{ background: "#0a0f1e", border: `1px solid ${changed ? "#3b82f644" : "#0f172a"}`, borderRadius: 12, padding: "14px 16px", marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div>
                  <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 14 }}>{CAT_META[cat].label}</span>
                  {changed && <span style={{ marginLeft: 8, color: "#3b82f6", fontSize: 10 }}>modified</span>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "#334155", fontSize: 10 }}>was {Math.round(defaultW*100)}%</span>
                  <div style={{ background: col+"22", color: col, borderRadius: 6, padding: "3px 10px", fontWeight: 900, fontSize: 14, fontFamily: "monospace", minWidth: 44, textAlign: "center" }}>
                    {pct}%
                  </div>
                </div>
              </div>
              <p style={{ color: "#475569", fontSize: 11, margin: "0 0 10px", lineHeight: 1.5 }}>{catDesc[cat]}</p>
              {/* Slider */}
              <div style={{ position: "relative", height: 28, display: "flex", alignItems: "center" }}>
                <div style={{ position: "absolute", left: 0, right: 0, height: 6, background: "#1e293b", borderRadius: 3 }} />
                <div style={{ position: "absolute", left: 0, width: `${(w/0.40)*100}%`, height: 6, background: `linear-gradient(90deg, #1e40af, ${col})`, borderRadius: 3 }} />
                <input type="range" min="0" max="0.40" step="0.01" value={w}
                  onChange={e => updateWeight(cat, e.target.value)}
                  style={{ position: "absolute", left: 0, right: 0, width: "100%", opacity: 0, cursor: "pointer", height: 28 }} />
                <div style={{ position: "absolute", left: `calc(${(w/0.40)*100}% - 9px)`, width: 18, height: 18, borderRadius: "50%", background: col, border: "2px solid #0f172a", pointerEvents: "none", boxShadow: `0 0 8px ${col}88` }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
                <span style={{ color: "#1e293b", fontSize: 9 }}>0%</span>
                <span style={{ color: "#1e293b", fontSize: 9 }}>10%</span>
                <span style={{ color: "#1e293b", fontSize: 9 }}>20%</span>
                <span style={{ color: "#1e293b", fontSize: 9 }}>30%</span>
                <span style={{ color: "#1e293b", fontSize: 9 }}>40%</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const AboutView = () => (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ color: "#f1f5f9", fontWeight: 900, fontSize: 17, margin: 0 }}>ℹ️ How This Works</h2>
        <p style={{ color: "#475569", fontSize: 11, margin: "4px 0 0" }}>A data-driven bracket builder using 8 categories inspired by what actually wins March Madness</p>
      </div>

      {/* What is this */}
      <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 18, marginBottom: 14 }}>
        <h3 style={{ color: "#3b82f6", fontWeight: 800, fontSize: 14, margin: "0 0 10px" }}>🏀 What Is This?</h3>
        <p style={{ color: "#94a3b8", fontSize: 12, lineHeight: 1.7, margin: 0 }}>
          This bracket builder scores all 68 NCAA tournament teams across 8 analytically-derived categories, then weights them based on what's historically produced champions. Instead of just following seeds, you can see which teams are overvalued or undervalued — and make smarter picks based on actual data.
        </p>
      </div>

      {/* The 8 categories */}
      <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 18, marginBottom: 14 }}>
        <h3 style={{ color: "#e2e8f0", fontWeight: 800, fontSize: 14, margin: "0 0 14px" }}>📊 The 8 Categories</h3>
        {[
          ["🔥 Momentum",   "16%", "How hot is the team right now? Conference tournament performance, last 10 games, win streaks entering March. A cold team is dangerous no matter the seed."],
          ["🛡️ Defense",    "20%", "Defensive efficiency — points allowed per 100 possessions. The single most consistent predictor of tournament success. No champion in the last 10 years had below-average defense."],
          ["📊 TOV",        "7%",  "Turnover rate and ball security. Teams that don't give the ball away stay in games longer and control pace. Low TO rate = fewer opponent fast break points."],
          ["💪 Strength",   "16%", "Strength of schedule and Quad 1 wins. Battle-tested teams don't get rattled. A 25-5 record against powder puffs means less than 22-10 against elite competition."],
          ["🔺 Trapezoid",  "22%", "The Trapezoid of Excellence plots teams on Net Rating vs Pace. Every champion in the last 5 years sat inside a specific zone on this chart. It's the best single efficiency measure we have."],
          ["🏹 3PT",        "2%",  "Three-point shooting profile: efficiency × reliance. Elite shooters with high volume score high. Teams that jack up threes at 32% are a variance bomb — beautiful one night, out in the first round the next."],
          ["🎓 Experience", "5%",  "Roster continuity, upperclassmen in the rotation, and prior tournament games played by key players. Experienced teams don't panic in overtime. Duke's freshmen vs UConn's back-to-back title veterans is a real difference."],
          ["🏫 Coaching",   "12%", "Tournament résumé, tenure at current school, in-game adjustment reputation, and historical seed vs results. Bill Self (4.88) and Tom Izzo (4.81) are in a different tier than first-year coaches."],
        ].map(([cat, pct, desc]) => (
          <div key={cat} style={{ display: "flex", gap: 12, paddingBottom: 12, marginBottom: 12, borderBottom: "1px solid #0f172a" }}>
            <div style={{ flexShrink: 0, width: 38, height: 38, background: "#060c1a", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
              {cat.split(" ")[0]}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                <span style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 13 }}>{cat.split(" ").slice(1).join(" ")}</span>
                <span style={{ background: "#1e40af33", color: "#60a5fa", borderRadius: 4, padding: "1px 6px", fontSize: 10, fontWeight: 700 }}>{pct}</span>
              </div>
              <p style={{ color: "#64748b", fontSize: 11, margin: 0, lineHeight: 1.55 }}>{desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Trapezoid */}
      <div style={{ background: "#0a0f1e", border: "1px solid #22c55e33", borderRadius: 14, padding: 18, marginBottom: 14 }}>
        <h3 style={{ color: "#22c55e", fontWeight: 800, fontSize: 14, margin: "0 0 10px" }}>🔺 The Trapezoid of Excellence</h3>
        <p style={{ color: "#94a3b8", fontSize: 12, lineHeight: 1.7, margin: "0 0 10px" }}>
          The Trapezoid plots every team on two axes: <strong style={{color:"#e2e8f0"}}>Net Rating</strong> (how much better they are than opponents per possession) vs <strong style={{color:"#e2e8f0"}}>Pace</strong> (how fast they play). Champions can play slow or fast — but they must play efficiently. The green dashed zone on the chart marks where every recent champion has landed.
        </p>
        <p style={{ color: "#94a3b8", fontSize: 12, lineHeight: 1.7, margin: 0 }}>
          Virginia (Pack Line, 62 possessions/game) and Florida (fast, 72/game) both won titles from very different paces — but both had elite net ratings. The Trapezoid captures this. Teams outside the zone aren't necessarily eliminated, but no champion in recent memory came from outside it.
        </p>
      </div>

      {/* Last 5 champions */}
      <div style={{ background: "#0a0f1e", border: "1px solid #ffd70033", borderRadius: 14, padding: 18, marginBottom: 14 }}>
        <h3 style={{ color: "#ffd700", fontWeight: 800, fontSize: 14, margin: "0 0 14px" }}>🏆 Last 5 Champions — What They Had In Common</h3>
        {[
          ["2025", "Florida",  "1", "Todd Golden",  "Defense + Experience (returning players from 2024 title run)"],
          ["2024", "UConn",    "1", "Dan Hurley",   "Defense + Coaching + Experience (back-to-back, dynasty culture)"],
          ["2023", "UConn",    "4", "Dan Hurley",   "Defense + Coaching (rebuilt program, zero NBA talent)"],
          ["2022", "Kansas",   "1", "Bill Self",    "Coaching + SOS (came back from 15 down in title game)"],
          ["2021", "Baylor",   "1", "Scott Drew",   "Defense + 3PT + Trapezoid (40.6% from three — best of any champ)"],
        ].map(([yr, team, seed, coach, note]) => (
          <div key={yr} style={{ display:"flex", gap:10, marginBottom:10, alignItems:"flex-start" }}>
            <div style={{ flexShrink:0, background:"#ffd70022", color:"#ffd700", borderRadius:6, padding:"3px 8px", fontSize:11, fontWeight:800 }}>{yr}</div>
            <div>
              <span style={{ color:"#e2e8f0", fontWeight:700, fontSize:13 }}>{team}</span>
              <span style={{ color:"#475569", fontSize:11, marginLeft:6 }}>({seed}-seed · {coach})</span>
              <p style={{ color:"#64748b", fontSize:11, margin:"2px 0 0", lineHeight:1.5 }}>{note}</p>
            </div>
          </div>
        ))}
        <p style={{ color:"#475569", fontSize:11, margin:"10px 0 0", lineHeight:1.6, borderTop:"1px solid #0f172a", paddingTop:10 }}>
          Every champion scored 4.1+ on Coaching and Trapezoid. No champion had below-average Defense. Three-point shooting was the highest-variance category — UConn 2023 barely used the three, Baylor 2021 was elite from deep. That's why 3PT carries only 2% weight.
        </p>
      </div>

      {/* Scoring scale */}
      <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 18, marginBottom: 14 }}>
        <h3 style={{ color: "#e2e8f0", fontWeight: 800, fontSize: 14, margin: "0 0 14px" }}>📏 How Teams Are Scored (1.00 – 5.00)</h3>
        <div style={{ display:"grid", gridTemplateColumns:"auto 1fr", gap:"8px 16px", alignItems:"center" }}>
          {[
            ["4.50 – 5.00", "#22c55e", "Elite — top 3-5 in the nation in this category"],
            ["3.50 – 4.49", "#84cc16", "Very good — top 20% of tournament teams"],
            ["2.50 – 3.49", "#eab308", "Average for a tournament team"],
            ["1.50 – 2.49", "#f97316", "Below average — a real liability"],
            ["1.00 – 1.49", "#ef4444", "Poor — expected of 15/16 seeds"],
          ].map(([range, color, desc]) => (
            <>
              <div key={range} style={{ background:color+"22", color, borderRadius:5, padding:"3px 8px", fontFamily:"monospace", fontSize:11, fontWeight:700, whiteSpace:"nowrap" }}>{range}</div>
              <div style={{ color:"#64748b", fontSize:11 }}>{desc}</div>
            </>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 18 }}>
        <h3 style={{ color: "#e2e8f0", fontWeight: 800, fontSize: 14, margin: "0 0 10px" }}>💡 How To Use This</h3>
        <div style={{ color: "#64748b", fontSize: 12, lineHeight: 1.8 }}>
          <p style={{ margin: "0 0 8px" }}>1. <strong style={{color:"#94a3b8"}}>Scores tab</strong> — Sort by any category to see who leads the field in defense, experience, coaching, etc. The Δ column shows how much higher/lower the model ranks a team vs their seed.</p>
          <p style={{ margin: "0 0 8px" }}>2. <strong style={{color:"#94a3b8"}}>🔺 Trapezoid button</strong> on the Scores tab — Opens a scatter plot showing every team's net rating vs pace with the champion zone marked.</p>
          <p style={{ margin: "0 0 8px" }}>3. <strong style={{color:"#94a3b8"}}>🐴 Dark Horses tab</strong> — Top 3 undervalued teams per region based on how much they outscore their seed line.</p>
          <p style={{ margin: "0 0 8px" }}>4. <strong style={{color:"#94a3b8"}}>Bracket tab</strong> — Pick round by round. Rounds unlock as you complete them. The model shows an AI suggestion for each matchup.</p>
          <p style={{ margin: "0 0 8px" }}>5. <strong style={{color:"#94a3b8"}}>⚙️ Settings tab</strong> — Adjust the weights to match your own philosophy. Think coaching matters more than SOS? Drag the slider.</p>
          <p style={{ margin: "0 0 8px" }}>6. <strong style={{color:"#94a3b8"}}>✏️ Edit button</strong> on any team card — Override any AI score with your own assessment.</p>
          <p style={{ margin: 0 }}>7. <strong style={{color:"#94a3b8"}}>⚙️ Weight Sliders</strong> — Each slider runs 0–40%. The budget bar shows your running total — keep it at 100% so scores add up correctly. Drag a category up and another down to stay balanced. Modified categories show a blue badge. Hit Reset to restore research-backed defaults.</p>
        </div>
      </div>
    </div>
  );

  const FinalsView = () => {
    // Elite 8 winners — allPicks[region][4][0] = {team, seed}
    const regionReps = Object.fromEntries(
      Object.entries(REGIONS).map(([region, data]) => {
        const pick = allPicks[region]?.[4]?.[0];
        return [region, pick ? { team: pick.team, seed: pick.seed, color: data.color } : null];
      })
    );

    const TeamMatchupCard = ({ teamName, color, label }) => {
      if (!teamName) return (
        <div style={{ flex:1, background:"#060c1a", border:"1px dashed #1e293b", borderRadius:12, padding:"12px 14px", textAlign:"center" }}>
          <div style={{ color:color||"#334155", fontSize:10, fontWeight:700, marginBottom:4, textTransform:"uppercase" }}>{label}</div>
          <div style={{ color:"#1e293b", fontSize:12 }}>TBD — finish Elite Eight picks</div>
        </div>
      );
      const s = scores[teamName];
      const tot = calcTotal(s);
      return (
        <div style={{ flex:1, background:"#060c1a", border:`1px solid ${color}44`, borderRadius:12, padding:"12px 14px", position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${color},transparent)` }} />
          <div style={{ color:color, fontSize:9, fontWeight:700, marginBottom:4, textTransform:"uppercase", letterSpacing:1 }}>{label}</div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom: s ? 8 : 0 }}>
            <span style={{ color:"#f1f5f9", fontWeight:900, fontSize:14 }}>{teamName}</span>
            {tot && <span style={{ color:color, fontFamily:"monospace", fontWeight:900, fontSize:14 }}>{tot}</span>}
          </div>
          {s && (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(8,1fr)", gap:2 }}>
              {Object.keys(WEIGHTS).map(cat => {
                const val = s[cat] ?? 3;
                const col = smoothColor(val);
                return (
                  <div key={cat} style={{ textAlign:"center" }}>
                    <div style={{ background:col+"22", color:col, borderRadius:3, padding:"2px 0", fontWeight:900, fontSize:9, fontFamily:"monospace" }}>{val.toFixed(1)}</div>
                    <div style={{ color:"#1e293b", fontSize:7, marginTop:1 }}>{CAT_META[cat].short}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      );
    };

    const SemiFinalBlock = ({ label, rep1Key, rep2Key, pickKey }) => {
      const rep1 = regionReps[rep1Key];
      const rep2 = regionReps[rep2Key];
      const picked = finalFourPicks[pickKey];
      const sc1 = rep1 ? parseFloat(calcTotal(scores[rep1.team])) : null;
      const sc2 = rep2 ? parseFloat(calcTotal(scores[rep2.team])) : null;
      const modelPick = sc1 && sc2 ? (sc1 >= sc2 ? rep1.team : rep2.team) : null;

      return (
        <div style={{ background:"#0a0f1e", border:"1px solid #ffd70022", borderRadius:14, padding:16, marginBottom:12 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <span style={{ color:"#ffd700", fontWeight:800, fontSize:13 }}>{label}</span>
            {modelPick && <span style={{ color:"#334155", fontSize:10 }}>Model: <span style={{ color:"#ffd700", fontWeight:700 }}>{modelPick}</span></span>}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 28px 1fr", gap:8, alignItems:"center", marginBottom:12 }}>
            <TeamMatchupCard teamName={rep1?.team} color={rep1?.color || "#334155"} label={rep1Key} />
            <div style={{ color:"#1e293b", fontWeight:900, fontSize:11, textAlign:"center" }}>vs</div>
            <TeamMatchupCard teamName={rep2?.team} color={rep2?.color || "#334155"} label={rep2Key} />
          </div>
          {(rep1?.team || rep2?.team) && (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
              {[rep1, rep2].map(rep => rep?.team && (
                <button key={rep.team} onClick={() => setFinalFourPicks(p => ({...p, [pickKey]: rep.team}))} style={{
                  padding:"9px 0", borderRadius:8, fontWeight:800, fontSize:12, cursor:"pointer",
                  border:`1px solid ${picked === rep.team ? rep.color : "#1e293b"}`,
                  background: picked === rep.team ? rep.color+"22" : "transparent",
                  color: picked === rep.team ? rep.color : "#475569",
                }}>
                  {picked === rep.team ? "✓ " : ""}{rep.team}
                </button>
              ))}
            </div>
          )}
        </div>
      );
    };

    const champTeam1 = finalFourPicks.EastWest;
    const champTeam2 = finalFourPicks.MidwestSouth;
    const champSc1 = champTeam1 ? parseFloat(calcTotal(scores[champTeam1])) : null;
    const champSc2 = champTeam2 ? parseFloat(calcTotal(scores[champTeam2])) : null;
    const champModel = champSc1 && champSc2 ? (champSc1 >= champSc2 ? champTeam1 : champTeam2) : null;

    return (
      <div>
        <h2 style={{ color:"#e2e8f0", fontWeight:900, fontSize:16, marginBottom:4 }}>🏆 Finals</h2>
        <p style={{ color:"#475569", fontSize:11, marginBottom:16 }}>Complete each region's bracket first, then pick your Final Four and champion here</p>

        {/* Region summary pills */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:16 }}>
          {Object.entries(REGIONS).map(([region, data]) => {
            const rep = regionReps[region];
            return (
              <div key={region} style={{ background:"#0a0f1e", border:`1px solid ${data.color}25`, borderRadius:10, padding:"10px 12px" }}>
                <div style={{ color:data.color, fontWeight:700, fontSize:11, marginBottom:4 }}>{region}</div>
                {rep
                  ? <div style={{ color:"#e2e8f0", fontWeight:800, fontSize:13 }}>{rep.seed} {rep.team}</div>
                  : <div style={{ color:"#1e293b", fontSize:11 }}>Elite Eight pick needed</div>
                }
                {rep && scores[rep.team] && (
                  <div style={{ color:data.color, fontFamily:"monospace", fontSize:10, marginTop:2 }}>{calcTotal(scores[rep.team])}</div>
                )}
              </div>
            );
          })}
        </div>

        {/* Semifinals */}
        <SemiFinalBlock label="🏟️ Semifinal 1 · Apr 4" rep1Key="East" rep2Key="West" pickKey="EastWest" />
        <SemiFinalBlock label="🏟️ Semifinal 2 · Apr 4" rep1Key="Midwest" rep2Key="South" pickKey="MidwestSouth" />

        {/* Championship */}
        <div style={{ background:"#0a0f1e", border:"1px solid #ffd70044", borderRadius:14, padding:16 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <span style={{ color:"#ffd700", fontWeight:900, fontSize:14 }}>🥇 Championship · Apr 6</span>
            {champModel && <span style={{ color:"#334155", fontSize:10 }}>Model: <span style={{ color:"#ffd700", fontWeight:700 }}>{champModel}</span></span>}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 28px 1fr", gap:8, alignItems:"center", marginBottom:12 }}>
            <TeamMatchupCard teamName={champTeam1} color={regionReps["East"]?.color || "#1a73e8"} label="East/West" />
            <div style={{ color:"#1e293b", fontWeight:900, fontSize:11, textAlign:"center" }}>vs</div>
            <TeamMatchupCard teamName={champTeam2} color={regionReps["Midwest"]?.color || "#2e7d32"} label="Midwest/South" />
          </div>
          {(champTeam1 || champTeam2) && (
            <div>
              <div style={{ color:"#334155", fontSize:10, marginBottom:8 }}>Pick your national champion:</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {[champTeam1, champTeam2].map(team => team && (
                  <button key={team} onClick={() => setChampion(team)} style={{
                    padding:"10px 0", borderRadius:8, fontWeight:800, fontSize:13, cursor:"pointer",
                    border:`1px solid ${champion === team ? "#ffd700" : "#1e293b"}`,
                    background: champion === team ? "#ffd70022" : "transparent",
                    color: champion === team ? "#ffd700" : "#475569",
                  }}>
                    {champion === team ? "🏆 " : ""}{team}
                  </button>
                ))}
              </div>
              {champion && (
                <div style={{ marginTop:10, padding:"10px 14px", background:"#ffd70011", border:"1px solid #ffd70033", borderRadius:10, textAlign:"center" }}>
                  <span style={{ color:"#ffd700", fontWeight:900, fontSize:15 }}>🏆 {champion}</span>
                  {scores[champion] && <span style={{ color:"#64748b", fontSize:11, marginLeft:8 }}>{calcTotal(scores[champion])}</span>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

    return (
    <div style={{ minHeight: "100vh", background: "#060c1a", fontFamily: "'Segoe UI', system-ui, sans-serif", color: "#e2e8f0", paddingBottom: 60 }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        button:hover { opacity: 0.75; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #1e293b; }
        input, textarea { font-family: inherit; }
      `}</style>

      <EditModal />
      <TrapezoidModal />

      {/* Header */}
      <div style={{ background: "#0a0f1e", borderBottom: "1px solid #0f172a", padding: "16px 16px 0", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 820, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 19, fontWeight: 900, color: "#f1f5f9", letterSpacing: -0.5 }}>🏀 2026 March Madness</h1>
              <p style={{ margin: "2px 0 0", color: "#334155", fontSize: 11 }}>7 categories · Trapezoid of Excellence · 3PT Profile · ✏️ to edit any score</p>
            </div>
            <div style={{ display: "flex", gap: 5 }}>
              {[["firstfour", "First 4"], ["bracket", "Bracket"], ["darkhorses", "🐴 Horses"], ["scores", "Scores"], ["finals", "Finals"], ["settings", "⚙️"], ["about", "ℹ️"]].map(([v, label]) => (
                <button key={v} onClick={() => setView(v)} style={{
                  padding: "5px 12px", borderRadius: 18, border: "1px solid",
                  borderColor: view === v ? "#3b82f6" : "#1e293b",
                  background: view === v ? "#1d4ed820" : "transparent",
                  color: view === v ? "#3b82f6" : "#475569",
                  cursor: "pointer", fontSize: 11, fontWeight: 700,
                }}>{label}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, paddingBottom: 8, flexWrap: "wrap" }}>
            {Object.entries(WEIGHTS).map(([cat, w]) => (
              <span key={cat} style={{ fontSize: 10, color: "#334155" }}>
                {CAT_META[cat].label} <span style={{ color: "#1e40af", fontWeight: 700 }}>{Math.round(w * 100)}%</span>
              </span>
            ))}
          </div>
          {view === "bracket" && (
            <div style={{ display: "flex", borderTop: "1px solid #0f172a" }}>
              {Object.entries(REGIONS).map(([region, data]) => (
                <button key={region} onClick={() => { setActiveRegion(region); setActiveRound(1); }} style={{
                  flex: 1, padding: "8px 4px", border: "none",
                  borderBottom: activeRegion === region ? `2px solid ${data.color}` : "2px solid transparent",
                  background: "transparent", color: activeRegion === region ? data.color : "#334155",
                  cursor: "pointer", fontSize: 11, fontWeight: 700,
                }}>{region}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "18px 14px" }}>
        {view === "bracket" && (() => {
          const region = REGIONS[activeRegion];
          const matchups = getMatchups(activeRegion, activeRound);
          const picksThisRound = countPicks(activeRegion, activeRound);
          const slotsThisRound = totalSlots(activeRound);
          const roundComplete = picksThisRound >= slotsThisRound;

          return (
            <div>
              {/* Region header */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: region.color }} />
                <span style={{ color: region.color, fontWeight: 800, fontSize: 15 }}>{activeRegion} Region</span>
                <span style={{ color: "#334155", fontSize: 11, marginLeft: "auto" }}>
                  {picksThisRound}/{slotsThisRound} picked
                  {roundComplete && activeRound < 4 && <span style={{ color: "#22c55e", marginLeft: 6 }}>✓ advance →</span>}
                </span>
              </div>

              {/* Round selector */}
              <div style={{ display: "flex", gap: 4, marginBottom: 14, overflowX: "auto", paddingBottom: 2 }}>
                {[1,2,3,4].map(r => {
                  const unlocked = isRoundUnlocked(activeRegion, r);
                  const picks = countPicks(activeRegion, r);
                  const slots = totalSlots(r);
                  const done = picks >= slots;
                  return (
                    <button key={r} onClick={() => unlocked && setActiveRound(r)} style={{
                      flex: "0 0 auto", padding: "7px 12px", borderRadius: 10,
                      border: `1px solid ${activeRound === r ? region.color : unlocked ? "#1e293b" : "#0f172a"}`,
                      background: activeRound === r ? region.color + "22" : "transparent",
                      color: activeRound === r ? region.color : unlocked ? "#475569" : "#1e293b",
                      cursor: unlocked ? "pointer" : "not-allowed",
                      fontSize: 11, fontWeight: activeRound === r ? 800 : 600,
                      whiteSpace: "nowrap",
                    }}>
                      {roundLabels[r]}
                      <span style={{ marginLeft: 5, fontSize: 9, opacity: 0.7 }}>
                        {unlocked ? `${picks}/${slots}` : "🔒"}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Date + dark horse (round 1 only) */}
              {activeRound === 1 && (
                <>
                  <div style={{ color: "#334155", fontSize: 10, marginBottom: 10 }}>📅 {roundDates[1]}</div>
    
                </>
              )}
              {activeRound > 1 && (
                <div style={{ color: "#334155", fontSize: 10, marginBottom: 12 }}>📅 {roundDates[activeRound]}</div>
              )}

              {/* Matchups */}
              {matchups.map((m, i) => (
                <MatchupRow key={i} matchup={m} idx={i} region={activeRegion} regionColor={region.color} round={activeRound} />
              ))}

              {/* Advance button */}
              {roundComplete && activeRound < 4 && (
                <button onClick={() => setActiveRound(r => r + 1)} style={{
                  width: "100%", padding: "12px 0", borderRadius: 10, marginTop: 4,
                  background: `linear-gradient(135deg, ${region.color}33, ${region.color}11)`,
                  border: `1px solid ${region.color}55`,
                  color: region.color, fontWeight: 800, fontSize: 13, cursor: "pointer",
                }}>
                  All {roundLabels[activeRound]} picks done → Pick {roundLabels[activeRound + 1]} ›
                </button>
              )}

              {/* Elite 8 winner = region rep */}
              {activeRound === 4 && roundComplete && (() => {
                const elitePick = allPicks[activeRegion]?.[4]?.[0];
                return elitePick ? (
                  <div style={{
                    marginTop: 8, padding: "14px 16px", borderRadius: 12,
                    background: `linear-gradient(135deg, ${region.color}22, #0a0f1e)`,
                    border: `1px solid ${region.color}66`,
                    textAlign: "center",
                  }}>
                    <div style={{ color: "#475569", fontSize: 11, marginBottom: 4 }}>🏆 {activeRegion} Region Champion</div>
                    <div style={{ color: region.color, fontWeight: 900, fontSize: 18 }}>{elitePick.team}</div>
                    <div style={{ color: "#334155", fontSize: 10, marginTop: 4 }}>Advances to Final Four · Apr 4</div>
                  </div>
                ) : null;
              })()}
            </div>
          );
        })()}
        {view === "firstfour" && <FirstFourView />}
        {view === "darkhorses" && <DarkHorsesView />}
        {view === "scores" && <ScoresView />}
        {view === "finals" && <FinalsView />}
        {view === "settings" && <SettingsView />}
        {view === "about" && <AboutView />}
      </div>
    </div>
  );
}
