export interface Credit {
  name: string;
  role: string;
  contribution?: string;
  url?: string;
  school?: {
    name: string;
    url: string;
  };
}

export interface CreditGroup {
  title: string;
  description: string;
  people: Credit[];
}

export const creditGroups: readonly CreditGroup[] = [
  {
    title: 'Project beginnings',
    description: 'The beginnings of the PCSS II Robotics site, with room for others to guide and improve it.',
    people: [
      {
        name: 'Aarti S Ravikumar',
        role: 'Student creator, admin and contributor',
        contribution: 'Started and built the first version in service of the PCSS II robotics community.',
        url: 'https://ai-aarti.com',
        school: {
          name: 'PCSS II',
          url: 'https://saugus.pioneercss.org',
        },
      },
    ],
  },
  {
    title: 'Student contributors',
    description: 'Students who research, write, test, design, or improve team resources and projects.',
    people: [],
  },
  {
    title: 'Club mentors & advisors',
    description: 'Adults who guide the team, share expertise, and help students turn ideas into engineering work.',
    people: [],
  },
  {
    title: 'IT & digital support',
    description: 'People who help with access, reliability, security, and the technology behind the site.',
    people: [],
  },
  {
    title: 'School administration',
    description: 'School leaders whose confirmed support helps student organizations thrive.',
    people: [],
  },
  {
    title: 'Stories & media',
    description: 'Writers, photographers, and storytellers who bring team work and outreach into focus.',
    people: [],
  },
];
