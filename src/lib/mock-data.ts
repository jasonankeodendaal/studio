
import type { SuggestSquadInput } from '@/ai/flows/suggest-squad';
import { Target, Shield, Users, VenetianMask, MapPin, Award, Gem, Star, LucideIcon } from 'lucide-react';

export type Mission = {
  id: string;
  name: string;
  terrain: string;
  teamLimit: string;
  gear: string;
  icon: LucideIcon;
  details: string;
  date: string;
  commander: string;
  status: 'Upcoming' | 'Active' | 'Completed';
  location: string;
  missionType: 'Assault' | 'Recon' | 'Domination';
};


export const missions: Mission[] = [
  {
    id: 'op-001',
    name: 'Operation Serpent Strike',
    terrain: 'Dense Forest',
    teamLimit: '8 vs 8',
    gear: 'Mid-range AEGs, sidearms',
    icon: Target,
    details: 'Intel suggests enemy forces are transporting a high-value asset through the Blackwood Forest. Your objective is to intercept the convoy, secure the asset, and extract it to the designated safe zone. The forest is dense with thick underbrush, providing ample cover but limiting long-range visibility. Expect close to mid-range engagements.',
    date: '2024-08-15',
    commander: 'Sgt. Bosjol',
    status: 'Upcoming',
    location: 'Blackwood Forest',
    missionType: 'Assault'
  },
  {
    id: 'op-002',
    name: 'Urban Onslaught',
    terrain: 'Urban CQB',
    teamLimit: '5 vs 5',
    gear: 'SMGs, shotguns, pistols',
    icon: Shield,
    details: 'A critical data server is located in an abandoned industrial complex. Your squad must infiltrate the facility, retrieve the data from the main server, and fend off enemy forces attempting to do the same. The environment is a maze of tight corridors, rooms, and multi-level structures. Team coordination and room-clearing skills are paramount.',
    date: '2024-09-01',
    commander: 'Cmdr. Viper',
    status: 'Upcoming',
    location: 'Delta Industrial Park',
    missionType: 'Recon'
  },
  {
    id: 'op-003',
    name: 'Desert Siege',
    terrain: 'Open Desert',
    teamLimit: '12 vs 12',
    gear: 'DMRs, LMGs, sniper rifles',
    icon: Users,
    details: 'We have located a key enemy command post in the Aridian Wastes. The objective is to lay siege to the outpost, overwhelm their defenses, and capture their commander. The terrain is mostly open sand dunes with sparse cover, favoring long-range combat. Snipers and support gunners will be crucial for controlling the battlefield.',
    date: '2024-07-20',
    commander: 'Sgt. Bosjol',
    status: 'Completed',
    location: 'Aridian Wastes',
    missionType: 'Domination'
  },
];

export const playerData = {
  name: 'Sgt. Bosjol',
  rank: 'Master Sergeant',
  xp: 75,
  stats: [
    { name: 'Missions', value: '112', icon: MapPin },
    { name: 'K/D Ratio', value: '2.1', icon: Award },
    { name: 'Accuracy', value: '82%', icon: Gem },
  ],
  rankProgression: [
    { rank: 'Private', icon: Star },
    { rank: 'Corporal', icon: Star },
    { rank: 'Sergeant', icon: Star },
    { rank: 'Master Sergeant', icon: Star },
    { rank: 'Sergeant Major', icon: VenetianMask },
  ]
};

export const availableMembers: SuggestSquadInput['availableMembers'] = [
  {
    name: 'Viper',
    skills: ['Stealth', 'CQB', 'Reconnaissance'],
    experience: '5 years, ex-special forces training',
    preferredRoles: ['Scout', 'Assault']
  },
  {
    name: 'Blaze',
    skills: ['Heavy Weapons', 'Suppressive Fire', 'Demolitions'],
    experience: '7 years, heavy gunner specialist',
    preferredRoles: ['Support', 'Heavy']
  },
  {
    name: 'Doc',
    skills: ['Field Medicine', 'Strategy', 'Rifle Proficiency'],
    experience: '4 years, certified combat lifesaver',
    preferredRoles: ['Medic', 'Squad Leader']
  },
  {
    name: 'Ghost',
    skills: ['Marksmanship', 'Camouflage', 'Patience'],
    experience: '10 years, competitive sharpshooter',
    preferredRoles: ['Sniper', 'Overwatch']
  },
  {
    name: 'Wrench',
    skills: ['Electronics', 'Objective Specialist', 'Shotgun Mastery'],
    experience: '3 years, technical expert',
    preferredRoles: ['Breacher', 'Technician']
  },
  {
    name: 'Rook',
    skills: ['Versatility', 'Team Communication', 'Rifleman'],
    experience: '2 years, highly adaptable newcomer',
    preferredRoles: ['Assault', 'Rifleman']
  },
    {
    name: 'Jester',
    skills: ['Distraction', 'Speed', 'Pistol Expert'],
    experience: '6 years, known for unorthodox tactics',
    preferredRoles: ['Assault', 'Scout']
  },
  {
    name: 'Titan',
    skills: ['Shield Tactics', 'Point-man', 'Intimidation'],
    experience: '8 years, leads every charge',
    preferredRoles: ['Breacher', 'Heavy']
  }
];

export const ranks = [
  { name: 'Recruit', xp: 0 },
  { name: 'Operator', xp: 200 },
  { name: 'Sniper', xp: 500 },
  { name: 'Commander', xp: 1000 },
  { name: 'Elite Commander', xp: 1500 },
];

export const players = [
    { id: 'alpha123', codename: 'Ghost_07', rank: 'Sniper', xp: 850, missionsCompleted: ['001', '003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'bravo456', codename: 'Blaze', rank: 'Operator', xp: 450, missionsCompleted: ['002'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'charlie789', codename: 'Viper', rank: 'Commander', xp: 1100, missionsCompleted: ['001', '002', '003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'delta101', codename: 'Doc', rank: 'Operator', xp: 350, missionsCompleted: ['001', '003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'echo212', codename: 'Rook', rank: 'Recruit', xp: 150, missionsCompleted: ['003'], avatar: 'https://placehold.co/100x100.png' },
    { id: 'foxtrot313', codename: 'Titan', rank: 'Elite Commander', xp: 1600, missionsCompleted: ['001', '002', '003'], avatar: 'https://placehold.co/100x100.png' }
];
