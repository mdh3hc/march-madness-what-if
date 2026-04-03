import type { Team, BracketGame } from './types';

// 2026 NCAA Tournament Teams
// Region A = East (Duke, UConn)
// Region B = West (Michigan, Iowa State)
// Region C = South (Arizona, Purdue)
// Region D = Midwest (Illinois, Florida)

export const TEAMS: Record<string, Team> = {
  // Region A (East) - Duke/UConn
  '150':   { id: '150',   name: 'Duke Blue Devils',        abbreviation: 'DUKE',  seed: 1,  region: 'east' },
  '2561':  { id: '2561',  name: 'Siena Saints',            abbreviation: 'SIE',   seed: 16, region: 'east' },
  '194':   { id: '194',   name: 'Ohio State Buckeyes',     abbreviation: 'OSU',   seed: 8,  region: 'east' },
  '2628':  { id: '2628',  name: 'TCU Horned Frogs',        abbreviation: 'TCU',   seed: 9,  region: 'east' },
  '2599':  { id: '2599',  name: "St. John's Red Storm",    abbreviation: 'SJU',   seed: 5,  region: 'east' },
  '2460':  { id: '2460',  name: 'Northern Iowa Panthers',  abbreviation: 'UNI',   seed: 12, region: 'east' },
  '2305':  { id: '2305',  name: 'Kansas Jayhawks',         abbreviation: 'KU',    seed: 4,  region: 'east' },
  '2856':  { id: '2856',  name: 'Cal Baptist Lancers',     abbreviation: 'CBU',   seed: 13, region: 'east' },
  '127':   { id: '127',   name: 'Michigan State Spartans', abbreviation: 'MSU',   seed: 3,  region: 'east' },
  '2449':  { id: '2449',  name: 'N. Dakota State Bison',   abbreviation: 'NDSU',  seed: 14, region: 'east' },
  '97':    { id: '97',    name: 'Louisville Cardinals',    abbreviation: 'LOU',   seed: 6,  region: 'east' },
  '58':    { id: '58',    name: 'South Florida Bulls',     abbreviation: 'USF',   seed: 11, region: 'east' },
  '41':    { id: '41',    name: 'UConn Huskies',           abbreviation: 'CONN',  seed: 2,  region: 'east' },
  '231':   { id: '231',   name: 'Furman Paladins',         abbreviation: 'FUR',   seed: 15, region: 'east' },
  '26':    { id: '26',    name: 'UCLA Bruins',              abbreviation: 'UCLA',  seed: 7,  region: 'east' },
  '2116':  { id: '2116',  name: 'UCF Knights',             abbreviation: 'UCF',   seed: 10, region: 'east' },

  // Region B (West) - Michigan/Iowa State
  '130':   { id: '130',   name: 'Michigan Wolverines',     abbreviation: 'MICH',  seed: 1,  region: 'west' },
  '47':    { id: '47',    name: 'Howard Bison',            abbreviation: 'HOW',   seed: 16, region: 'west' },
  '61':    { id: '61',    name: 'Georgia Bulldogs',        abbreviation: 'UGA',   seed: 8,  region: 'west' },
  '139':   { id: '139',   name: 'Saint Louis Billikens',   abbreviation: 'SLU',   seed: 9,  region: 'west' },
  '2641':  { id: '2641',  name: 'Texas Tech Red Raiders',  abbreviation: 'TTU',   seed: 5,  region: 'west' },
  '2006':  { id: '2006',  name: 'Akron Zips',              abbreviation: 'AKR',   seed: 12, region: 'west' },
  '333':   { id: '333',   name: 'Alabama Crimson Tide',    abbreviation: 'ALA',   seed: 4,  region: 'west' },
  '2275':  { id: '2275',  name: 'Hofstra Pride',           abbreviation: 'HOF',   seed: 13, region: 'west' },
  '258':   { id: '258',   name: 'Virginia Cavaliers',      abbreviation: 'UVA',   seed: 3,  region: 'west' },
  '2750':  { id: '2750',  name: 'Wright State Raiders',    abbreviation: 'WRST',  seed: 14, region: 'west' },
  '2633':  { id: '2633',  name: 'Tennessee Volunteers',    abbreviation: 'TENN',  seed: 6,  region: 'west' },
  '193':   { id: '193',   name: 'Miami (OH) RedHawks',     abbreviation: 'M-OH',  seed: 11, region: 'west' },
  '66':    { id: '66',    name: 'Iowa State Cyclones',     abbreviation: 'ISU',   seed: 2,  region: 'west' },
  '2634':  { id: '2634',  name: 'Tennessee State Tigers',  abbreviation: 'TNST',  seed: 15, region: 'west' },
  '96':    { id: '96',    name: 'Kentucky Wildcats',       abbreviation: 'UK',    seed: 7,  region: 'west' },
  '2541':  { id: '2541',  name: 'Santa Clara Broncos',     abbreviation: 'SCU',   seed: 10, region: 'west' },

  // Region C (South) - Arizona/Purdue
  '12':    { id: '12',    name: 'Arizona Wildcats',        abbreviation: 'ARIZ',  seed: 1,  region: 'south' },
  '112358':{ id: '112358',name: 'LIU Sharks',              abbreviation: 'LIU',   seed: 16, region: 'south' },
  '222':   { id: '222',   name: 'Villanova Wildcats',      abbreviation: 'VILL',  seed: 8,  region: 'south' },
  '328':   { id: '328',   name: 'Utah State Aggies',       abbreviation: 'USU',   seed: 9,  region: 'south' },
  '275':   { id: '275',   name: 'Wisconsin Badgers',       abbreviation: 'WIS',   seed: 5,  region: 'south' },
  '2272':  { id: '2272',  name: 'High Point Panthers',     abbreviation: 'HPU',   seed: 12, region: 'south' },
  '8':     { id: '8',     name: 'Arkansas Razorbacks',     abbreviation: 'ARK',   seed: 4,  region: 'south' },
  '62':    { id: '62',    name: 'Hawaii Rainbow Warriors', abbreviation: 'HAW',   seed: 13, region: 'south' },
  '2250':  { id: '2250',  name: 'Gonzaga Bulldogs',        abbreviation: 'GONZ',  seed: 3,  region: 'south' },
  '338':   { id: '338',   name: 'Kennesaw State Owls',     abbreviation: 'KENN',  seed: 14, region: 'south' },
  '252':   { id: '252',   name: 'BYU Cougars',             abbreviation: 'BYU',   seed: 6,  region: 'south' },
  '251':   { id: '251',   name: 'Texas Longhorns',         abbreviation: 'TEX',   seed: 11, region: 'south' },
  '2509':  { id: '2509',  name: 'Purdue Boilermakers',     abbreviation: 'PUR',   seed: 2,  region: 'south' },
  '2511':  { id: '2511',  name: 'Quinnipiac Bobcats',      abbreviation: 'QUC',   seed: 15, region: 'south' },
  '2390':  { id: '2390',  name: 'Miami Hurricanes',        abbreviation: 'MIA',   seed: 7,  region: 'south' },
  '142':   { id: '142',   name: 'Missouri Tigers',         abbreviation: 'MIZ',   seed: 10, region: 'south' },

  // Region D (Midwest) - Illinois/Florida
  '57':    { id: '57',    name: 'Florida Gators',          abbreviation: 'FLA',   seed: 1,  region: 'midwest' },
  '2504':  { id: '2504',  name: 'Prairie View Panthers',   abbreviation: 'PV',    seed: 16, region: 'midwest' },
  '228':   { id: '228',   name: 'Clemson Tigers',          abbreviation: 'CLEM',  seed: 8,  region: 'midwest' },
  '2294':  { id: '2294',  name: 'Iowa Hawkeyes',           abbreviation: 'IOWA',  seed: 9,  region: 'midwest' },
  '238':   { id: '238',   name: 'Vanderbilt Commodores',   abbreviation: 'VAN',   seed: 5,  region: 'midwest' },
  '2377':  { id: '2377',  name: 'McNeese Cowboys',         abbreviation: 'MCN',   seed: 12, region: 'midwest' },
  '158':   { id: '158',   name: 'Nebraska Cornhuskers',    abbreviation: 'NEB',   seed: 4,  region: 'midwest' },
  '2653':  { id: '2653',  name: 'Troy Trojans',            abbreviation: 'TROY',  seed: 13, region: 'midwest' },
  '153':   { id: '153',   name: 'UNC Tar Heels',           abbreviation: 'UNC',   seed: 6,  region: 'midwest' },
  '2670':  { id: '2670',  name: 'VCU Rams',                abbreviation: 'VCU',   seed: 11, region: 'midwest' },
  '356':   { id: '356',   name: 'Illinois Fighting Illini', abbreviation: 'ILL',  seed: 3,  region: 'midwest' },
  '219':   { id: '219',   name: 'Penn Quakers',            abbreviation: 'PENN',  seed: 14, region: 'midwest' },
  '248':   { id: '248',   name: 'Houston Cougars',         abbreviation: 'HOU',   seed: 2,  region: 'midwest' },
  '70':    { id: '70',    name: 'Idaho Vandals',           abbreviation: 'IDHO',  seed: 15, region: 'midwest' },
  '2608':  { id: '2608',  name: "Saint Mary's Gaels",      abbreviation: 'SMC',   seed: 7,  region: 'midwest' },
  '245':   { id: '245',   name: 'Texas A&M Aggies',        abbreviation: 'TA&M',  seed: 10, region: 'midwest' },
};

