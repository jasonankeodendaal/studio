import type { SuggestSquadInput } from '@/ai/flows/suggest-squad';
import { Target, Shield, Users, VenetianMask, MapPin, Award, Gem, Star } from 'lucide-react';

export const missions = [
  {
    name: 'Operation Serpent Strike',
    terrain: 'Dense Forest',
    teamLimit: '8 vs 8',
    gear: 'Mid-range AEGs, sidearms',
    icon: Target,
    details: 'Intel suggests enemy forces are transporting a high-value asset through the Blackwood Forest. Your objective is to intercept the convoy, secure the asset, and extract it to the designated safe zone. The forest is dense with thick underbrush, providing ample cover but limiting long-range visibility. Expect close to mid-range engagements.'
  },
  {
    name: 'Urban Onslaught',
    terrain: 'Urban CQB',
    teamLimit: '5 vs 5',
    gear: 'SMGs, shotguns, pistols',
    icon: Shield,
    details: 'A critical data server is located in an abandoned industrial complex. Your squad must infiltrate the facility, retrieve the data from the main server, and fend off enemy forces attempting to do the same. The environment is a maze of tight corridors, rooms, and multi-level structures. Team coordination and room-clearing skills are paramount.'
  },
  {
    name: 'Desert Siege',
    terrain: 'Open Desert',
    teamLimit: '12 vs 12',
    gear: 'DMRs, LMGs, sniper rifles',
    icon: Users,
    details: 'We have located a key enemy command post in the Aridian Wastes. The objective is to lay siege to the outpost, overwhelm their defenses, and capture their commander. The terrain is mostly open sand dunes with sparse cover, favoring long-range combat. Snipers and support gunners will be crucial for controlling the battlefield.'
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