// 63 games in the bracket, numbered 1-63
// Structure per region (using Region A as example):
//   Slots 1-8: Round 1 (8 first-round games in standard bracket order)
//   Slots 9-12: Round 2 (4 second-round games)
//   Slots 13-14: Sweet 16 (2 games)
//   Slot 15: Elite 8 (1 game)
//
// Region A: slots 1-15 (East)
// Region B: slots 16-30 (West)
// Region C: slots 31-45 (South)
// Region D: slots 46-60 (Midwest)
// Slots 61-62: Final Four
// Slot 63: Championship
//
// Within each region, Round 1 slots follow seed bracket order:
//   Slot N+0: 1v16
//   Slot N+1: 8v9
//   Slot N+2: 5v12
//   Slot N+3: 4v13
//   Slot N+4: 6v11
//   Slot N+5: 3v14
//   Slot N+6: 7v10
//   Slot N+7: 2v15
//
// Round 2 feeders:
//   R2[0] = winner(R1[0]) vs winner(R1[1])   (pod 1: 1/16 vs 8/9)
//   R2[1] = winner(R1[2]) vs winner(R1[3])   (pod 2: 5/12 vs 4/13)
//   R2[2] = winner(R1[4]) vs winner(R1[5])   (pod 3: 6/11 vs 3/14)
//   R2[3] = winner(R1[6]) vs winner(R1[7])   (pod 4: 7/10 vs 2/15)
//
// Sweet 16 feeders:
//   S16[0] = winner(R2[0]) vs winner(R2[1])
//   S16[1] = winner(R2[2]) vs winner(R2[3])
//
// Elite 8: winner(S16[0]) vs winner(S16[1])

// Game results (from actual 2026 tournament)
// eventId: ESPN sports API event ID

export const BRACKET_GAMES: BracketGame[] = [
  // ===== REGION A (East) - slots 1-15 =====
  // Round 1
  { slotId: 1,  round: 1, region: 'east',         topTeamId: '150',   bottomTeamId: '2561', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '150',  date: '2026-03-19', eventId: '401856478' },
  { slotId: 2,  round: 1, region: 'east',         topTeamId: '194',   bottomTeamId: '2628', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2628', date: '2026-03-19', eventId: '401856479' },
  { slotId: 3,  round: 1, region: 'east',         topTeamId: '2599',  bottomTeamId: '2460', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2599', date: '2026-03-20', eventId: '401856494' },
  { slotId: 4,  round: 1, region: 'east',         topTeamId: '2305',  bottomTeamId: '2856', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2305', date: '2026-03-20', eventId: '401856495' },
  { slotId: 5,  round: 1, region: 'east',         topTeamId: '97',    bottomTeamId: '58',   feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '97',   date: '2026-03-19', eventId: '401856482' },
  { slotId: 6,  round: 1, region: 'east',         topTeamId: '127',   bottomTeamId: '2449', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '127',  date: '2026-03-19', eventId: '401856483' },
  { slotId: 7,  round: 1, region: 'east',         topTeamId: '26',    bottomTeamId: '2116', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '26',   date: '2026-03-20', eventId: '401856496' },
  { slotId: 8,  round: 1, region: 'east',         topTeamId: '41',    bottomTeamId: '231',  feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '41',   date: '2026-03-20', eventId: '401856497' },
  // Round 2
  { slotId: 9,  round: 2, region: 'east',         topTeamId: null, bottomTeamId: null, feederTopSlot: 1,  feederBottomSlot: 2,  actualWinnerId: '150',  date: '2026-03-21', eventId: '401856530' },
  { slotId: 10, round: 2, region: 'east',         topTeamId: null, bottomTeamId: null, feederTopSlot: 3,  feederBottomSlot: 4,  actualWinnerId: '2599', date: '2026-03-22', eventId: '401856558' },
  { slotId: 11, round: 2, region: 'east',         topTeamId: null, bottomTeamId: null, feederTopSlot: 5,  feederBottomSlot: 6,  actualWinnerId: '127',  date: '2026-03-21', eventId: '401856531' },
  { slotId: 12, round: 2, region: 'east',         topTeamId: null, bottomTeamId: null, feederTopSlot: 7,  feederBottomSlot: 8,  actualWinnerId: '41',   date: '2026-03-22', eventId: '401856559' },
  // Sweet 16
  { slotId: 13, round: 3, region: 'east',         topTeamId: null, bottomTeamId: null, feederTopSlot: 9,  feederBottomSlot: 10, actualWinnerId: '150',  date: '2026-03-27', eventId: '401856570' },
  { slotId: 14, round: 3, region: 'east',         topTeamId: null, bottomTeamId: null, feederTopSlot: 11, feederBottomSlot: 12, actualWinnerId: '41',   date: '2026-03-27', eventId: '401856571' },
  // Elite 8
  { slotId: 15, round: 4, region: 'east',         topTeamId: null, bottomTeamId: null, feederTopSlot: 13, feederBottomSlot: 14, actualWinnerId: '41',   date: '2026-03-29', eventId: '401856577' },

  // ===== REGION B (West) - slots 16-30 =====
  // Round 1
  { slotId: 16, round: 1, region: 'west',         topTeamId: '130',   bottomTeamId: '47',   feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '130',  date: '2026-03-19', eventId: '401856486' },
  { slotId: 17, round: 1, region: 'west',         topTeamId: '61',    bottomTeamId: '139',  feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '139',  date: '2026-03-19', eventId: '401856487' },
  { slotId: 18, round: 1, region: 'west',         topTeamId: '2641',  bottomTeamId: '2006', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2641', date: '2026-03-20', eventId: '401856520' },
  { slotId: 19, round: 1, region: 'west',         topTeamId: '333',   bottomTeamId: '2275', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '333',  date: '2026-03-20', eventId: '401856521' },
  { slotId: 20, round: 1, region: 'west',         topTeamId: '258',   bottomTeamId: '2750', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '258',  date: '2026-03-20', eventId: '401856526' },
  { slotId: 21, round: 1, region: 'west',         topTeamId: '193',   bottomTeamId: '2633', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2633', date: '2026-03-20', eventId: '401856527' },
  { slotId: 22, round: 1, region: 'west',         topTeamId: '96',    bottomTeamId: '2541', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '96',   date: '2026-03-20', eventId: '401856525' },
  { slotId: 23, round: 1, region: 'west',         topTeamId: '66',    bottomTeamId: '2634', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '66',   date: '2026-03-20', eventId: '401856524' },
  // Round 2
  { slotId: 24, round: 2, region: 'west',         topTeamId: null, bottomTeamId: null, feederTopSlot: 16, feederBottomSlot: 17, actualWinnerId: '130',  date: '2026-03-21', eventId: '401856532' },
  { slotId: 25, round: 2, region: 'west',         topTeamId: null, bottomTeamId: null, feederTopSlot: 18, feederBottomSlot: 19, actualWinnerId: '333',  date: '2026-03-22', eventId: '401856560' },
  { slotId: 26, round: 2, region: 'west',         topTeamId: null, bottomTeamId: null, feederTopSlot: 20, feederBottomSlot: 21, actualWinnerId: '2633', date: '2026-03-22', eventId: '401856562' },
  { slotId: 27, round: 2, region: 'west',         topTeamId: null, bottomTeamId: null, feederTopSlot: 22, feederBottomSlot: 23, actualWinnerId: '66',   date: '2026-03-22', eventId: '401856561' },
  // Sweet 16
  { slotId: 28, round: 3, region: 'west',         topTeamId: null, bottomTeamId: null, feederTopSlot: 24, feederBottomSlot: 25, actualWinnerId: '130',  date: '2026-03-27', eventId: '401856572' },
  { slotId: 29, round: 3, region: 'west',         topTeamId: null, bottomTeamId: null, feederTopSlot: 26, feederBottomSlot: 27, actualWinnerId: '2633', date: '2026-03-27', eventId: '401856573' },
  // Elite 8
  { slotId: 30, round: 4, region: 'west',         topTeamId: null, bottomTeamId: null, feederTopSlot: 28, feederBottomSlot: 29, actualWinnerId: '130',  date: '2026-03-29', eventId: '401856576' },

  // ===== REGION C (South) - slots 31-45 =====
  // Round 1
  { slotId: 31, round: 1, region: 'south',        topTeamId: '12',    bottomTeamId: '112358', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '12',   date: '2026-03-20', eventId: '401856529' },
  { slotId: 32, round: 1, region: 'south',        topTeamId: '222',   bottomTeamId: '328',    feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '328',  date: '2026-03-20', eventId: '401856528' },
  { slotId: 33, round: 1, region: 'south',        topTeamId: '275',   bottomTeamId: '2272',   feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2272', date: '2026-03-19', eventId: '401856480' },
  { slotId: 34, round: 1, region: 'south',        topTeamId: '8',     bottomTeamId: '62',     feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '8',    date: '2026-03-19', eventId: '401856481' },
  { slotId: 35, round: 1, region: 'south',        topTeamId: '252',   bottomTeamId: '251',    feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '251',  date: '2026-03-19', eventId: '401856484' },
  { slotId: 36, round: 1, region: 'south',        topTeamId: '2250',  bottomTeamId: '338',    feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2250', date: '2026-03-19', eventId: '401856485' },
  { slotId: 37, round: 1, region: 'south',        topTeamId: '2390',  bottomTeamId: '142',    feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2390', date: '2026-03-20', eventId: '401856518' },
  { slotId: 38, round: 1, region: 'south',        topTeamId: '2509',  bottomTeamId: '2511',   feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2509', date: '2026-03-20', eventId: '401856519' },
  // Round 2
  { slotId: 39, round: 2, region: 'south',        topTeamId: null, bottomTeamId: null, feederTopSlot: 31, feederBottomSlot: 32, actualWinnerId: '12',   date: '2026-03-22', eventId: '401856565' },
  { slotId: 40, round: 2, region: 'south',        topTeamId: null, bottomTeamId: null, feederTopSlot: 33, feederBottomSlot: 34, actualWinnerId: '8',    date: '2026-03-21', eventId: '401856536' },
  { slotId: 41, round: 2, region: 'south',        topTeamId: null, bottomTeamId: null, feederTopSlot: 35, feederBottomSlot: 36, actualWinnerId: '251',  date: '2026-03-21', eventId: '401856537' },
  { slotId: 42, round: 2, region: 'south',        topTeamId: null, bottomTeamId: null, feederTopSlot: 37, feederBottomSlot: 38, actualWinnerId: '2509', date: '2026-03-22', eventId: '401856564' },
  // Sweet 16
  { slotId: 43, round: 3, region: 'south',        topTeamId: null, bottomTeamId: null, feederTopSlot: 39, feederBottomSlot: 40, actualWinnerId: '12',   date: '2026-03-26', eventId: '401856569' },
  { slotId: 44, round: 3, region: 'south',        topTeamId: null, bottomTeamId: null, feederTopSlot: 41, feederBottomSlot: 42, actualWinnerId: '2509', date: '2026-03-26', eventId: '401856568' },
  // Elite 8
  { slotId: 45, round: 4, region: 'south',        topTeamId: null, bottomTeamId: null, feederTopSlot: 43, feederBottomSlot: 44, actualWinnerId: '12',   date: '2026-03-28', eventId: '401856575' },

  // ===== REGION D (Midwest) - slots 46-60 =====
  // Round 1
  { slotId: 46, round: 1, region: 'midwest',      topTeamId: '57',    bottomTeamId: '2504', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '57',   date: '2026-03-20', eventId: '401856523' },
  { slotId: 47, round: 1, region: 'midwest',      topTeamId: '228',   bottomTeamId: '2294', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2294', date: '2026-03-20', eventId: '401856522' },
  { slotId: 48, round: 1, region: 'midwest',      topTeamId: '238',   bottomTeamId: '2377', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '238',  date: '2026-03-19', eventId: '401856488' },
  { slotId: 49, round: 1, region: 'midwest',      topTeamId: '158',   bottomTeamId: '2653', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '158',  date: '2026-03-19', eventId: '401856489' },
  { slotId: 50, round: 1, region: 'midwest',      topTeamId: '153',   bottomTeamId: '2670', feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '2670', date: '2026-03-19', eventId: '401856490' },
  { slotId: 51, round: 1, region: 'midwest',      topTeamId: '356',   bottomTeamId: '219',  feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '356',  date: '2026-03-19', eventId: '401856491' },
  { slotId: 52, round: 1, region: 'midwest',      topTeamId: '2608',  bottomTeamId: '245',  feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '245',  date: '2026-03-19', eventId: '401856492' },
  { slotId: 53, round: 1, region: 'midwest',      topTeamId: '248',   bottomTeamId: '70',   feederTopSlot: null, feederBottomSlot: null, actualWinnerId: '248',  date: '2026-03-19', eventId: '401856493' },
  // Round 2
  { slotId: 54, round: 2, region: 'midwest',      topTeamId: null, bottomTeamId: null, feederTopSlot: 46, feederBottomSlot: 47, actualWinnerId: '2294', date: '2026-03-22', eventId: '401856563' },
  { slotId: 55, round: 2, region: 'midwest',      topTeamId: null, bottomTeamId: null, feederTopSlot: 48, feederBottomSlot: 49, actualWinnerId: '158',  date: '2026-03-21', eventId: '401856534' },
  { slotId: 56, round: 2, region: 'midwest',      topTeamId: null, bottomTeamId: null, feederTopSlot: 50, feederBottomSlot: 51, actualWinnerId: '356',  date: '2026-03-21', eventId: '401856533' },
  { slotId: 57, round: 2, region: 'midwest',      topTeamId: null, bottomTeamId: null, feederTopSlot: 52, feederBottomSlot: 53, actualWinnerId: '248',  date: '2026-03-21', eventId: '401856535' },
  // Sweet 16
  { slotId: 58, round: 3, region: 'midwest',      topTeamId: null, bottomTeamId: null, feederTopSlot: 54, feederBottomSlot: 55, actualWinnerId: '2294', date: '2026-03-26', eventId: '401856567' },
  { slotId: 59, round: 3, region: 'midwest',      topTeamId: null, bottomTeamId: null, feederTopSlot: 56, feederBottomSlot: 57, actualWinnerId: '356',  date: '2026-03-26', eventId: '401856566' },
  // Elite 8
  { slotId: 60, round: 4, region: 'midwest',      topTeamId: null, bottomTeamId: null, feederTopSlot: 58, feederBottomSlot: 59, actualWinnerId: '356',  date: '2026-03-28', eventId: '401856574' },

  // ===== FINAL FOUR - slots 61-62 =====
  // East winner (41=UConn) vs Midwest winner (356=Illinois)
  { slotId: 61, round: 5, region: 'final4',       topTeamId: null, bottomTeamId: null, feederTopSlot: 15, feederBottomSlot: 60, actualWinnerId: null, date: '2026-04-04', eventId: '401856598' },
  // South winner (12=Arizona) vs West winner (130=Michigan)
  { slotId: 62, round: 5, region: 'final4',       topTeamId: null, bottomTeamId: null, feederTopSlot: 45, feederBottomSlot: 30, actualWinnerId: null, date: '2026-04-04', eventId: '401856599' },

  // ===== CHAMPIONSHIP - slot 63 =====
  { slotId: 63, round: 6, region: 'championship', topTeamId: null, bottomTeamId: null, feederTopSlot: 61, feederBottomSlot: 62, actualWinnerId: null, date: '2026-04-06', eventId: '401856600' },
];

// Build lookup by slotId
export const GAMES_BY_SLOT: Record<number, BracketGame> = {};
for (const game of BRACKET_GAMES) {
  GAMES_BY_SLOT[game.slotId] = game;
}

export const ROUND_POINTS: Record<number, number> = {
  1: 10,
  2: 20,
  3: 40,
  4: 80,
  5: 160,
  6: 320,
};

export const ROUND_NAMES: Record<number, string> = {
  1: 'Round of 64',
  2: 'Round of 32',
  3: 'Sweet 16',
  4: 'Elite 8',
  5: 'Final Four',
  6: 'Championship',
};

export const REGION_NAMES: Record<string, string> = {
  east: 'East',
  west: 'West',
  south: 'South',
  midwest: 'Midwest',
  final4: 'Final Four',
  championship: 'Championship',
};

export const FINAL_FOUR_TEAMS = ['41', '356', '12', '130']; // CONN, ILL, ARIZ, MICH
